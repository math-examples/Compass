/* ===== js/script.js ===== */
// Cache/state → cache.js
// Boot/DOM setup → boot.js
// Everything below stays here.

if (typeof L !== 'function') throw new Error('i18n.js must load before script.js');
if (typeof themes === 'undefined') throw new Error('themes.js must load before script.js');

/* ===== Service Worker ===== */
let swReg = null, updatePending = false;
if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      swReg = await navigator.serviceWorker.register('./service-worker.js', { scope: './', updateViaCache: 'none' });
      swReg.addEventListener('updatefound', () => {
        const nw = swReg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', () => {
          if (nw.state === 'installed' && navigator.serviceWorker.controller && !updatePending) {
            updatePending = true;
            document.getElementById('updateBanner')?.classList.remove('hidden');
          }
        });
      });
    } catch (e) {}
  });
}

/* ===== Theme ===== */
function applyTheme() {
  document.querySelectorAll('.theme-swatch[data-theme]').forEach(s => s.classList.remove('active'));
  const active = document.querySelector(`.theme-swatch[data-theme="${currentTheme}"]`);
  if (active) active.classList.add('active');
  const themeObj = themes[currentTheme] || themes.silver;
  if (customBg) {
    document.body.style.background = `url(${customBg}) center/cover`;
    document.body.classList.add('bg-image');
  } else {
    document.body.classList.remove('bg-image');
    document.body.style.background = themeObj.bg;
  }
  document.documentElement.style.setProperty('--theme-tint', themeObj.tint);
}

/* ===== i18n ===== */
function applyI18n() {
  document.querySelectorAll('[data-i18n]').forEach(el => { const k = el.dataset.i18n; if (I18N[LANG] && I18N[LANG][k]) el.textContent = I18N[LANG][k]; });
  const si = document.getElementById('searchInput'); if (si) si.placeholder = L('searchPh');
  const lu = document.getElementById('linkUrl'); if (lu) lu.placeholder = L('urlPh');
  const lt = document.getElementById('linkTitle'); if (lt) lt.placeholder = L('namePh');
  const lg = document.getElementById('linkGroup'); if (lg) lg.placeholder = L('groupPh');
  const bg = document.getElementById('bgImageUrl'); if (bg) bg.placeholder = L('customBg');
  updatePrivacyNote();
  const pt = document.getElementById('pageTitle');
  if (pt) pt.textContent = L('appName');
  document.querySelectorAll('input[name="lang"]').forEach(r => { if (r.value === LANG) r.checked = true; });
}

/* ===== Search ===== */
function doSearch(e) {
  e.preventDefault();
  const q = document.getElementById('searchInput')?.value.trim();
  if (!q) return;
  const urlPattern = /^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (urlPattern.test(q.replace(/^https?:\/\//, '').replace(/\/.*$/, ''))) {
    window.open(q.startsWith('http') ? q : 'https://' + q, '_blank');
  } else {
    const engines = { google: 'https://google.com/search?q=', bing: 'https://cn.bing.com/search?q=', baidu: 'https://www.baidu.com/s?wd=' };
    const base = engines[searchMode] || 'https://cn.bing.com/search?q=';
    window.open(base + encodeURIComponent(q), '_blank');
  }
  const si = document.getElementById('searchInput'); if (si) si.value = '';
}

/* ===== Render ===== */
const colors = ['#ff3b30','#ff9500','#4cd964','#5ac8fa','#007aff','#5856d6','#ff2d55','#a2845e'];
function safeGetDomain(u) { try { return new URL(u).hostname.replace('www.',''); } catch { return u || '?'; } }
function render() {
  const app = document.getElementById('app'); if (!app) return;
  try {
    app.innerHTML = '';
    if (!links.length) { app.innerHTML = `<div class="empty-state"><div class="pulse">+</div>${L('empty')}</div>`; return; }
    const groupOrder = []; const groups = {};
    links.forEach((l, i) => {
      if (!groups[l.group]) groups[l.group] = [];
      groups[l.group].push({ ...l, _idx: i });
      const idx = groupOrder.indexOf(l.group);
      if (idx !== -1) groupOrder.splice(idx, 1);
      groupOrder.push(l.group);
    });
    groupOrder.forEach(g => {
      const grp = document.createElement('div'); grp.className = 'group';
      const header = document.createElement('div'); header.className = 'group-header';
      const h2 = document.createElement('h2'); h2.textContent = g;
      const btnRow = document.createElement('div'); btnRow.style.display = 'flex'; btnRow.style.gap = '4px';
      const renameBtn = document.createElement('button');
      renameBtn.setAttribute('aria-label', `Rename group ${g}`);
      renameBtn.innerHTML = '&#9998;';
      renameBtn.addEventListener('click', () => renameGroup(g));
      renameBtn.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); renameGroup(g); } });
      const delBtn = document.createElement('button');
      delBtn.setAttribute('aria-label', `Delete group ${g}`);
      delBtn.innerHTML = '&#128465;';
      delBtn.addEventListener('click', () => deleteGroup(g));
      delBtn.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); deleteGroup(g); } });
      btnRow.appendChild(renameBtn); btnRow.appendChild(delBtn);
      header.appendChild(h2); header.appendChild(btnRow); grp.appendChild(header);
      const grid = document.createElement('div'); grid.className = 'grid';
      groups[g].forEach(l => {
        const dom = safeGetDomain(l.url).charAt(0);
        const safeUrl = (() => { try { const u = new URL(l.url); return ['http:', 'https:'].includes(u.protocol) ? l.url : '#'; } catch { return '#'; } })();
        const a = document.createElement('a'); a.className = 'link-card'; a.href = safeUrl; a.target = '_blank';
        if (safeUrl === '#') a.addEventListener('click', e => e.preventDefault());
        a.innerHTML = `<div class="icon-wrapper" data-url="${l.url}" data-fallback="${dom}"></div><span class="link-title">${l.title || safeGetDomain(l.url)}</span>`;
        a.addEventListener('touchstart', () => haptic('light'), { passive: true });
        const delBtn = document.createElement('button');
        delBtn.className = 'delete-btn'; delBtn.innerHTML = '&times;';
        delBtn.setAttribute('aria-label', `Delete ${l.title || safeGetDomain(l.url)}`);
        delBtn.addEventListener('click', (e) => del(e, l.url));
        delBtn.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); del(e, l.url); } });
        a.appendChild(delBtn);
        grid.appendChild(a);
        const wrapper = a.querySelector('.icon-wrapper');
        renderIcon(wrapper, l.url, dom);
      });
      const add = document.createElement('div'); add.className = 'link-card add-card'; add.onclick = () => { document.getElementById('linkGroup').value = g; openModal('addModal'); };
      add.innerHTML = `<div class="add-icon">+</div><span class="link-title">${L('addLink')}</span>`;
      grid.appendChild(add); grp.appendChild(grid); app.appendChild(grp);
    });
  } catch(e) { app.innerHTML = `<div class="empty-state">Render error. <a href="?" onclick="location.reload()">Reload</a></div>`; }
}

