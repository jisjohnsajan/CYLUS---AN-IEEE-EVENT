import React from 'react';

// The supplementary form uses this value as a submission gate. Publishing
// public information must not enable submissions.
export const terms = '';

export const informationPages = new Map([
  ['/about-us', 'About us'],
  ['/contact-us', 'Contact us'],
  ['/terms-and-conditions', 'Terms & Conditions'],
  ['/privacy-policy', 'Privacy Policy'],
  ['/cancellation-and-refund', 'Cancellation & Refund Policy'],
  ['/shipping-and-delivery', 'Shipping & Delivery Policy'],
]);
export const informationPaths = new Set(informationPages.keys());

export const descriptions = {
  '/about-us': 'Meet the organizers of CYLUS and explore the three-day student programme planned for January 23–25, 2027.',
  '/contact-us': 'Contact IEEE Student Branch VJEC for help with CYLUS registration, payments, duplicate charges and tickets.',
  '/terms-and-conditions': 'Read the conditions for CYLUS registration, eligibility, conduct, safety and changes to the programme.',
  '/privacy-policy': 'Learn how CYLUS handles participant information, payment references, digital tickets and check-in records.',
  '/cancellation-and-refund': 'Review the CYLUS no-cancellation rule, payment discrepancy process and arrangements for event changes.',
  '/shipping-and-delivery': 'Find out how to receive your CYLUS digital ticket, use it at check-in and report a missing confirmation.',
};

export function SupportEmail() {
  return <a href="mailto:ieeesb@vjec.ac.in">ieeesb@vjec.ac.in</a>;
}

function Organizer() {
  return <address>
    <strong>IEEE Student Branch VJEC</strong><br />
    Vimal Jyothi Engineering College<br />
    Chemperi, Kannur, Kerala, India<br />
    <SupportEmail />
  </address>;
}

export function Footer() {
  return <footer className="site-footer">
    <div><strong>© 2027 CYLUS</strong><Organizer /></div>
    <nav aria-label="Organizer and policies">
      {[...informationPages].map(([href, label]) => <a key={href} href={href}>{label}</a>)}
      <a href="/#tickets">Registration &amp; pricing</a>
    </nav>
  </footer>;
}

function About() {
  return <>
    <p>IEEE Student Branch VJEC at Vimal Jyothi Engineering College organizes CYLUS, a three-day student event scheduled for <strong>January 23–25, 2027</strong>.</p>
    <p>Students can explore technical subjects, practise presenting their work and meet peers through hands-on activities and discussion.</p>
    <h2>What’s planned</h2>
    <ul>
      <li><strong>January 23</strong> — Participant registration, inauguration, a technical talk, dinner and icebreakers.</li>
      <li><strong>January 24</strong> — A Paithalmala trek, panel discussion, interactive games and DJ Night.</li>
      <li><strong>January 25</strong> — Parallel workshops, the ₹10,000 Hackathon, Session on Financial Literacy, MD Session, games and a campfire.</li>
    </ul>
    <p>Workshops include CyberShield: Exploring Cybersecurity & Ethical Hacking, WebCraft: Modern Web Development, DesignX: UI/UX Design with Figma, Agentic AI: Building Intelligent AI Agents. The Reels Competition has a ₹5,000 prize pool. See the <a href="/#schedule">three-day programme</a> for the schedule.</p>
    <h2>Planning your visit</h2>
    <p>Paithalmala is the proposed trek location. The main event venue has yet to be confirmed. Check with the <a href="/contact-us">organizing team</a> before making travel arrangements.</p>
    <p>Activities may change and may have separate eligibility or capacity limits. A programme listing does not guarantee admission or inclusion in a pass. Check <a href="/#tickets">registration and pricing</a> for availability.</p>
  </>;
}

function Contact() {
  return <>
    <p>For help with CYLUS, email the organizing team at <SupportEmail />.</p>
    <h2>Organizer and correspondence address</h2>
    <Organizer />
    <h2>How we can help</h2>
    <ul>
      <li><strong>Event and registration</strong> — Ask about the venue, schedule, workshops, eligibility, access needs or completing a registration.</li>
      <li><strong>Payment assistance</strong> — Report a duplicate charge or a debit without confirmation. Include the information listed in our <a href="/cancellation-and-refund">payment review procedure</a>. Avoid paying again while a charge is unresolved.</li>
      <li><strong>Ticket delivery</strong> — If your confirmation or ticket is missing, check your spam folder and follow the <a href="/shipping-and-delivery">digital delivery guide</a>.</li>
    </ul>
    <p>For an existing booking, write from your registered email address and include your name and registration ID if available. Never send a password, OTP, card details, UPI PIN, private ticket link or QR code.</p>
  </>;
}

