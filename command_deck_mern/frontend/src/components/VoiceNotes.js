import React, { useEffect, useRef, useState } from 'react';
import { Toast, ToastContainer, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage } from '../utils/api';
import { parseVoiceCommand } from '../utils/voiceCommand';
import VintageFrame from './VintageFrame';
import Waveform from './Waveform';

const NAV_PATHS = {
  '/': '/',
  reminders: '/reminders',
  notes: '/notes',
  expenses: '/expenses',
  schedule: '/schedule',
  'voice-notes': '/voice-notes',
  dictation: '/dictation',
};

const VoiceNotes = () => {
  const { client } = useAuth();
  const navigate = useNavigate();
  const [commandLog, setCommandLog] = useState([]);
  const [toast, setToast] = useState(null); // { variant, message }
  const [historyError, setHistoryError] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(true);
  const startedAtRef = useRef(null);
  const processedRef = useRef(false);

  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition,
  } = useSpeechRecognition();

  const startListening = () => {
    if (!browserSupportsSpeechRecognition) return;
    processedRef.current = false;
    startedAtRef.current = Date.now();
    resetTranscript();
    SpeechRecognition.startListening({ continuous: false, interimResults: false });
  };

  const stopListening = () => {
    SpeechRecognition.stopListening();
  };

  // When listening ends naturally, process whatever we have.
  useEffect(() => {
    if (listening || !transcript || processedRef.current) return;
    processedRef.current = true;
    handleCommand(transcript);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listening, transcript]);

  const handleCommand = async (raw) => {
    if (!raw || !raw.trim()) return;

    const parsed = parseVoiceCommand(raw);

    let action = parsed.response || parsed.unrecognized || 'Command not recognized';
    let recognized = parsed.kind !== null;
    let serverResponse = null;

    try {
      const logRes = await client.post('/api/voice', {
        command: raw,
        action,
        recognized,
      });
      serverResponse = logRes.data;
    } catch (err) {
      // Don't fail the whole flow on a logging error
      console.error('Failed to log voice command', err);
    }

    const entry = {
      _id: (serverResponse && serverResponse._id) || `local-${Date.now()}`,
      command: raw,
      action,
      recognized,
      date: new Date().toISOString(),
    };
    setCommandLog((prev) => [entry, ...prev].slice(0, 50));

    speakFeedback(action);
    setToast({ variant: recognized ? 'success' : 'warning', message: action });

    if (recognized) {
      await executeParsedCommand(parsed);
    }

    resetTranscript();
  };

  const executeParsedCommand = async (parsed) => {
    try {
      switch (parsed.kind) {
        case 'reminder': {
          if (!parsed.payload.time) return;
          await client.post('/api/reminders', {
            title: parsed.payload.title,
            time: parsed.payload.time,
            repeat: parsed.payload.repeat || 'none',
          });
          break;
        }
        case 'expense': {
          if (!parsed.payload.amount) return;
          await client.post('/api/expenses', {
            amount: parsed.payload.amount,
            category: parsed.payload.category,
          });
          break;
        }
        case 'note': {
          if (!parsed.payload.content) return;
          await client.post('/api/notes', { content: parsed.payload.content });
          break;
        }
        case 'schedule': {
          if (!parsed.payload.time) return;
          await client.post('/api/schedule', {
            title: parsed.payload.title,
            time: parsed.payload.time,
          });
          break;
        }
        case 'navigate': {
          const target = parsed.payload.target;
          const path = NAV_PATHS[target] || '/';
          navigate(path);
          break;
        }
        default:
          break;
      }
    } catch (err) {
      const msg = extractErrorMessage(err, 'Action failed');
      setToast({ variant: 'danger', message: msg });
    }
  };

  // Load history on mount
  useEffect(() => {
    if (!client) return;
    let cancelled = false;
    const load = async () => {
      try {
        const res = await client.get('/api/voice');
        if (!cancelled) setCommandLog((res.data || []).slice(0, 50));
      } catch (err) {
        if (!cancelled) setHistoryError(extractErrorMessage(err));
      } finally {
        if (!cancelled) setHistoryLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [client]);

  const clearLog = async () => {
    if (!window.confirm('Clear voice command history?')) return;
    try {
      await client.delete('/api/voice');
      setCommandLog([]);
    } catch (err) {
      setToast({ variant: 'danger', message: extractErrorMessage(err) });
    }
  };

  // Auto-stop after 10s of listening without speech — saves battery & avoids hangs
  useEffect(() => {
    if (!listening || !startedAtRef.current) return undefined;
    const timer = setInterval(() => {
      if (startedAtRef.current && Date.now() - startedAtRef.current > 10000 && !transcript) {
        stopListening();
        clearInterval(timer);
      }
    }, 500);
    return () => clearInterval(timer);
  }, [listening, transcript]);

  return (
    <VintageFrame
      title="The Voice Command Center"
      subtitle="Speak softly into the gramophone — and be heard."
      glow
    >
      {!browserSupportsSpeechRecognition ? (
        <Alert variant="warning" className="alert-vintage alert-vintage--warning" role="alert">
          ⚠ Speech recognition is not supported in this browser. Please use Chrome or Edge
          for the best experience.
        </Alert>
      ) : (
        <>
          <div className="gramophone">
            <button
              type="button"
              className={`gramophone__btn ${listening ? 'listening' : ''}`}
              onClick={listening ? stopListening : startListening}
              aria-pressed={listening}
              aria-label={listening ? 'Stop listening' : 'Start listening'}
            >
              <span className="gramophone__horn" aria-hidden="true" />
              <span aria-hidden="true">{listening ? '✋' : '🎙'}</span>
            </button>
            <Waveform active={listening} />
            <p className="gramophone__label">
              {listening ? '✦ Listening to your words…' : 'Press the horn to speak'}
            </p>
          </div>

          <div className="mb-3">
            <label htmlFor="voice-transcript" className="form-label font-display">
              ✒ What I heard:
            </label>
            <div
              id="voice-transcript"
              className="alert-vintage alert-vintage--info"
              style={{ minHeight: '60px', fontFamily: 'var(--font-type)' }}
              aria-live="polite"
            >
              {transcript || <em>Press the microphone button to start.</em>}
            </div>
          </div>

          <Alert variant="info" className="alert-vintage alert-vintage--info">
            <strong>Try saying:</strong>
            <ul className="mb-0 mt-2" style={{ paddingLeft: '1.2rem' }}>
              <li>"Remind me to call mom at 5 pm"</li>
              <li>"Spent 250 on food"</li>
              <li>"Add a note buy groceries after work"</li>
              <li>"Schedule a meeting with the team at 3 pm tomorrow"</li>
              <li>"Go to expenses"</li>
              <li>"Show dashboard"</li>
            </ul>
          </Alert>
        </>
      )}

      <div className="divider-orn" aria-hidden="true">
        <span className="glyph">❦</span>
      </div>

      <div className="d-flex justify-content-between align-items-center mb-2 flex-wrap gap-2">
        <h2 className="font-display mb-0">Command History</h2>
        {commandLog.length > 0 && (
          <button type="button" className="btn-vintage btn-vintage--sm btn-vintage--seal" onClick={clearLog}>
            🗑 Clear history
          </button>
        )}
      </div>

      {historyError && (
        <Alert variant="danger" className="alert-vintage alert-vintage--danger" role="alert">
          ⚠ {historyError}
        </Alert>
      )}

      {historyLoading ? (
        <p className="text-center py-3"><span className="spinner-vintage" /> <em>Unrolling the log…</em></p>
      ) : commandLog.length === 0 ? (
        <div className="empty-state">
          <span className="glyph" aria-hidden="true">🎙</span>
          No commands yet. Tap the horn to try one.
        </div>
      ) : (
        <ul className="ledger">
          {commandLog.map((log, i) => (
            <li
              key={log._id}
              className="ledger__item stamp-in"
              style={{
                animationDelay: `${Math.min(i, 8) * 0.04}s`,
                borderLeftColor: log.recognized ? 'var(--brass-deep)' : 'var(--vermilion)',
              }}
            >
              <div className="ledger__main">
                <h3 className="ledger__title font-type" style={{ fontSize: '1rem' }}>
                  "{log.command}"
                </h3>
                <div className="ledger__meta">
                  <span className="tag">{new Date(log.date).toLocaleString()}</span>
                  <span className={log.recognized ? 'text-emerald' : 'text-vermilion'}>
                    {log.recognized ? '✅ ' : '❌ '}{log.action}
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ToastContainer position="top-center" className="p-3">
        {toast && (
          <Toast
            onClose={() => setToast(null)}
            show
            autohide
            delay={3500}
            bg={toast.variant}
            role="status"
            aria-live="polite"
          >
            <Toast.Body className={['success', 'warning', 'danger'].includes(toast.variant) ? 'text-white' : ''}>
              {toast.message}
            </Toast.Body>
          </Toast>
        )}
      </ToastContainer>
    </VintageFrame>
  );
};

// TTS feedback via the browser's SpeechSynthesis API. Wrapped so it doesn't
// throw in unsupported environments.
function speakFeedback(text) {
  if (!text || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.volume = 0.8;
    window.speechSynthesis.speak(utterance);
  } catch (err) {
    console.warn('TTS failed', err);
  }
}

export default VoiceNotes;
