import React, { useCallback, useEffect, useState } from 'react';
import ParticipantTicket from './ParticipantTicket.jsx';
import { registrationApi } from './registrationApi.js';
import './registration.css';

const SESSION_KEY = 'vyora26.ticket.view';

function accessToken() {
  const fragment = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const fromLink = fragment.get('ticket');
  if (fromLink) {
    window.history.replaceState(window.history.state, '', '/ticket');
    try { sessionStorage.setItem(SESSION_KEY, fromLink); } catch { /* Use the link in memory. */ }
    return fromLink;
  }
  try { return sessionStorage.getItem(SESSION_KEY); } catch { return null; }
}

export default function TicketPage() {
  const [session, setSession] = useState(() => ({ token: accessToken(), revision: 0 }));
  useEffect(() => {
    function update() {
      const token = accessToken();
      setSession(previous => ({ token, revision: previous.revision + 1 }));
    }
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  return <TicketView key={session.revision} token={session.token} />;
}

function TicketView({ token }) {
  const [ticket, setTicket] = useState(null);
  const [state, setState] = useState('loading');
  const [message, setMessage] = useState('');

  const load = useCallback(async () => {
    if (!token) {
      setState('error');
      setMessage('This ticket link is missing or invalid.');
      return;
    }
    setState('loading');
    setMessage('');
    try {
      setTicket(await registrationApi.viewTicket(token));
      setState('ready');
    } catch (error) {
      setState('error');
      setMessage(error.message || 'The ticket could not be loaded.');
    }
  }, [token]);

  useEffect(() => { load(); }, [load]);

  return <main className="registration-page ticket-view-page" id="main-content"><div className="registration-container ticket-view-container"><div className="ticket-view-heading"><span>// SECURE TICKET VIEW</span><h1>YOUR CYLUS 2027 TICKET</h1><p>Keep this link private. You’ll need the QR code at check-in.</p></div>{state === 'loading' && <ParticipantTicket loading />}{state === 'error' && <ParticipantTicket error={message} onRetry={load} />}{state === 'ready' && <ParticipantTicket ticket={ticket} />}</div></main>;
}
