import React, { useId, useState } from 'react';
import { Form, Alert } from 'react-bootstrap';
import { useResource } from '../utils/useResource';
import VintageFrame from './VintageFrame';

const Notes = () => {
  const { items: notes, loading, submitting, error, clearError, create, update, remove } =
    useResource('/api/notes');
  const [content, setContent] = useState('');
  const [editId, setEditId] = useState(null);
  const contentId = useId();

  const resetForm = () => {
    setContent('');
    setEditId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    try {
      if (editId) {
        await update(editId, { content });
      } else {
        await create({ content });
      }
      resetForm();
    } catch {
      /* surfaced via error state */
    }
  };

  const startEdit = (note) => {
    setEditId(note._id);
    setContent(note.content);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Tear up this note?')) return;
    try {
      await remove(id);
    } catch {
      /* surfaced via error state */
    }
  };

  return (
    <VintageFrame
      title="Notes"
      subtitle="A loose-leaf journal of your thoughts."
    >
      {error && (
        <Alert variant="danger" className="alert-vintage alert-vintage--danger" dismissible onClose={clearError} role="alert">
          ⚠ {error}
        </Alert>
      )}

      <Form onSubmit={handleSubmit} noValidate className="form-vintage" aria-label={editId ? 'Edit note' : 'Add note'}>
        <Form.Group className="form-group" controlId={contentId}>
          <Form.Label>✑ What is on your mind?</Form.Label>
          <Form.Control
            as="textarea"
            rows={4}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
            maxLength={5000}
            placeholder="Inscribe your thought…"
          />
        </Form.Group>
        <div className="d-flex gap-2">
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
      </Form>

      <div className="divider-orn" aria-hidden="true">
        <span className="glyph">❦</span>
      </div>

      <h2 className="font-display mb-3" style={{ textAlign: 'center' }}>
        Your Loose-Leaf Pages
      </h2>

      {loading ? (
        <p className="text-center py-3"><span className="spinner-vintage" /> <em>Flipping through the pages…</em></p>
      ) : notes.length === 0 ? (
        <div className="empty-state">
          <span className="glyph" aria-hidden="true">✑</span>
          No pages yet. Write your first thought above.
        </div>
      ) : (
        <ul className="ledger">
          {notes.map((n, i) => (
            <li key={n._id} className="ledger__item stamp-in" style={{ animationDelay: `${i * 0.04}s` }}>
              <div className="ledger__main">
                <p className="ledger__body">{n.content}</p>
                <div className="ledger__meta">
                  <span className="tag">✎ {new Date(n.date).toLocaleString()}</span>
                </div>
              </div>
              <div className="ledger__actions">
                <button type="button" className="btn-vintage btn-vintage--sm btn-vintage--ghost" onClick={() => startEdit(n)}>
                  ✎ Edit
                </button>
                <button type="button" className="btn-vintage btn-vintage--sm btn-vintage--seal" onClick={() => handleDelete(n._id)}>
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

export default Notes;
