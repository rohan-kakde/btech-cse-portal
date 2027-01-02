/* Reading theme switcher for issue #118.
   Resolves and applies the data-theme attribute before first paint so the
   portal never flashes the default cream background. Pure logic is exported
   for node:test; the DOM auto-init only runs in a browser. */
(function () {
  'use strict';

  var STORAGE_KEY = 'btech_cse_theme_v1';
  var THEMES = ['cream', 'sepia', 'dark'];

  function isValidTheme(theme) {
    return THEMES.indexOf(theme) !== -1;
  }

  /* A saved preference always wins; otherwise follow the OS on first visit. */
  function resolveTheme(saved, prefersDark) {
    if (isValidTheme(saved)) return saved;
    return prefersDark ? 'dark' : 'cream';
  }

  function nextTheme(current) {
    var index = THEMES.indexOf(current);
    if (index === -1) return THEMES[0];
    return THEMES[(index + 1) % THEMES.length];
  }

  function getSafeStorage() {
    try {
      return typeof window !== 'undefined' ? window.localStorage : null;
    } catch (err) {
      return null;
    }
  }

  function readSavedTheme(storage) {
    try {
      return storage ? storage.getItem(STORAGE_KEY) : null;
    } catch (err) {
      return null;
    }
  }

  function systemPrefersDark() {
    try {
      return typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch (err) {
      return false;
    }
  }

  /* Applies the theme to <html data-theme>, persists it, and notifies the
     rest of the app (canvas sims and the concept graph listen for this). */
  function applyTheme(theme, storage, root, doc) {
    var target = root || (typeof document !== 'undefined' ? document.documentElement : null);
    var store = storage || getSafeStorage();
    var docRef = doc || (typeof document !== 'undefined' ? document : null);
    var resolved = isValidTheme(theme) ? theme : 'cream';
    if (target && target.setAttribute) target.setAttribute('data-theme', resolved);
    try {
      if (store && store.setItem) store.setItem(STORAGE_KEY, resolved);
    } catch (err) { /* storage may be unavailable */ }
    if (docRef && typeof docRef.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
      docRef.dispatchEvent(new CustomEvent('themechange', { detail: { theme: resolved } }));
    }
    return resolved;
  }

  var api = {
    STORAGE_KEY: STORAGE_KEY,
    THEMES: THEMES,
    isValidTheme: isValidTheme,
    resolveTheme: resolveTheme,
    nextTheme: nextTheme,
    readSavedTheme: readSavedTheme,
    systemPrefersDark: systemPrefersDark,
    applyTheme: applyTheme
  };

  /* Exposed on window in the browser and on globalThis under node:test so
     the pure helpers stay testable without a DOM. */
  var globalScope = typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null);
  if (globalScope) globalScope.BtechTheme = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;

  /* Runs synchronously in <head> so the saved/OS theme is set before the
     first paint. */
  if (typeof document !== 'undefined' && document.documentElement) {
    var initial = resolveTheme(readSavedTheme(getSafeStorage()), systemPrefersDark());
    document.documentElement.setAttribute('data-theme', initial);
  }
})();
