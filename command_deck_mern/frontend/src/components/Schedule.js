import React, { useId, useState } from 'react';
import { Form, Alert } from 'react-bootstrap';
import { useResource } from '../utils/useResource';
import VintageFrame from './VintageFrame';

const Schedule = () => {
  const { items: scheduleItems, loading, submitting, error, clearError, create, update, remove } =
    useResource('/api/schedule');
  const [form, setForm] = useState({ title: '', time: '' });
  const [editId, setEditId] = useState(null);
  const titleId = useId();
  const timeId = useId();

  const updateField = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
  };

  const resetForm = () => {
    setForm({ title: '', time: '' });
    setEditId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.time) return;
    const payload = {
      title: form.title,
      time: new Date(form.time).toISOString(),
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

  const startEdit = (event) => {
    setEditId(event._id);
    setForm({
      title: event.title,
      time: event.time ? new Date(event.time).toISOString().slice(0, 16) : '',
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Erase this appointment from the almanac?')) return;
    try {
      await remove(id);
    } catch {
      /* surfaced via error state */
    }
  };

  return (
    <VintageFrame
      title="The Schedule"
      subtitle="An almanac of all that must be done."
    >
      {error && (
        <Alert variant="danger" className="alert-vintage alert-vintage--danger" dismissible onClose={clearError} role="alert">
          ⚠ {error}
        </Alert>
      )}

      <Form onSubmit={handleSubmit} noValidate className="form-vintage" aria-label={editId ? 'Edit event' : 'Add event'}>
        <div className="row g-3 align-items-end">
          <Form.Group className="form-group col-md-5" controlId={titleId}>
            <Form.Label>☉ Appointment</Form.Label>
            <Form.Control
              type="text"
              value={form.title}
              onChange={updateField('title')}
              required
              maxLength={200}
              placeholder="What is the engagement?"
            />
          </Form.Group>
          <Form.Group className="form-group col-md-4" controlId={timeId}>
            <Form.Label>⏰ When</Form.Label>
            <Form.Control
              type="datetime-local"
              value={form.time}
              onChange={updateField('time')}
              required
            />
          </Form.Group>
          <div className="col-md-3 d-flex gap-2">
            <button
              type="submit"
              className={`btn-vintage ${editId ? 'btn-vintage--ink' : ''}`}
              disabled={submitting}
            >
              {submitting ? <span className="spinner-vintage" /> : editId ? '✎ Revise' : '✦ Schedule'}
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
        The Almanac
      </h2>

      {loading ? (
        <p className="text-center py-3"><span className="spinner-vintage" /> <em>Consulting the almanac…</em></p>
      ) : scheduleItems.length === 0 ? (
        <div className="empty-state">
          <span className="glyph" aria-hidden="true">☉</span>
          The almanac is empty. Schedule your first engagement above.
        </div>
      ) : (
        <ul className="ledger">
          {scheduleItems.map((s, i) => (
            <li key={s._id} className="ledger__item stamp-in" style={{ animationDelay: `${i * 0.04}s` }}>
              <div className="ledger__main">
                <h3 className="ledger__title">{s.title}</h3>
                <div className="ledger__meta">
                  <span className="tag">⏰ {new Date(s.time).toLocaleString()}</span>
                </div>
              </div>
              <div className="ledger__actions">
                <button type="button" className="btn-vintage btn-vintage--sm btn-vintage--ghost" onClick={() => startEdit(s)}>
                  ✎ Edit
                </button>
                <button type="button" className="btn-vintage btn-vintage--sm btn-vintage--seal" onClick={() => handleDelete(s._id)}>
                  🗑 Erase
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </VintageFrame>
  );
};

export default Schedule;
