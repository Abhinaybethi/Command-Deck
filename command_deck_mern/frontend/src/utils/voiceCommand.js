// Voice command parser for Command Deck.
//
// Returns: { kind: string, payload: object, response: string }
//   kind    — the action to take ('reminder' | 'expense' | 'note' | 'schedule'
//             | 'navigate' | 'help' | null)
//   payload — fields extracted from the command (varies by kind)
//   response — short, TTS-friendly description of what was done
//
// If the command is not recognized, kind is null and the caller can speak
// the `unrecognized` template back to the user.

const NUMBER_WORDS = {
  zero: 0, oh: 0, one: 1, two: 2, three: 3, four: 4, five: 5,
  six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
  thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17,
  eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50,
  sixty: 60, seventy: 70, eighty: 80, ninety: 90,
};

const CURRENCY_HINTS = ['dollars', 'dollar', 'rs', 'rupees', 'rupee', 'inr', 'usd', 'euro', 'euros'];

const REPEAT_KEYWORDS = {
  daily: 'daily',
  everyday: 'daily',
  weekly: 'weekly',
  everyweek: 'weekly',
  monthly: 'monthly',
  everymonth: 'monthly',
};

/**
 * Convert number-words ("two fifty") and shorthand ("2.5k", "1k") into a
 * numeric value. Returns null when nothing numeric can be extracted.
 */
export function parseNumber(input) {
  if (!input) return null;
  const cleaned = String(input).toLowerCase().trim();

  // "2.5k" / "1k" / "3m"
  const suffixMatch = cleaned.match(/^(\d+(?:\.\d+)?)\s*([km])\b/);
  if (suffixMatch) {
    const base = parseFloat(suffixMatch[1]);
    if (suffixMatch[2] === 'k') return Math.round(base * 1000);
    if (suffixMatch[2] === 'm') return Math.round(base * 1_000_000);
  }

  // Pure digits with optional decimal
  const pureNum = cleaned.match(/^-?\d+(?:\.\d+)?$/);
  if (pureNum) return parseFloat(cleaned);

  // Number words. Handle compound forms: "two fifty" -> 250, "twenty five" -> 25
  const tokens = cleaned.split(/[\s-]+/).filter(Boolean);
  if (tokens.length === 0) return null;

  let total = 0;
  let current = 0;
  let sawAny = false;
  for (const tok of tokens) {
    if (tok in NUMBER_WORDS) {
      current += NUMBER_WORDS[tok];
      sawAny = true;
    } else if (/^\d+(?:\.\d+)?$/.test(tok)) {
      current += parseFloat(tok);
      sawAny = true;
    } else {
      // Unknown token — stop accumulating
      break;
    }
  }
  total += current;
  if (!sawAny) return null;
  return total;
}

const TIME_OF_DAY = {
  morning: 9,
  noon: 12,
  afternoon: 14,
  evening: 18,
  night: 21,
  midnight: 0,
};

const WEEKDAYS = {
  sunday: 0, sun: 0,
  monday: 1, mon: 1,
  tuesday: 2, tue: 2, tues: 2,
  wednesday: 3, wed: 3,
  thursday: 4, thu: 4, thur: 4, thurs: 4,
  friday: 5, fri: 5,
  saturday: 6, sat: 6,
};

/**
 * Try to extract a time from natural-language text.
 * Supports:
 *   "5 pm", "5:30 pm", "17:00", "noon", "midnight",
 *   "tomorrow at 9", "monday at 10 am", "tonight"
 * Returns an ISO 8601 string in the user's local timezone, or null.
 */
