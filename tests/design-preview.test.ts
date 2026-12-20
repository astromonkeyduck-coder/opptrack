import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { load } from 'cheerio';
import Preview from '../app/preview/page';
import { PasswordField } from '../app/components/password-field';
import { AppShell } from '../app/components/app-shell';

test('preview clearly labels fictional listings and offers only practice controls', () => {
  const $ = load(renderToStaticMarkup(createElement(Preview)));
  assert.match($('main').text(), /fictional events/);
  assert.equal($('article.event-card').length, 1);
  assert.equal($('article h2').text(), 'The future of walkable cities');
  assert.equal($('.deck-position strong').text(), '1 / 4');
  for (const choice of ['Pass on', 'Save']) {
    assert.equal($('button[aria-label^="' + choice + ' The future of walkable cities"]').length, 1);
  }
  assert.equal($('button[aria-label="Undo last decision"][disabled]').length, 1);
  assert.equal($('form,iframe').length, 0);
  assert.equal($('#preview-saved h2 span').text(), '0');
  for (const a of $('.app-nav a').toArray()) assert.equal($($(a).attr('href')!).length, 1);
  for (const a of $('a').toArray()) assert.match($(a).attr('href') || '', /^(?:\/|#[\w-]+)$/);
});

test('sign-in masks the password by default and offers recovery without submitting', () => {
  const $ = load(renderToStaticMarkup(createElement(PasswordField)));
  assert.equal($('input#password[type="password"][autocomplete="current-password"]').length, 1);
  assert.equal($('label[for="password"]').text(), 'Password');
  assert.equal($('button[type="button"][aria-label="Show password"]').length, 1);
  assert.equal($('a[href="/recovery"]').text(), 'Forgot password?');
});

test('quick navigation includes the main review pages and reflects the active page', () => {
  const $ = load(renderToStaticMarkup(createElement(AppShell, { active: 'deadlines', children: 'Sample' })));
  assert.deepEqual(
    $('.mobile-tabs a')
      .toArray()
      .map((a) => $(a).attr('href')),
    ['/inbox', '/inbox?decision=save', '/deadlines'],
  );
  for (const nav of ['.mobile-tabs', '.mobile-menu', '.app-nav']) {
    assert.equal($(nav + ' a[aria-current="page"]').attr('href'), '/deadlines');
  }
  assert.equal($('.skip-link').attr('href'), '#' + $('main').attr('id'));
});
