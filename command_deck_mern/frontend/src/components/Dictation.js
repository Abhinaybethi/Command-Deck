import React, { useEffect, useId, useRef, useState } from 'react';
import { Form, Alert } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage } from '../utils/api';
import VintageFrame from './VintageFrame';
import Waveform from './Waveform';

const Dictation = () => {
  const { client } = useAuth();
  const [finalTranscript, setFinalTranscript] = useState('');
  const [interim, setInterim] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [status, setStatus] = useState('Click start to begin dictation');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);
  const recognitionRef = useRef(null);
  const textareaId = useId();

  // Wire up the SpeechRecognition engine exactly once on mount.
  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setStatus('Speech recognition is not supported in this browser.');
      return undefined;
    }

    const recognition = new SR();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event) => {
      let interimText = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const chunk = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          setFinalTranscript((prev) => (prev ? `${prev} ${chunk.trim()}` : chunk.trim()));
        } else {
          interimText += chunk;
        }
      }
      if (interimText) setInterim(interimText);
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error', event.error);
      setStatus(`Error: ${event.error}`);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      setStatus('Dictation stopped');
    };

    recognitionRef.current = recognition;
    return () => {
      try {
        recognition.stop();
      } catch {
        /* ignore */
      }
    };
  }, []);

  const startDictation = () => {
    if (!recognitionRef.current) return;
    try {
      recognitionRef.current.start();
      setIsListening(true);
      setStatus('Listening…');
      setError(null);
      setSaved(false);
    } catch (err) {
      setStatus(`Could not start: ${err.message}`);
    }
  };

  const stopDictation = () => {
    if (!recognitionRef.current) return;
    try {
      recognitionRef.current.stop();
    } catch (err) {
      setStatus(`Could not stop: ${err.message}`);
    }
  };

  const clearDictation = () => {
    setFinalTranscript('');
    setInterim('');
    setStatus('Cleared');
    setSaved(false);
  };

  const saveDictation = async () => {
    const text = finalTranscript.trim();
    if (!text) return;
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      await client.post('/api/notes', { content: text });
      setFinalTranscript('');
      setInterim('');
      setStatus('Note saved!');
      setSaved(true);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to save note'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <VintageFrame
      title="Dictation"
      subtitle="Speak, and let the pen transcribe your words."
    >
      {error && (
        <Alert
          variant="danger"
          className="alert-vintage alert-vintage--danger"
          role="alert"
          onClose={() => setError(null)}
          dismissible
        >
          ⚠ {error}
        </Alert>
      )}

      <div className="d-flex justify-content-center mb-4">
        <div className="gramophone">
          <button
            type="button"
            className={`gramophone__btn ${isListening ? 'listening' : ''}`}
            onClick={isListening ? stopDictation : startDictation}
            disabled={saving}
            aria-pressed={isListening}
            aria-label={isListening ? 'Stop dictation' : 'Start dictation'}
          >
            <span className="gramophone__horn" aria-hidden="true" />
            <span aria-hidden="true">{isListening ? '✋' : '✒'}</span>
          </button>
          <Waveform active={isListening} />
          <p className="gramophone__label">
            {isListening ? '✦ Capturing your words…' : 'Press the horn to dictate'}
          </p>
        </div>
      </div>

      <div className="d-flex flex-wrap gap-2 justify-content-center mb-4">
        <button
          type="button"
          className={`btn-vintage ${isListening ? 'btn-vintage--seal' : ''}`}
          onClick={isListening ? stopDictation : startDictation}
          disabled={saving}
        >
          {isListening ? '✋ Stop Dictation' : '✦ Start Dictation'}
        </button>
        <button
          type="button"
          className="btn-vintage btn-vintage--ghost"
          onClick={clearDictation}
          disabled={saving || (!finalTranscript && !interim)}
        >
          🗑 Clear
        </button>
        <button
          type="button"
          className="btn-vintage btn-vintage--ink"
          onClick={saveDictation}
          disabled={saving || !finalTranscript.trim()}
        >
          {saving ? (
            <>
              <span className="spinner-vintage" />
              <span>Inscribing…</span>
            </>
          ) : (
            <>✦ Save as Note</>
          )}
        </button>
      </div>

      <Form.Group className="form-group" controlId={textareaId}>
        <Form.Label>✒ Transcription</Form.Label>
        <Form.Control
          as="textarea"
          rows={6}
          value={finalTranscript}
          readOnly
          placeholder="Dictated text will appear here…"
          style={{ fontFamily: 'var(--font-body)', fontSize: '1.1rem' }}
        />
        {interim && (
          <div className="font-display fst-italic mt-2 text-muted-vintage" aria-live="polite">
            ✍ {interim}
          </div>
        )}
      </Form.Group>

      <p className="font-display text-muted-vintage" role="status" aria-live="polite">
        <em>Status:</em> {status}
        {saved && <span className="text-emerald"> • ✦ Saved.</span>}
      </p>

      <Alert variant="light" className="alert-vintage alert-vintage--info mt-4">
        <h2 className="font-display h5">How to use</h2>
        <ol className="text-start mb-2 mt-2" style={{ paddingLeft: '1.2rem' }}>
          <li>Click "Start Dictation" and allow microphone access.</li>
          <li>Speak clearly into your microphone.</li>
          <li>Click "Stop Dictation" when finished.</li>
          <li>Click "Save as Note" to inscribe your transcription.</li>
        </ol>
        <small className="text-muted-vintage font-display">
          <em>Note: Speech recognition works best in Chrome and Edge browsers.</em>
        </small>
      </Alert>
    </VintageFrame>
  );
};

export default Dictation;