function Conditions() {
  return <>
    <p>These terms apply to registration for and participation in CYLUS, organized by IEEE Student Branch VJEC and scheduled for January 23–25, 2027.</p>
    <h2>Registration and payment</h2>
    <ul>
      <li>Provide accurate, complete information and review your details, selected category, options and applicable fees before paying. GST and payment gateway charges apply in addition to the ticket price. Accommodation is priced separately for three nights. See <a href="/#tickets">registration and pricing</a>.</li>
      <li>Places are subject to availability and capacity limits. A reservation or bank debit alone does not confirm admission. Registration is confirmed only once payment has been verified and the registration process has completed successfully.</li>
      <li>After successful payment, participant-requested cancellations and refunds for nonattendance are unavailable. See the <a href="/cancellation-and-refund">Cancellation &amp; Refund Policy</a> for payment errors, exceptions and applicable rights.</li>
    </ul>
    <h2>Your responsibilities</h2>
    <p>Meet the eligibility requirements for your selected category. To use the IEEE member rate, provide valid IEEE membership information. Follow the schedule, event rules, safety requirements and reasonable instructions from organizers and authorized personnel. Cooperate with staff and act responsibly.</p>
    <h2>Code of conduct</h2>
    <p>Treat others respectfully at the venue, workshops, competitions, recreational sessions, on treks and during any organized travel or accommodation. Respect college facilities, equipment and other people’s property.</p>
    <p>Harassment, threats, violence, deliberate disruption, property damage, serious misconduct and behaviour that puts participants, organizers, staff or the public at risk are prohibited.</p>
    <h2>Alcohol, drugs and prohibited substances</h2>
    <p>Possession, consumption, distribution or use of alcohol, illegal drugs or other prohibited substances is strictly prohibited on event premises, in event accommodation, during organized transport and at all CYLUS activities.</p>
    <h2>Disciplinary action</h2>
    <p>Organizers may remove participants for serious misconduct, rule violations, safety concerns, prohibited substances or repeated failure to follow reasonable instructions. Decisions depend on the circumstances and applicable institutional rules.</p>
    <p>Where appropriate, serious violations may be reported to the organizing institution, the participant’s institution or relevant authorities under applicable procedures. Disciplinary removal does not entitle a participant to an ordinary refund, subject to applicable law.</p>
    <h2>Safety and activities</h2>
    <p>Take reasonable care of your own safety and that of others during workshops, competitions, travel, trekking and recreational activities. Follow safety briefings and promptly report significant concerns to staff. Each activity is subject to its safety and eligibility requirements. Outdoor sessions may be changed, postponed or cancelled for weather, safety or operational reasons.</p>
    <h2>Changes to the event</h2>
    <p>Schedules, speakers, workshops, competitions, venues, transport and activities may change when reasonably necessary because of weather, safety, availability or operational circumstances. Organizers will communicate material changes through official event channels.</p>
    <h2>Related policies</h2>
    <p>Read the <a href="/privacy-policy">Privacy Policy</a> for information about your data and the <a href="/shipping-and-delivery">Shipping &amp; Delivery Policy</a> for confirmation, QR tickets and entry.</p>
  </>;
}

function Privacy() {
  return <>
    <p>IEEE Student Branch VJEC handles the information you provide when registering for CYLUS and records the details needed to confirm payments, issue tickets and manage attendance.</p>
    <h2>Information we collect</h2>
    <ul>
      <li>Your full name, email address, phone number, year of study, department and class.</li>
      <li>IEEE membership status and, for members, membership ID. We record your workshop selection, hostel status and, where applicable, hostel name or requested stay type.</li>
      <li>If you complete the supplementary form, your gender, food preference, whether you have a health or safety concern, any accompanying note and your acceptance of the terms. Health information helps the team plan assistance and respond to emergencies.</li>
      <li>Registration and ticket identifiers, amounts, order and payment references, verification and registration status, delivery status and attendance or check-in records.</li>
    </ul>
    <h2>How we use this information</h2>
    <p>We use it to manage places and eligibility, verify payments, resolve discrepancies, prevent misuse, deliver digital tickets, check attendance and provide support. Where relevant, it helps us coordinate workshops, accommodation and meals and communicate event instructions and changes.</p>
    <p>The website uses browser session storage to recover a registration and display a ticket opened from a private link. Keep links and QR codes private, especially on shared devices.</p>
    <h2>Razorpay Checkout</h2>
    <p>Razorpay processes online payments. Your name and contact details may be used to prefill Checkout. Razorpay handles payment credentials entered there. CYLUS does not collect or store full card numbers, CVVs, UPI PINs, one-time passwords or other payment authentication credentials.</p>
    <p>We retain transaction references, amounts and payment status for verification, support and reconciliation.</p>
    <h2>Access and service providers</h2>
    <p>Authorized organizers and check-in staff use registration information according to their roles. Firebase supports registration records and staff access, Razorpay handles payments and Resend delivers confirmation emails and ticket links.</p>
    <h2>Protection and retention</h2>
    <p>We use measures such as authenticated staff access and private ticket links to limit unauthorized access and disclosure. Information is retained as needed for event administration, reconciliation, participant support and applicable legal or institutional obligations.</p>
  </>;
}

