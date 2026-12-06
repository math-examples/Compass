/* ===== Boot & DOM Setup ===== */
// Dependencies: everything else
// Must load last

document.addEventListener('DOMContentLoaded', () => {
  // Confirm / Prompt modal wiring
  document.getElementById('confirmOk').onclick = () => {
    document.getElementById('confirmModal').style.display = 'none';
    if (window.confirmResolver) { window.confirmResolver(true); window.confirmResolver = null; }
    haptic();
  };
  document.getElementById('confirmCancel').onclick = () => {
    document.getElementById('confirmModal').style.display = 'none';
    if (window.confirmResolver) { window.confirmResolver(false); window.confirmResolver = null; }
    haptic();
  };
  document.getElementById('renameOk').onclick = () => {
    document.getElementById('renameModal').style.display = 'none';
    if (window.promptResolver) { window.promptResolver(document.getElementById('renameInput').value.trim()); window.promptResolver = null; }
    haptic();
  };
  document.getElementById('renameCancel').onclick = () => {
    document.getElementById('renameModal').style.display = 'none';
    if (window.promptResolver) { window.promptResolver(null); window.promptResolver = null; }
    haptic();
  };
  document.getElementById('renameInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') document.getElementById('renameOk').click();
    if (e.key === 'Escape') document.getElementById('renameCancel').click();
  });

  // Theme grid — handled by bg-picker.js
  if (typeof initUnifiedThemeGrid === 'function') initUnifiedThemeGrid();

  // Language radio
  document.querySelectorAll('input[name="lang"]').forEach(r => {
    r.addEventListener('change', () => {
      if (r.checked) { LANG = r.value; localStorage.setItem('compassLang', LANG); applyI18n(); saveToCache(); toast(L('themeOk'), 'ok'); haptic(); }
    });
  });

  // Search mode radio
  document.querySelectorAll('input[name="sm"]').forEach(r => {
    r.addEventListener('change', function () {
      if (this.checked) { searchMode = this.value; saveToCache(); toast(L('searchModeSet'), 'ok'); haptic(); }
    });
  });

  // Cache toggle
  const ct = document.getElementById('cacheToggle');
  if (ct) ct.addEventListener('change', toggleCache);

  // Update button
  document.getElementById('updateBtn')?.addEventListener('click', () => {
    if (swReg && swReg.waiting) swReg.waiting.postMessage({ type: 'SKIP_WAITING' });
    window.location.reload();
  });
});

// Window load — main boot
window.addEventListener('load', () => {
  if (cacheEnabled) { loadFromCache(); }
  const ct = document.getElementById('cacheToggle');
  if (ct) ct.checked = cacheEnabled;
  updatePrivacyNote(); applyTheme(); applyI18n(); render();
  if (typeof updateThemeGridActive === 'function') updateThemeGridActive();
  document.querySelectorAll('input[name="sm"]').forEach(radio => { if (radio.value === searchMode) radio.checked = true; });
  showPendingUpdateIfAny();
});