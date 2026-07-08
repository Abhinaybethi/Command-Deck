import React, { useState, useId } from 'react';
import { useNavigate, useLocation, Navigate } from 'react-router-dom';
import { Form, Alert } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import VintageFrame from './VintageFrame';
import { useTypewriter } from '../utils/useTypewriter';

const RegisterPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { register, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const nameId = useId();
  const emailId = useId();
  const passwordId = useId();
  const confirmId = useId();

  const headline = useTypewriter(user ? '' : 'A fresh journal awaits.', 55);

  if (user) {
    const from =
      (location.state && location.state.from && location.state.from.pathname) || '/';
    return <Navigate to={from} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('The secret phrases do not match.');
      return;
    }

    setLoading(true);
    try {
      await register(name, email, password);
      const from =
        (location.state && location.state.from && location.state.from.pathname) || '/';
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <VintageFrame
      title="Forge a New Chronicle"
      subtitle={headline || 'Inscribe your name in the ledger.'}
      glow
    >
      {error && (
        <Alert variant="danger" className="alert-vintage alert-vintage--danger" role="alert">
          ⚠ {error}
        </Alert>
      )}

      <Form onSubmit={handleSubmit} noValidate className="form-vintage">
        <Form.Group className="form-group" controlId={nameId}>
          <Form.Label>✒ Scribe's Name</Form.Label>
          <Form.Control
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            maxLength={100}
            autoComplete="name"
            placeholder="Your full name"
          />
        </Form.Group>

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
            minLength={6}
            autoComplete="new-password"
            placeholder="Six runes or more…"
          />
        </Form.Group>

        <Form.Group className="form-group" controlId={confirmId}>
          <Form.Label>🗝 Confirm Phrase</Form.Label>
          <Form.Control
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            minLength={6}
            autoComplete="new-password"
            placeholder="Repeat the phrase…"
          />
        </Form.Group>

        <div className="d-flex justify-content-center mt-4">
          <button type="submit" className="btn-vintage btn-vintage--seal" disabled={loading}>
            {loading ? (
              <>
                <span className="spinner-vintage" />
                <span>Inscribing…</span>
              </>
            ) : (
              <>✦ Begin the Chronicle</>
            )}
          </button>
        </div>

        <div className="text-center mt-4 font-display">
          <em className="text-muted-vintage">Already inscribed?</em>{' '}
          <a href="/login" className="text-vermilion">
            Return to the desk →
          </a>
        </div>
      </Form>
    </VintageFrame>
  );
};

export default RegisterPage;
