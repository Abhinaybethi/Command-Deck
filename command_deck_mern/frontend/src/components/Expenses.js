import React, { useId, useState } from 'react';
import { Form, Alert } from 'react-bootstrap';
import { useResource } from '../utils/useResource';
import VintageFrame from './VintageFrame';

const Expenses = () => {
  const { items: expenses, loading, submitting, error, clearError, create, update, remove } =
    useResource('/api/expenses');
  const [form, setForm] = useState({ amount: '', category: '' });
  const [editId, setEditId] = useState(null);
  const amountId = useId();
  const categoryId = useId();

  const updateField = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
  };

  const resetForm = () => {
    setForm({ amount: '', category: '' });
    setEditId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.amount || !form.category.trim()) return;
    const payload = {
      amount: Number(form.amount),
      category: form.category,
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

  const startEdit = (expense) => {
    setEditId(expense._id);
    setForm({ amount: String(expense.amount), category: expense.category });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Strike this entry from the ledger?')) return;
    try {
      await remove(id);
    } catch {
      /* surfaced via error state */
    }
  };

  const total = expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);

  return (
    <VintageFrame
      title="The Ledger"
      subtitle="Every coin, carefully recorded."
    >
      {error && (
        <Alert variant="danger" className="alert-vintage alert-vintage--danger" dismissible onClose={clearError} role="alert">
          ⚠ {error}
        </Alert>
      )}

      <Form onSubmit={handleSubmit} noValidate className="form-vintage" aria-label={editId ? 'Edit expense' : 'Add expense'}>
        <div className="row g-3 align-items-end">
          <Form.Group className="form-group col-md-4" controlId={amountId}>
            <Form.Label>⚜ Amount</Form.Label>
            <Form.Control
              type="number"
              step="0.01"
              min="0"
              value={form.amount}
              onChange={updateField('amount')}
              required
              placeholder="0.00"
            />
          </Form.Group>
          <Form.Group className="form-group col-md-5" controlId={categoryId}>
            <Form.Label>✒ Category</Form.Label>
            <Form.Control
              type="text"
              value={form.category}
              onChange={updateField('category')}
              required
              maxLength={50}
              placeholder="Tea, Books, Coal…"
            />
          </Form.Group>
          <div className="col-md-3 d-flex gap-2">
            <button
              type="submit"
              className={`btn-vintage ${editId ? 'btn-vintage--ink' : ''}`}
              disabled={submitting}
            >
              {submitting ? <span className="spinner-vintage" /> : editId ? '✎ Revise' : '✦ Record'}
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
        The Book of Expenses
      </h2>

      {loading ? (
        <p className="text-center py-3"><span className="spinner-vintage" /> <em>Adding the columns…</em></p>
      ) : expenses.length === 0 ? (
        <div className="empty-state">
          <span className="glyph" aria-hidden="true">⚜</span>
          The ledger is empty. Record your first expense above.
        </div>
      ) : (
        <>
          <ul className="ledger">
            {expenses.map((e, i) => (
              <li key={e._id} className="ledger__item stamp-in" style={{ animationDelay: `${i * 0.04}s` }}>
                <div className="ledger__main">
                  <h3 className="ledger__title">${Number(e.amount).toFixed(2)}</h3>
                  <div className="ledger__meta">
                    <span className="tag">{e.category}</span>
                    <span className="tag">✎ {new Date(e.date).toLocaleString()}</span>
                  </div>
                </div>
                <div className="ledger__actions">
                  <button type="button" className="btn-vintage btn-vintage--sm btn-vintage--ghost" onClick={() => startEdit(e)}>
                    ✎ Edit
                  </button>
                  <button type="button" className="btn-vintage btn-vintage--sm btn-vintage--seal" onClick={() => handleDelete(e._id)}>
                    🗑 Strike
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div
            className="alert-vintage alert-vintage--info mt-4 d-flex justify-content-between align-items-center"
            role="status"
            aria-live="polite"
          >
            <span className="font-display"><em>Grand Total</em></span>
            <span className="font-display" style={{ fontSize: '1.4rem' }}>
              <strong>${total.toFixed(2)}</strong>
            </span>
          </div>
        </>
      )}
    </VintageFrame>
  );
};

export default Expenses;
