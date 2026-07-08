import React, { useState } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  Outlet,
  NavLink,
  Link,
  useLocation,
} from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import './App.css';
import Dashboard from './components/Dashboard';
import LoginPage from './components/LoginPage';
import RegisterPage from './components/RegisterPage';
import Reminders from './components/Reminders';
import Notes from './components/Notes';
import Expenses from './components/Expenses';
import Schedule from './components/Schedule';
import VoiceNotes from './components/VoiceNotes';
import Dictation from './components/Dictation';

const PrivateRoute = () => {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) {
    return (
      <div className="text-center py-5" role="status" aria-live="polite">
        <span className="spinner-vintage" /> <span className="font-display">Unsealing the journal…</span>
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return <Outlet />;
};

const NAV_ITEMS = [
  { to: '/',              label: 'Dashboard',  end: true, glyph: '✦' },
  { to: '/reminders',     label: 'Reminders',  glyph: '✎' },
  { to: '/notes',         label: 'Notes',      glyph: '✑' },
  { to: '/expenses',      label: 'Ledger',     glyph: '⚜' },
  { to: '/schedule',      label: 'Schedule',   glyph: '☉' },
  { to: '/voice-notes',   label: 'Voice Log',  glyph: '◉' },
  { to: '/dictation',     label: 'Dictation',  glyph: '✤' },
];

function AppShell() {
  const { user, logout } = useAuth();
  const [navOpen, setNavOpen] = useState(false);

  return (
    <div className="App">
      <nav className="vintage-nav" aria-label="Main">
        <div className="vintage-nav__inner">
          <Link className="vintage-nav__brand" to="/">
            <span className="glyph" aria-hidden="true">✦</span>
            <span>Command Deck</span>
          </Link>

          <button
            type="button"
            className="vintage-nav__toggler"
            aria-controls="primary-nav"
            aria-expanded={navOpen}
            aria-label="Toggle navigation"
            onClick={() => setNavOpen((v) => !v)}
          >
            ☰
          </button>

          <ul
            id="primary-nav"
            className={`vintage-nav__links ${navOpen ? 'open' : ''}`}
          >
            {NAV_ITEMS.map((item) => (
              <li className="nav-item" key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `vintage-nav__link ${isActive ? 'active' : ''}`
                  }
                  onClick={() => setNavOpen(false)}
                >
                  <span aria-hidden="true">{item.glyph}&nbsp;</span>
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="vintage-nav__spacer" />

          {user && (
            <div className="d-flex align-items-center gap-2">
              <span className="vintage-nav__user">
                <em>Welcome, {user.name}</em>
              </span>
              <button
                type="button"
                className="vintage-nav__logout"
                onClick={logout}
                aria-label="Sign out"
              >
                ⎋ Sign out
              </button>
            </div>
          )}
        </div>
      </nav>

      <main className="vintage-main">
        <Outlet />
      </main>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route element={<PrivateRoute />}>
            <Route element={<AppShell />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="reminders" element={<Reminders />} />
              <Route path="notes" element={<Notes />} />
              <Route path="expenses" element={<Expenses />} />
              <Route path="schedule" element={<Schedule />} />
              <Route path="voice-notes" element={<VoiceNotes />} />
              <Route path="dictation" element={<Dictation />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
