import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { landingUrl } from './siteNavigation.js';

const route = path => landingUrl(new URL(path, 'https://example.test'));

test('CYLUS landing preserves deep links and maps previous public sections', () => {
  assert.equal(route('/'), '/');
  assert.equal(route('/?ref=club#events'), '/?ref=club#events');
  assert.equal(route('/#register'), '/#tickets');
  assert.equal(route('/register/'), '/#tickets');
  assert.equal(route('/program'), '/#schedule');
  assert.equal(route('/tracks'), '/#station-workshops');
  assert.equal(route('/people'), '/#speakers');
  assert.equal(route('/cylus-landing/#contact'), '/#contact');
});

test('the landing does not consume protected routes or ticket fragments', () => {
  for (const path of ['/admin', '/admin/check-in', '/admin/tickets', '/registration',
    '/complete-registration', '/ticket#ticket=mock', '/terms-and-conditions', '/privacy-policy']) {
    assert.equal(route(path), null);
  }
});

test('landing sends both ticket actions to the information section while closed', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.equal(html.match(/href="#tickets"/g)?.length, 2);
  assert.match(html, /id="tickets"/);
  assert.doesNotMatch(html, /href="\/registration"|vyora/i);
});
