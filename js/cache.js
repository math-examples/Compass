/* ===== Cache & State ===== */
// Dependencies: i18n.js (L), themes.js (themes), ui.js (toast, haptic, applyTheme alias? no — applyTheme stays in script.js)
// Must load after: i18n.js, themes.js, ui.js
// Must load before: render.js / script.js (anything calling saveToCache / loadFromCache)

const FORCE_NO_CACHE = new URLSearchParams(window.location.search).has('nocache');
let cacheEnabled = false;
try { cacheEnabled = localStorage.getItem('compassCacheEnabled') === 'true'; } catch {}
let links = [];
let searchMode = 'auto';
let currentTheme = window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'mono' : 'silver';
let customBg = '';

function enableCache() {
  if (cacheEnabled) return;
  cacheEnabled = true;
  localStorage.setItem('compassCacheEnabled', 'true');
  saveToCache();
  // Sync toggle UI
  const ct = document.getElementById('cacheToggle');
  if (ct && !ct.checked) ct.checked = true;
}

function saveToCache() {
  if (!cacheEnabled || FORCE_NO_CACHE) return;
  const data = { links, theme: currentTheme, bgImage: customBg, searchMode, version: 1 };
  localStorage.setItem('webDirectoryData', JSON.stringify(data));
  localStorage.setItem('compassTheme', currentTheme);
  localStorage.setItem('compassBg', customBg);
  localStorage.setItem('compassSearchMode', searchMode);
  localStorage.setItem('compassLang', LANG);
}

function loadFromCache() {
  if (!cacheEnabled || FORCE_NO_CACHE) return false;
  try {
    const raw = localStorage.getItem('webDirectoryData');
    if (!raw) return false;
    const data = JSON.parse(raw);
    if (data.links && Array.isArray(data.links)) {
      links = data.links;
      if (data.theme) currentTheme = data.theme;
      if (data.bgImage !== undefined) customBg = data.bgImage;
      if (data.searchMode) searchMode = data.searchMode;
      return true;
    }
    return false;
  } catch { return false; }
}

function clearCache() {
  askConfirm('clearConfirm', 'clearMsg', 'delete').then(confirmed => {
    if (confirmed) {
      localStorage.clear();
      cacheEnabled = false; links = [];
      currentTheme = window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'mono' : 'silver';
      customBg = '';
      applyTheme();
      const ct = document.getElementById('cacheToggle');
      if (ct) ct.checked = false;
      updatePrivacyNote(); render(); toast(L('cleared'), 'ok');
    }
  });
}

function toggleCache() {
  const ct = document.getElementById('cacheToggle');
  if (!ct) return;
  cacheEnabled = ct.checked;
  localStorage.setItem('compassCacheEnabled', cacheEnabled ? 'true' : 'false');
  if (cacheEnabled) { saveToCache(); } else { localStorage.removeItem('webDirectoryData'); }
  updatePrivacyNote();
}

function updatePrivacyNote() {
  const note = document.getElementById('privacyNote');
  if (!note) return;
  note.innerHTML = (cacheEnabled && !FORCE_NO_CACHE) ? L('privacyLocal') : L('privacyZero');
}