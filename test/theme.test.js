import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';

import '../js/theme.js';

const { BtechTheme } = globalThis;
const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..');

test('theme module exposes the documented storage key and theme list', () => {
  assert.equal(BtechTheme.STORAGE_KEY, 'btech_cse_theme_v1');
  assert.deepEqual(BtechTheme.THEMES, ['cream', 'sepia', 'dark']);
});

test('resolveTheme prefers a valid saved theme over the OS preference', () => {
  assert.equal(BtechTheme.resolveTheme('sepia', true), 'sepia');
  assert.equal(BtechTheme.resolveTheme('dark', false), 'dark');
  assert.equal(BtechTheme.resolveTheme('cream', true), 'cream');
});

test('resolveTheme falls back to the OS preference when nothing valid is saved', () => {
  assert.equal(BtechTheme.resolveTheme(null, true), 'dark');
  assert.equal(BtechTheme.resolveTheme(null, false), 'cream');
  assert.equal(BtechTheme.resolveTheme('neon', true), 'dark');
  assert.equal(BtechTheme.resolveTheme(undefined, false), 'cream');
});

test('nextTheme cycles through cream -> sepia -> dark -> cream', () => {
  assert.equal(BtechTheme.nextTheme('cream'), 'sepia');
  assert.equal(BtechTheme.nextTheme('sepia'), 'dark');
  assert.equal(BtechTheme.nextTheme('dark'), 'cream');
  assert.equal(BtechTheme.nextTheme('bogus'), 'cream');
});

test('applyTheme sets data-theme, persists the choice and emits themechange', () => {
  const attrs = {};
  const store = new Map();
  const events = [];
  const fakeRoot = { setAttribute: (k, v) => { attrs[k] = v; } };
  const fakeStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v))
  };
  const fakeDoc = { dispatchEvent: (e) => events.push(e) };

  const applied = BtechTheme.applyTheme('dark', fakeStorage, fakeRoot, fakeDoc);

  assert.equal(applied, 'dark');
  assert.equal(attrs['data-theme'], 'dark');
  assert.equal(fakeStorage.getItem('btech_cse_theme_v1'), 'dark');
  assert.equal(events.length, 1);
  assert.equal(events[0].type, 'themechange');
  assert.equal(events[0].detail.theme, 'dark');
});

test('applyTheme rejects invalid themes and survives storage failures', () => {
  const attrs = {};
  const fakeRoot = { setAttribute: (k, v) => { attrs[k] = v; } };
  const brokenStorage = {
    setItem: () => { throw new Error('denied'); }
  };
  const applied = BtechTheme.applyTheme('rainbow', brokenStorage, fakeRoot, null);
  assert.equal(applied, 'cream');
  assert.equal(attrs['data-theme'], 'cream');
});

test('index.html wires the theme switcher end to end', () => {
  const html = readFileSync(join(repoRoot, 'index.html'), 'utf8');
  assert.match(html, /<script src="\.\/js\/theme\.js"><\/script>/);
  assert.match(html, /id="themeToggleBtn"/);
  assert.match(html, /data-theme/);
  assert.match(html, /themechange/);
});

test('theme.js survives a throwing window.localStorage getter on load and applyTheme', () => {
  const code = readFileSync(join(repoRoot, 'js', 'theme.js'), 'utf8');
  const attrs = {};
  const fakeWindow = {
    matchMedia: () => ({ matches: true })
  };
  Object.defineProperty(fakeWindow, 'localStorage', {
    get() {
      const err = new Error('Access is denied for this document');
      err.name = 'SecurityError';
      throw err;
    }
  });
  const context = {
    window: fakeWindow,
    document: {
      documentElement: {
        setAttribute: (k, v) => { attrs[k] = v; }
      },
      dispatchEvent: () => {}
    }
  };

  vm.runInNewContext(code, context);
  assert.equal(attrs['data-theme'], 'dark');

  const applied = context.window.BtechTheme.applyTheme('sepia');
  assert.equal(applied, 'sepia');
  assert.equal(attrs['data-theme'], 'sepia');
});