function Refunds() {
  return <>
    <p className="policy-callout"><strong>After successful payment, you cannot cancel your CYLUS registration or request a refund for changing your plans or missing the event.</strong></p>
    <p>Review your details, ticket category, fees and event information before paying. We do not accept participant-requested cancellations after payment. Registration fees are non-refundable for nonattendance, personal circumstances or changes in availability. This policy does not limit rights or remedies under applicable law.</p>
    <h2>Duplicate payments</h2>
    <p>If you think you paid more than once for one registration, email <SupportEmail />. We review duplicate charges as payment discrepancies, separately from participant cancellations. Please include:</p>
    <ul>
      <li>Your registered name and email address.</li>
      <li>Your registration ID, if available.</li>
      <li>Each Razorpay payment ID or transaction reference, amount and transaction date.</li>
    </ul>
    <p>Organizers will check the payment records and determine the appropriate resolution. Do not send card details, PINs or one-time passwords.</p>
    <h2>Debited without confirmation</h2>
    <p><strong>Do not pay again while a transaction is unresolved.</strong> Email <SupportEmail /> with the details above. The organizers will compare the registration record with Razorpay’s records and review the payment status.</p>
    <h2>Event cancellation or postponement</h2>
    <p>If the organizers cancel or materially postpone CYLUS, affected participants will be informed of the arrangements and any refund or alternative resolution available in the circumstances and under applicable law.</p>
    <h2>Approved exceptions</h2>
    <p>For an approved refund, initiation by the organizers and credit by the payment provider or bank are separate steps. A refund may take additional time to appear after initiation. For the status of a specific case, contact <SupportEmail /> with your transaction reference.</p>
  </>;
}

function Delivery() {
  return <>
    <p>CYLUS provides digital event registrations only. No physical product or paper ticket is shipped.</p>
    <h2>Confirmation and your QR ticket</h2>
    <p>Registration is confirmed electronically after payment verification and successful registration confirmation. Once issued, your QR ticket can be viewed and downloaded from the registration website. The confirmation email sent to your registered address includes a private ticket link.</p>
    <p>Verification, ticket generation and email delivery can finish at different times. A delayed email alone does not mean your payment failed.</p>
    <h2>Missing a confirmation or ticket?</h2>
    <p>Check your registered inbox and spam or junk folder. If you paid and still cannot find your confirmation or ticket, email <SupportEmail /> with your registered name, email, registration ID if available, Razorpay payment ID or transaction reference, amount and date.</p>
    <p>Avoid paying again while a transaction is under review. See <a href="/cancellation-and-refund">payment discrepancies and refunds</a>.</p>
    <h2>Event entry</h2>
    <p>Save your digital ticket, keep it private and present the QR code at check-in as instructed. Access requires confirmed registration, a valid ticket and compliance with the <a href="/terms-and-conditions">event rules</a>.</p>
  </>;
}

const content = new Map([
  ['/about-us', About], ['/contact-us', Contact], ['/terms-and-conditions', Conditions],
  ['/privacy-policy', Privacy], ['/cancellation-and-refund', Refunds], ['/shipping-and-delivery', Delivery],
]);

export function PolicyPage({ path }) {
  const Content = content.get(path);
  return <main className="notice policy" id="main-content">
    <article>
      <span>CYLUS / 23–25 January 2027</span>
      <h1>{informationPages.get(path)}</h1>
      <Content />
      {path !== '/contact-us' && <p className="policy-support">Questions? Email <SupportEmail /> or <a href="/contact-us">contact the organizers</a>.</p>}
    </article>
  </main>;
}
