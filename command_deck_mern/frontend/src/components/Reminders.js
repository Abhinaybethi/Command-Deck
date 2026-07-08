import React, { useId, useState } from 'react';
import { Form, Alert } from 'react-bootstrap';
import { useResource } from '../utils/useResource';
import VintageFrame from './VintageFrame';

const REPEAT_OPTIONS = [
  { value: 'none', label: '— None —' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
];

const initialForm = { title: '', time: '', repeat: 'none' };

const Reminders = () => {
  const { items: reminders, loading, submitting, error, clearError, create, update, remove } =
    useResource('/api/reminders');
  const [form, setForm] = useState(initialForm);
  const [editId, setEditId] = useState(null);
  const titleId = useId();
  const timeId = useId();
  const repeatId = useId();

  const updateField = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.time) return;
    const payload = {
      title: form.title,
      time: new Date(form.time).toISOString(),
      repeat: form.repeat,
    };
    try {
      if (editId) {
        await update(editId, payload);
      } else {
        await create(payload);
      }
      resetForm();
    } catch {
      /* surfaced via error state */
    }
  };

  const startEdit = (reminder) => {
    setEditId(reminder._id);
    setForm({
      title: reminder.title,
      time: reminder.time ? new Date(reminder.time).toISOString().slice(0, 16) : '',
      repeat: reminder.repeat || 'none',
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Tear up this reminder?')) return;
    try {
      await remove(id);
    } catch {
      /* surfaced via error state */
    }
  };

  return (
    <VintageFrame
      title="Reminders"
      subtitle="Inscribe the moments you must not forget."
    >
      {error && (
        <Alert variant="danger" className="alert-vintage alert-vintage--danger" dismissible onClose={clearError} role="alert">
          ⚠ {error}
        </Alert>
      )}

      <Form onSubmit={handleSubmit} noValidate className="form-vintage" aria-label={editId ? 'Edit reminder' : 'Add reminder'}>
        <div className="row g-3 align-items-end">
          <Form.Group className="form-group col-md-5" controlId={titleId}>
            <Form.Label>✒ Title</Form.Label>
            <Form.Control
              type="text"
              value={form.title}
              onChange={updateField('title')}
              required
              maxLength={200}
              placeholder="What must be remembered?"
            />
          </Form.Group>
          <Form.Group className="form-group col-md-3" controlId={timeId}>
            <Form.Label>⏰ When</Form.Label>
            <Form.Control
              type="datetime-local"
              value={form.time}
              onChange={updateField('time')}
              required
            />
          </Form.Group>
          <Form.Group className="form-group col-md-2" controlId={repeatId}>
            <Form.Label>↻ Repeat</Form.Label>
            <Form.Select value={form.repeat} onChange={updateField('repeat')}>
              {REPEAT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </Form.Select>
          </Form.Group>
          <div className="col-md-2 d-flex gap-2">
            <button
              type="submit"
              className={`btn-vintage ${editId ? 'btn-vintage--ink' : ''}`}
              disabled={submitting}
            >
              {submitting ? <span className="spinner-vintage" /> : editId ? '✎ Revise' : '✦ Inscribe'}
            </button>
            {editId && (
              <button type="button" className="btn-vintage btn-vintage--ghost" onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>
        </div>
      </Form>

      <div className="divider-orn" aria-hidden="true">
        <span className="glyph">❦</span>
      </div>

      <h2 className="font-display mb-3" style={{ textAlign: 'center' }}>
        Your Inscribed Reminders
      </h2>

      {loading ? (
        <p className="text-center py-3"><span className="spinner-vintage" /> <em>Unrolling the scroll…</em></p>
      ) : reminders.length === 0 ? (
        <div className="empty-state">
          <span className="glyph" aria-hidden="true">✒</span>
          The page is blank. Inscribe your first reminder above.
        </div>
      ) : (
        <ul className="ledger">
          {reminders.map((r, i) => (
            <li key={r._id} className="ledger__item stamp-in" style={{ animationDelay: `${i * 0.04}s` }}>
              <div className="ledger__main">
                <h3 className="ledger__title">{r.title}</h3>
                <div className="ledger__meta">
                  <span className="tag">⏰ {new Date(r.time).toLocaleString()}</span>
                  <span className="tag">↻ {r.repeat || 'none'}</span>
                </div>
              </div>
              <div className="ledger__actions">
                <button
                  type="button"
                  className="btn-vintage btn-vintage--sm btn-vintage--ghost"
                  onClick={() => startEdit(r)}
                  aria-label={`Edit reminder ${r.title}`}
                >
                  ✎ Edit
                </button>
                <button
                  type="button"
                  className="btn-vintage btn-vintage--sm btn-vintage--seal"
                  onClick={() => handleDelete(r._id)}
                  aria-label={`Delete reminder ${r.title}`}
                >
                  🗑 Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </VintageFrame>
  );
};

export default Reminders;
