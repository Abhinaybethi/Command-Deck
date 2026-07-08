import React, { useEffect, useState } from 'react';
import { Row, Col, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage } from '../utils/api';
import VintageFrame from './VintageFrame';
import { useTypewriter } from '../utils/useTypewriter';

const TILES = [
  { key: 'reminders', label: 'Reminders', glyph: '✎', variant: 'reminders', to: '/reminders' },
  { key: 'notes',     label: 'Notes',     glyph: '✑', variant: 'notes',     to: '/notes'     },
  { key: 'expenses',  label: 'Ledger',    glyph: '⚜', variant: 'expenses',  to: '/expenses'  },
  { key: 'schedule',  label: 'Schedule',  glyph: '☉', variant: 'schedule',  to: '/schedule'  },
];

const Dashboard = () => {
  const { user, client } = useAuth();
  const [stats, setStats] = useState({
    reminders: 0,
    notes: 0,
    expenses: 0,
    expenseTotal: 0,
    todayExpense: 0,
    schedule: 0,
  });
  const [todayEvents, setTodayEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const greeting = useTypewriter(user ? `Greetings, ${user.name}.` : '', 60);

  useEffect(() => {
    if (!user || !client) return undefined;

    let cancelled = false;
    const load = async () => {
      try {
        const [remindersRes, notesRes, expensesRes, scheduleRes] = await Promise.all([
          client.get('/api/reminders'),
          client.get('/api/notes'),
          client.get('/api/expenses'),
          client.get('/api/schedule'),
        ]);
        if (cancelled) return;

        const reminders = remindersRes.data || [];
        const notes = notesRes.data || [];
        const expenses = expensesRes.data || [];
        const schedule = scheduleRes.data || [];

        const expenseTotal = expenses.reduce(
          (sum, exp) => sum + Number(exp.amount || 0),
          0
        );

        const now = new Date();
        const todayStart = new Date(now);
        todayStart.setHours(0, 0, 0, 0);
        const todayEnd = new Date(todayStart);
        todayEnd.setDate(todayStart.getDate() + 1);

        const todayExpense = expenses
          .filter((e) => {
            const d = new Date(e.date);
            return d >= todayStart && d < todayEnd;
          })
          .reduce((sum, e) => sum + Number(e.amount || 0), 0);

        setStats({
          reminders: reminders.length,
          notes: notes.length,
          expenses: expenses.length,
          expenseTotal: Number(expenseTotal.toFixed(2)),
          todayExpense: Number(todayExpense.toFixed(2)),
          schedule: schedule.length,
        });

        const todayItems = [
          ...reminders
            .filter((r) => {
              const t = new Date(r.time);
              return t >= todayStart && t < todayEnd;
            })
            .map((r) => ({
              type: 'reminder',
              title: r.title,
              time: new Date(r.time).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              }),
              _id: `reminder-${r._id}`,
            })),
          ...schedule
            .filter((s) => {
              const t = new Date(s.time);
              return t >= todayStart && t < todayEnd;
            })
            .map((s) => ({
              type: 'schedule',
              title: s.title,
              time: new Date(s.time).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              }),
              _id: `schedule-${s._id}`,
            })),
        ].sort((a, b) => {
          const [ah = '0', am = '0'] = (a.time.match(/^(\d{1,2}):(\d{2})/) || []);
          const [bh = '0', bm = '0'] = (b.time.match(/^(\d{1,2}):(\d{2})/) || []);
          return Number(ah) * 60 + Number(am) - (Number(bh) * 60 + Number(bm));
        });

        setTodayEvents(todayItems);
      } catch (err) {
        if (!cancelled) setError(extractErrorMessage(err, 'Failed to load dashboard'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [user, client]);

  if (!user) {
    return (
      <VintageFrame title="The Dashboard" subtitle="Unsealing the journal…">
        <p className="text-center py-4"><span className="spinner-vintage" /></p>
      </VintageFrame>
    );
  }

  return (
    <VintageFrame
      title="The Dashboard"
      subtitle={greeting || 'A vintage overview of your day.'}
      glow
    >
      {error && (
        <Alert variant="danger" className="alert-vintage alert-vintage--danger" role="alert">
          ⚠ {error}
        </Alert>
      )}

      <Row className="g-4 mb-4">
        {TILES.map((tile, idx) => (
          <Col md={3} key={tile.key}>
            <div
              className={`stat-tile stat-tile--${tile.variant} stamp-in`}
              style={{ animationDelay: `${idx * 0.08}s` }}
            >
              <div className="stat-tile__emblem" aria-hidden="true">{tile.glyph}</div>
              <h3 className="stat-tile__title">{tile.label}</h3>
              <p className="stat-tile__value">{stats[tile.key]}</p>
              {tile.key === 'expenses' && (
                <p className="stat-tile__sub">
                  Today: <strong>${stats.todayExpense.toFixed(2)}</strong>
                  <br />
                  <em>Total: ${stats.expenseTotal.toFixed(2)}</em>
                </p>
              )}
              <Link to={tile.to} className="btn-vintage btn-vintage--sm btn-vintage--ghost mt-2">
                View Ledger
              </Link>
            </div>
          </Col>
        ))}
      </Row>

      <div className="divider-orn" aria-hidden="true">
        <span className="glyph">❦</span>
      </div>

      <h2 className="font-display mb-3" style={{ textAlign: 'center' }}>
        ✦ Today's Appointments ✦
      </h2>

      {loading ? (
        <div className="text-center py-3">
          <span className="spinner-vintage" /> <em>Reading the almanac…</em>
        </div>
      ) : todayEvents.length === 0 ? (
        <div className="empty-state">
          <span className="glyph" aria-hidden="true">✒</span>
          No appointments inscribed for today.
        </div>
      ) : (
        <ul className="ledger">
          {todayEvents.map((event) => (
            <li key={event._id} className="ledger__item stamp-in">
              <div className="ledger__main">
                <h3 className="ledger__title">{event.title}</h3>
                <div className="ledger__meta">
                  <span className="tag">{event.time}</span>
                  <span>{event.type === 'reminder' ? '⏰ Reminder' : '📅 Scheduled'}</span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </VintageFrame>
  );
};

export default Dashboard;
