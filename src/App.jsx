import React, { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import CompleteRegistrationPage from './CompleteRegistrationPage.jsx';
import TicketPage from './TicketPage.jsx';
import RegistrationClosedPage from './RegistrationClosedPage.jsx';
import { descriptions, informationPages, PolicyPage, Footer } from './InformationPages.jsx';
import { publicRegistrationAvailability } from './registrationAvailability.js';

const AdminPage = lazy(() => import('./AdminPage.jsx'));
const RegistrationPage = lazy(() => import('./RegistrationPage.jsx'));
const staffPaths = new Set([
  '/admin', '/admin/check-in', '/admin/tickets', '/admin/edit-ticket',
  '/admin/manual-ticket', '/admin/ticket-email-resender',
]);

export default function App({ path }) {
  if (staffPaths.has(path)) return <AdminPage />;
  let page;
  if (path === '/registration') {
    page = publicRegistrationAvailability.open ? <RegistrationPage /> : <RegistrationClosedPage />;
  } else if (path === '/complete-registration') {
    page = <CompleteRegistrationPage />;
  } else if (path === '/ticket') {
    page = <TicketPage />;
  } else if (informationPages.has(path)) {
    page = <PolicyPage path={path} />;
  } else {
    page = <main className="notice"><h1>Page not found</h1><a href="/">Return to CYLUS</a></main>;
  }

  return <div className="portal">
    <header className="site-header">
      <a className="wordmark" href="/">CYLUS</a>
      <nav aria-label="Event guide">
        <a href="/#events">Events</a><a href="/#tickets">Ticket info</a><a href="/#contact">Contact</a>
      </nav>
    </header>
    {page}
    <Footer />
  </div>;
}

export function mountPortal() {
  const path = window.location.pathname.replace(/\/+$/, '');
  const titles = new Map([
    ['/registration', 'Registration'], ['/complete-registration', 'Complete registration'],
    ['/ticket', 'Your ticket'], ...informationPages,
  ]);
  const title = staffPaths.has(path) ? 'Staff console' : titles.get(path) || 'Page not found';
  document.title = title + ' | CYLUS';
  if (descriptions[path]) {
    document.querySelector('meta[name="description"]').content = descriptions[path];
  }
  createRoot(document.getElementById('root')).render(
    <Suspense fallback={<p role="status">Loading CYLUS…</p>}><App path={path} /></Suspense>,
  );
}
