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

/* ===== State ===== */
const FORCE_NO_CACHE = new URLSearchParams(window.location.search).has('nocache');
let cacheEnabled = false;
try { cacheEnabled = localStorage.getItem('compassCacheEnabled') === 'true'; } catch {}
let links = [];
let searchMode = 'auto';
let currentTheme = window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'mono' : 'silver';
let customBg = '';

/* ===== Cache ===== */
function enableCache() {
if (cacheEnabled) return;
cacheEnabled = true;
localStorage.setItem('compassCacheEnabled', 'true');
saveToCache();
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
localStorage.removeItem('webDirectoryData');
localStorage.removeItem('compassKnownRemoteUrls');
localStorage.removeItem('compassRemoteVersion');
localStorage.setItem('compassCacheEnabled', 'false');
cacheEnabled = false; links = [];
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

/* ===== Theme ===== */
function applyTheme() {
document.querySelectorAll('.theme-swatch').forEach(s => s.classList.remove('active'));
const active = document.querySelector(`[data-theme="${currentTheme}"]`);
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
function setCustomBg() {
const u = document.getElementById('bgImageUrl').value.trim();
if (u) { enableCache(); customBg = u; applyTheme(); saveToCache(); toast(L('bgOk'), 'ok'); }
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
if (q.includes('.') && !q.includes(' ')) {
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
function fallback(img, l) {
img.style.display = 'none';
const d = document.createElement('div'); d.className = 'fallback-icon';
d.style.background = colors[Math.abs((l||'?').charCodeAt(0)) % colors.length];
d.textContent = (l||'?').toUpperCase().slice(0,1);
img.parentElement.appendChild(d);
}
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
grp.innerHTML = `<div class="group-header"><h2>${g}</h2><div><button onclick="renameGroup('${g.replace(/'/g, "\\'")}')">&#9998;</button><button onclick="deleteGroup('${g.replace(/'/g, "\\'")}')">&#128465;</button></div></div>`;
const grid = document.createElement('div'); grid.className = 'grid';
groups[g].forEach(l => {
const dom = safeGetDomain(l.url).charAt(0);
const a = document.createElement('a'); a.className = 'link-card'; a.href = l.url; a.target = '_blank';
a.innerHTML = `<button class="delete-btn" onclick="del(event,'${l.url.replace(/'/g, "\\'")}')">&times;</button><div class="icon-wrapper"><img src="https://www.google.com/s2/favicons?domain=${safeGetDomain(l.url)}&sz=128" onerror="fallback(this,'${dom}')"></div><span class="link-title">${l.title || safeGetDomain(l.url)}</span>`;
a.addEventListener('touchstart', () => haptic('light'), { passive: true });
grid.appendChild(a);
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
enableCache();
links.push({ url: url.startsWith('http') ? url : 'https://' + url, title, group });
render(); saveToCache();
['linkUrl','linkTitle','linkGroup'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
closeModal('addModal');
setTimeout(() => { window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }); }, 100);
toast(L('saveOk'), 'ok');
}
function exportAll() {
if (!links.length) {
askConfirm('noLinksExport', 'noLinksExportMsg', 'exportOk').then(yes => { if (yes) doExport(); });
return;
}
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

/* ===== DOM Setup ===== */
document.addEventListener('DOMContentLoaded', () => {
document.getElementById('confirmOk').onclick = () => { document.getElementById('confirmModal').style.display = 'none'; if (window.confirmResolver) { window.confirmResolver(true); window.confirmResolver = null; } haptic(); };
document.getElementById('confirmCancel').onclick = () => { document.getElementById('confirmModal').style.display = 'none'; if (window.confirmResolver) { window.confirmResolver(false); window.confirmResolver = null; } haptic(); };
document.getElementById('renameOk').onclick = () => { document.getElementById('renameModal').style.display = 'none'; if (window.promptResolver) { window.promptResolver(document.getElementById('renameInput').value.trim()); window.promptResolver = null; } haptic(); };
document.getElementById('renameCancel').onclick = () => { document.getElementById('renameModal').style.display = 'none'; if (window.promptResolver) { window.promptResolver(null); window.promptResolver = null; } haptic(); };
document.getElementById('renameInput').addEventListener('keydown', e => { if (e.key === 'Enter') document.getElementById('renameOk').click(); if (e.key === 'Escape') document.getElementById('renameCancel').click(); });
document.querySelectorAll('.theme-swatch').forEach(swatch => { swatch.addEventListener('click', () => { enableCache(); currentTheme = swatch.dataset.theme; customBg = ''; const bgInput = document.getElementById('bgImageUrl'); if (bgInput) bgInput.value = ''; applyTheme(); saveToCache(); toast(L('themeOk'), 'ok'); haptic(); }); });
document.querySelectorAll('input[name="lang"]').forEach(r => { r.addEventListener('change', () => { if (r.checked) { LANG = r.value; localStorage.setItem('compassLang', LANG); applyI18n(); saveToCache(); toast(L('themeOk'), 'ok'); haptic(); } }); });
document.querySelectorAll('input[name="sm"]').forEach(r => { r.addEventListener('change', function () { if (this.checked) { searchMode = this.value; saveToCache(); toast(L('searchModeSet'), 'ok'); haptic(); } }); });
const ct = document.getElementById('cacheToggle'); if (ct) ct.addEventListener('change', toggleCache);
document.getElementById('updateBtn')?.addEventListener('click', () => { if (swReg && swReg.waiting) swReg.waiting.postMessage({ type: 'SKIP_WAITING' }); window.location.reload(); });
});

/* ===== Boot ===== */
window.addEventListener('load', () => {
if (cacheEnabled) { loadFromCache(); }
const ct = document.getElementById('cacheToggle');
if (ct) ct.checked = cacheEnabled;
updatePrivacyNote(); applyTheme(); applyI18n(); render();
document.querySelectorAll('input[name="sm"]').forEach(radio => { if (radio.value === searchMode) radio.checked = true; });
showPendingUpdateIfAny();
});