/* ===== Actions ===== */
async function del(e, url) {
  e.preventDefault(); e.stopPropagation();
  const confirmed = await askConfirm('delTitle', 'delMsg', 'delete');
  if (confirmed) { links = links.filter(l => l.url !== url); render(); saveToCache(); toast(L('delOk'), 'ok'); }
}
async function renameGroup(old) {
  const n = await askPrompt(L('renameGroup'), L('renamePh'), old);
  if (n && n !== old) { links.forEach(l => { if (l.group === old) l.group = n; }); render(); saveToCache(); toast(L('renameOk'), 'ok'); }
}
async function deleteGroup(g) {
  const confirmed = await askConfirm('delGroupTitle', 'delGroupMsg', 'delete');
  if (confirmed) { links = links.filter(l => l.group !== g); render(); saveToCache(); toast(L('delOk'), 'ok'); }
}
function addLink() {
  const url = document.getElementById('linkUrl')?.value.trim();
  const title = document.getElementById('linkTitle')?.value.trim();
  const group = document.getElementById('linkGroup')?.value.trim() || 'General';
  if (!url) return;
  if (!cacheEnabled) {
    askConfirm('cacheConfirm', 'cacheConfirmMsg', 'ok').then(confirmed => { if (!confirmed) return; doAddLink(url, title, group); });
  } else { doAddLink(url, title, group); }
}
function doAddLink(url, title, group) {
  enableCache();
  links.push({ url: url.startsWith('http') ? url : 'https://' + url, title, group });
  render(); saveToCache();
  ['linkUrl','linkTitle','linkGroup'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
  closeModal('addModal');
  setTimeout(() => { window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }); }, 100);
  toast(L('saveOk'), 'ok');
}
function exportAll() {
  if (!links.length) { askConfirm('noLinksExport', 'noLinksExportMsg', 'exportOk').then(yes => { if (yes) doExport(); }); return; }
  doExport();
}
function doExport() {
  const data = { links, theme: currentTheme, bgImage: customBg, searchMode, version: 1 };
  const b = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'compass.json'; a.click();
  toast(L('exportOk'), 'ok');
}

/* ===== Modal ===== */
window.onclick = e => { if (e.target.classList.contains('modal-overlay')) e.target.style.display = 'none'; };

/* ===== Desktop Refresh Button ===== */
(function() {
  if ('ontouchstart' in window || navigator.maxTouchPoints > 0) return;
  function addRefreshBtn() {
    if (document.getElementById('desktopRefreshBtn')) return;
    const btn = document.createElement('button');
    btn.id = 'desktopRefreshBtn';
    btn.innerHTML = '↻';
    btn.title = L('desktopRefresh') || 'Refresh';
    btn.style.cssText = 'position:fixed;bottom:16px;right:16px;width:40px;height:40px;border-radius:50%;border:none;background:var(--primary,#007aff);color:#fff;font-size:20px;cursor:pointer;z-index:999;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,0.3);opacity:0.7;transition:opacity 0.2s;';
    btn.addEventListener('mouseenter', () => btn.style.opacity = '1');
    btn.addEventListener('mouseleave', () => btn.style.opacity = '0.7');
    btn.addEventListener('click', () => {
      caches.keys().then(keys => Promise.all(keys.map(k => caches.delete(k))))
        .then(() => window.location.reload(true));
    });
    document.body.appendChild(btn);
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', addRefreshBtn); } else { addRefreshBtn(); }
  setTimeout(() => { if (typeof toast === 'function') toast(L('desktopRefreshHint') || 'Tip: Use the ↻ button to refresh data', 'ok'); }, 3000);
})();