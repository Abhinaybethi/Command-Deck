import { useEffect, useState } from 'react';

/**
 * useTypewriter — types out a string character by character. Returns the
 * current prefix, suitable for rendering inside an element with a blinking
 * caret. Pass an empty string to reset.
 */
export function useTypewriter(text, speed = 38) {
  const [shown, setShown] = useState('');

  useEffect(() => {
    setShown('');
    if (!text) return undefined;
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setShown(text.slice(0, i));
      if (i >= text.length) clearInterval(id);
    }, speed);
    return () => clearInterval(id);
  }, [text, speed]);

  return shown;
}
