import { landingUrl } from './siteNavigation.js';
import { publicRegistrationAvailability } from './registrationAvailability.js';

function loadStyle(name) {
  return new Promise(resolve => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/cylus-landing/' + name + '.css';
    link.onload = link.onerror = resolve;
    document.head.append(link);
  });
}

async function mountLanding(template) {
  // Hash navigation and poster measurements need the final layout.
  await Promise.all(['style', 'guide', 'stations'].map(loadStyle));
  const content = template.content;
  if (publicRegistrationAvailability.open) {
    const message = content.querySelector('[data-info="registration"]');
    message.removeAttribute('data-info');
    message.textContent = 'Registration is open. Review your options and fees before paying.';
    const link = content.querySelector('#tickets .stub a');
    link.href = publicRegistrationAvailability.href || '/registration';
    link.textContent = 'Register for CYLUS ↗';
  }
  document.getElementById('root').replaceWith(content);
  // Keep the poster's ordered classic scripts out of authenticated pages.
  for (const name of ['loop', 'events', 'main']) {
    const script = document.createElement('script');
    script.async = false;
    script.src = '/cylus-landing/' + name + '.js';
    document.head.append(script);
  }
}

const landing = landingUrl(window.location);
const template = document.getElementById('landing');
template.remove();
if (landing) {
  history.replaceState(history.state, '', landing);
  mountLanding(template);
} else {
  import('./App.jsx').then(({ mountPortal }) => mountPortal());
}
