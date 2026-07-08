import React, { useState, useId } from 'react';
import { useNavigate, useLocation, Navigate } from 'react-router-dom';
import { Form, Alert } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import VintageFrame from './VintageFrame';
import { useTypewriter } from '../utils/useTypewriter';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const emailId = useId();
  const passwordId = useId();

  const headline = useTypewriter(user ? '' : 'Welcome back, scribe.', 55);

  // If we're already logged in, don't show the form
  if (user) {
    const from =
      (location.state && location.state.from && location.state.from.pathname) || '/';
    return <Navigate to={from} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      const from =
        (location.state && location.state.from && location.state.from.pathname) || '/';
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <VintageFrame
      title="The Command Deck"
      subtitle={headline || 'A vintage memory journal — sign in to continue.'}
      glow
    >
      {error && (
        <Alert variant="danger" className="alert-vintage alert-vintage--danger" role="alert">
          ⚠ {error}
        </Alert>
      )}

      <Form onSubmit={handleSubmit} noValidate className="form-vintage">
        <Form.Group className="form-group" controlId={emailId}>
          <Form.Label>✉ Scribe's Email</Form.Label>
          <Form.Control
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            placeholder="you@somewhere.tld"
          />
        </Form.Group>

        <Form.Group className="form-group" controlId={passwordId}>
          <Form.Label>🗝 Secret Phrase</Form.Label>
          <Form.Control
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
            placeholder="Whisper it softly…"
          />
        </Form.Group>

        <div className="d-flex justify-content-center mt-4">
          <button type="submit" className="btn-vintage btn-vintage--seal" disabled={loading}>
            {loading ? (
              <>
                <span className="spinner-vintage" />
                <span>Unsealing…</span>
              </>
            ) : (
              <>✦ Press the Wax Seal</>
            )}
          </button>
        </div>

        <div className="text-center mt-4 font-display">
          <em className="text-muted-vintage">No chronicle yet?</em>{' '}
          <a href="/register" className="text-vermilion">
            Forge a new account →
          </a>
        </div>
      </Form>
    </VintageFrame>
  );
};

export default LoginPage;