export function parseTime(input) {
  if (!input) return null;
  const text = String(input).toLowerCase().trim();

  // Date hint?
  const today = new Date();
  let baseDate = new Date(today);
  let consumed = '';

  if (/\btoday\b/.test(text)) { consumed += 'today'; }
  else if (/\btonight\b/.test(text)) { baseDate.setHours(20, 0, 0, 0); consumed += 'tonight'; }
  else if (/\btomorrow\b/.test(text)) {
    baseDate.setDate(today.getDate() + 1);
    consumed += 'tomorrow';
  } else {
    const weekdayMatch = text.match(/\b(sun(day)?|mon(day)?|tue(s|sday)?|wed(nesday)?|thu(rs|rsday)?|fri(day)?|sat(urday)?)\b/);
    if (weekdayMatch) {
      const target = WEEKDAYS[weekdayMatch[1]];
      const diff = (target - today.getDay() + 7) % 7 || 7; // always roll forward
      baseDate = new Date(today);
      baseDate.setDate(today.getDate() + diff);
      consumed += weekdayMatch[0];
    }
  }

  // Strip the consumed date phrase to look at the remaining time tokens
  let rest = text;
  if (consumed) {
    const re = new RegExp(`\\b${consumed}\\b`);
    rest = text.replace(re, '').trim();
    // If we matched a weekday and there is no explicit time after, default to 9 am
    if (consumed && !rest) {
      baseDate.setHours(9, 0, 0, 0);
      return baseDate.toISOString();
    }
    if (consumed === 'tonight') {
      return baseDate.toISOString();
    }
  }

  // 24h "HH:MM" or "HH:MM:SS"
  const hmsMatch = rest.match(/\b(\d{1,2}):(\d{2})(?::\d{2})?\b/);
  if (hmsMatch) {
    const h = parseInt(hmsMatch[1], 10);
    const m = parseInt(hmsMatch[2], 10);
    if (h >= 0 && h < 24 && m >= 0 && m < 60) {
      baseDate.setHours(h, m, 0, 0);
      return baseDate.toISOString();
    }
  }

  // Time-of-day word ("noon", "midnight", "evening")
  for (const [word, hour] of Object.entries(TIME_OF_DAY)) {
    const re = new RegExp(`\\b${word}\\b`);
    if (re.test(rest)) {
      baseDate.setHours(hour, 0, 0, 0);
      return baseDate.toISOString();
    }
  }

  // "5", "5 pm", "5:30 am"
  const hourMinMatch = rest.match(/\b(\d{1,2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)?\b/);
  if (hourMinMatch) {
    let h = parseInt(hourMinMatch[1], 10);
    const m = hourMinMatch[2] ? parseInt(hourMinMatch[2], 10) : 0;
    const meridiem = hourMinMatch[3] ? hourMinMatch[3].replace(/\./g, '').toLowerCase() : null;
    if (meridiem === 'pm' && h < 12) h += 12;
    if (meridiem === 'am' && h === 12) h = 0;
    if (h >= 0 && h < 24 && m >= 0 && m < 60) {
      baseDate.setHours(h, m, 0, 0);
      // If the resulting time is in the past and no date was given, roll to tomorrow
      if (!consumed && baseDate.getTime() < today.getTime()) {
        baseDate.setDate(today.getDate() + 1);
      }
      return baseDate.toISOString();
    }
  }

  return null;
}

/**
 * Parse a voice command string into a structured action.
 * See the file header for the return shape.
 */
export function parseVoiceCommand(rawCommand) {
  if (!rawCommand) {
    return { kind: null, payload: {}, response: '', unrecognized: '' };
  }
  const command = String(rawCommand).toLowerCase().trim();

  // --- help / what can you do ---
  if (/^(what can you do|help|commands|what are my (commands|options))\b/.test(command)) {
    return {
      kind: 'help',
      payload: {},
      response: 'I can take reminders, expenses, notes, and schedule events, or navigate between sections.',
    };
  }

  // --- navigation ---
  const navMatch = command.match(/^(?:please\s+)?(?:go\s+to|open|show|switch\s+to)\s+(.+)$/);
  if (navMatch) {
    const target = navMatch[1].replace(/^(the\s+)?/, '').trim();
    const slug = NAV_SLUGS[target] || NAV_SLUGS[target.replace(/s$/, '')] || NAV_SLUGS[target.replace(/\s+page$/, '')];
    if (slug) {
      return {
        kind: 'navigate',
        payload: { target: slug },
        response: `Opening ${target}.`,
      };
    }
  }

  // --- reminder ---
  const reminderMatch = command.match(
    /^(?:please\s+)?(?:remind\s+me\s+to|set\s+(?:a\s+)?reminder\s+(?:to|for))\s+(.+?)(?:\s+(?:at|on|by)\s+(.+))$/
  );
  if (reminderMatch) {
    const title = reminderMatch[1].trim();
    const timeText = reminderMatch[2].trim();
    const time = parseTime(timeText);

    let repeat = 'none';
    for (const [keyword, value] of Object.entries(REPEAT_KEYWORDS)) {
      if (command.includes(`every ${keyword}`) || command.includes(`${keyword} reminder`)) {
        repeat = value;
        break;
      }
    }

    if (time) {
      return {
        kind: 'reminder',
        payload: { title, time, repeat },
        response: `Reminder set: ${title} at ${new Date(time).toLocaleString()}.`,
      };
    }
    return {
      kind: 'reminder',
      payload: { title, time: null, repeat },
      response: `I heard the reminder "${title}" but couldn't parse a time. Please specify a time.`,
    };
  }

  // --- expense ---
  const expenseMatch = command.match(
    /^(?:please\s+)?(?:i\s+)?spent\s+([a-z0-9. ]+?)\s+(?:on|for)\s+(.+)$/
  ) || command.match(
    /^(?:please\s+)?add\s+(?:an?\s+)?expense\s+(?:of\s+)?([a-z0-9. ]+?)\s+(?:for|on)\s+(.+)$/
  );
  if (expenseMatch) {
    const amountText = expenseMatch[1].trim();
    const category = expenseMatch[2].trim();
    // Strip currency words from the amount
    const cleanedAmount = amountText
      .split(' ')
      .filter((w) => !CURRENCY_HINTS.includes(w))
      .join(' ');
    const amount = parseNumber(cleanedAmount);
    if (amount !== null && amount > 0) {
      return {
        kind: 'expense',
        payload: { amount, category },
        response: `Logged $${amount.toFixed(2)} for ${category}.`,
      };
    }
    return {
      kind: 'expense',
      payload: { amount: null, category },
      response: `I couldn't read the amount in "${rawCommand}". Try something like "spent 250 on food".`,
    };
  }

  // --- note ---
  const noteMatch = command.match(
    /^(?:please\s+)?(?:add|create|write)\s+(?:a\s+)?note\s+(?:that\s+)?(.+)$/
  );
  if (noteMatch) {
    const content = noteMatch[1].trim();
    return {
      kind: 'note',
      payload: { content },
      response: `Note saved: "${content}".`,
    };
  }

  // --- schedule ---
  const scheduleMatch = command.match(
    /^(?:please\s+)?schedule\s+(?:a\s+|an\s+)?(.+?)\s+(?:at|on|for)\s+(.+)$/
  );
  if (scheduleMatch) {
    const title = scheduleMatch[1].trim();
    const time = parseTime(scheduleMatch[2].trim());
    if (time) {
      return {
        kind: 'schedule',
        payload: { title, time },
        response: `Scheduled "${title}" at ${new Date(time).toLocaleString()}.`,
      };
    }
    return {
      kind: 'schedule',
      payload: { title, time: null },
      response: `I heard "${title}" but couldn't parse when. Try a specific time.`,
    };
  }

  return {
    kind: null,
    payload: {},
    response: '',
    unrecognized: `I didn't understand: "${rawCommand}". Try "remind me to call mom at 5 pm" or "spent 250 on food".`,
  };
}

const NAV_SLUGS = {
  reminder: 'reminders',
  reminders: 'reminders',
  note: 'notes',
  notes: 'notes',
  expense: 'expenses',
  expenses: 'expenses',
  schedule: 'schedule',
  dashboard: '/',
  home: '/',
  voice: 'voice-notes',
  'voice notes': 'voice-notes',
  'voice log': 'voice-notes',
  'command log': 'voice-notes',
  dictation: 'dictation',
};
