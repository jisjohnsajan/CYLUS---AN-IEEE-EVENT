import React from 'react';
import { REGISTRATION_CLOSED_LABEL } from './registrationAvailability.js';

export default function RegistrationClosedPage() {
  return <main className="notice" id="main-content">
    <span>CYLUS / TICKETS</span>
    <h1>{REGISTRATION_CLOSED_LABEL}</h1>
    <p>Registration for CYLUS hasn’t opened yet. See the event guide for ticket prices, additional charges and the three-night accommodation rate.</p>
    <p>For registration or payment help, email <a href="mailto:ieeesb@vjec.ac.in">ieeesb@vjec.ac.in</a>. If you were charged, please avoid paying again while the organizers review your transaction.</p>
    <a className="guide-link" href="/#tickets">Registration &amp; pricing ↗</a>
  </main>;
}
