const sections = new Map([
  ['home', 'home'], ['about', 'about'], ['events', 'events'], ['schedule', 'schedule'],
  ['speakers', 'speakers'], ['field', 'field'], ['contact', 'contact'], ['tickets', 'tickets'],
  ['program', 'schedule'], ['tracks', 'station-workshops'], ['people', 'speakers'],
  ['register', 'tickets'], ['trek', 'field'],
]);

export function landingUrl({ pathname, search, hash }) {
  const path = pathname.replace(/\/+$/, '') || '/';
  const section = sections.get(path.slice(1));
  if (section) return '/' + search + '#' + section;
  if (path !== '/' && path !== '/index.html' && path !== '/cylus-landing') return null;
  const alias = sections.get(hash.slice(1));
  return '/' + search + (alias ? '#' + alias : hash);
}
