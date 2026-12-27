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
  const styles = Promise.all(['style', 'guide', 'stations'].map(loadStyle));
  // Template assets are invisible to the browser's preload scanner.
  function preload(file, as) {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = as;
    link.href = '/cylus-landing/' + file;
    if (as === 'font') link.crossOrigin = 'anonymous';
    document.head.append(link);
  }
  preload(matchMedia('(max-width: 520px)').matches ? 'assets/glass-mobile.webp' : 'assets/glass.webp', 'image');
  preload('assets/fonts/cylus.woff2', 'font');
  preload('events.js', 'script');
  preload('main.js', 'script');
  await styles;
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
  for (const name of ['events', 'main', 'loop']) {
    const script = document.createElement('script');
    script.async = name === 'loop';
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
