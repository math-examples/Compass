if (typeof L !== 'function') throw new Error('i18n.js must load before script.js');
if (typeof themes === 'undefined') throw new Error('themes.js must load before script.js');

function toast(msg, type = '') {
let host = document.getElementById('toastHost');
if (!host) { host = document.createElement('div'); host.id = 'toastHost'; document.body.appendChild(host); }
const t = document.createElement('div'); t.className = 'toast ' + type; t.textContent = msg;
host.appendChild(t);
requestAnimationFrame(() => t.classList.add('show'));
setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, 2600);
haptic();
}

function haptic(type = 'light') {
try { if (navigator.vibrate) navigator.vibrate(type === 'light' ? 8 : type === 'medium' ? 15 : 25); } catch(e) {}
}

let confirmResolver = null;
function askConfirm(titleKey, msgKey, okTextKey) {
return new Promise(res => {
document.getElementById('confirmTitle').textContent = L(titleKey);
document.getElementById('confirmMsg').textContent = L(msgKey);
document.getElementById('confirmOk').textContent = L(okTextKey || 'delete');
document.getElementById('confirmCancel').textContent = L('cancel');
document.getElementById('confirmModal').style.display = 'flex';
confirmResolver = res; haptic();
});
}

let promptResolver = null;
function askPrompt(titleKey, placeholder, defaultValue = '') {
return new Promise(res => {
document.getElementById('renameTitle').textContent = L(titleKey);
const input = document.getElementById('renameInput');
input.placeholder = placeholder; input.value = defaultValue;
document.getElementById('renameOk').textContent = L('ok');
document.getElementById('renameCancel').textContent = L('cancel');
document.getElementById('renameModal').style.display = 'flex';
input.focus(); input.select();
promptResolver = res; haptic();
});
}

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

/* ===== HTML Bookmark Parser ===== */
function parseBookmarkHtml(html) {
const parser = new DOMParser();
const doc = parser.parseFromString(html, 'text/html');
const result = [];
const dlToGroup = new Map();
doc.querySelectorAll('dl').forEach(dl => {
let label = 'Imported';
let prev = dl.previousElementSibling;
if (prev) {
const h3 = prev.querySelector?.('h3') || (prev.tagName === 'H3' ? prev : null);
if (h3) label = h3.textContent.trim();
}
dlToGroup.set(dl, label);
});
doc.querySelectorAll('a[href]').forEach(a => {
const url = a.getAttribute('href');
if (!url || url.startsWith('chrome://') || url.startsWith('about:') || url.startsWith('javascript:') || url.startsWith('#') || url.startsWith('data:')) return;
let group = 'Imported';
const dl = a.closest('dl');
if (dl && dlToGroup.has(dl)) group = dlToGroup.get(dl);
result.push({ url, title: a.textContent.trim() || '', group });
});
return result;
}

/* ===== Import ===== */
function importAll(e) {
const f = e.target.files[0]; if (!f) return;
const r = new FileReader();
r.onload = () => {
try {
let importedLinks = [];
const fileName = f.name.toLowerCase();
if (fileName.endsWith('.html') || f.type === 'text/html') {
importedLinks = parseBookmarkHtml(r.result);
if (importedLinks.length === 0) { toast(L('invalid'), 'err'); return; }
} else {
const data = JSON.parse(r.result);
if (Array.isArray(data)) importedLinks = data;
else if (data && Array.isArray(data.links)) {
importedLinks = data.links;
if (data.theme) { currentTheme = data.theme; applyTheme(); }
if (data.bgImage !== undefined) { customBg = data.bgImage; const bg = document.getElementById('bgImageUrl'); if (bg) bg.value = customBg; }
if (data.searchMode) { searchMode = data.searchMode; }
} else throw new Error('Invalid');
}
enableCache();
const existingUrls = new Set(links.map(l => l.url));
const newLinks = importedLinks.filter(l => l && l.url && !existingUrls.has(l.url));
if (newLinks.length === 0) toast(L('allExists'), 'err');
else {
links = [...links, ...newLinks]; render(); saveToCache();
setTimeout(() => { window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }); }, 100);
toast(L('imported', { n: newLinks.length, d: importedLinks.length - newLinks.length }), 'ok');
}
} catch { toast(L('invalid'), 'err'); }
};
r.readAsText(f); e.target.value = '';
}

async function importFromUrl() {
const url = document.getElementById('importUrl')?.value.trim();
if (!url) return;
const BASE_URL = 'https://math-examples.github.io/CompassData/';
let finalUrl = url;
if (!url.startsWith('http://') && !url.startsWith('https://') && !url.startsWith('//')) {
  finalUrl = BASE_URL + url.replace(/^\//, '') + '.json';
}
toast(L('fetching'));
try {
const res = await fetch(finalUrl, { cache: 'no-cache' });
if (!res.ok) throw new Error(`HTTP ${res.status}`);
const data = await res.json();
let importedLinks = [];
if (Array.isArray(data)) importedLinks = data;
else if (data && Array.isArray(data.links)) importedLinks = data.links;
else throw new Error('Invalid format');
enableCache();
const existingUrls = new Set(links.map(l => l.url));
const newLinks = importedLinks.filter(l => l && l.url && !existingUrls.has(l.url));
if (newLinks.length === 0) toast(L('allExists'), 'err');
else {
links = [...links, ...newLinks]; render(); saveToCache();
setTimeout(() => { window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }); }, 100);
toast(L('importUrlOk', { n: newLinks.length }), 'ok');
}
document.getElementById('importUrl').value = '';
} catch (e) {
if (e.name === 'TypeError' || e.message.includes('Failed to fetch')) toast(L('importUrlFail'), 'err');
else toast(L('invalid'), 'err');
}
}

/* ===== Bookmark Update (pull-to-refresh only) ===== */
async function checkBookmarkUpdate() {
const indicator = document.getElementById('pullIndicator');
const indicatorText = document.getElementById('pullIndicatorText');

if (indicator) {
indicator.classList.add('show', 'checking');
indicatorText.textContent = '⟳ Checking…';
}
haptic('light');

let remoteData = null;
try {
let res = await fetch('https://math-examples.github.io/Compass/compass.json', { cache: 'no-cache' });
if (res.ok) remoteData = await res.json();
} catch {
try { let res = await fetch('./compass.json', { cache: 'no-cache' }); if (res.ok) remoteData = await res.json(); } catch {}
}

if (indicator) { indicator.classList.remove('checking'); }

if (!remoteData) {
if (indicator) indicator.classList.remove('show');
toast(L('noUpdates'), 'err');
return;
}

let remoteLinks = [];
if (Array.isArray(remoteData)) remoteLinks = remoteData;
else if (remoteData && Array.isArray(remoteData.links)) remoteLinks = remoteData.links;

const existingUrls = new Set(links.map(l => l.url));
const toAdd = remoteLinks.filter(l => l && l.url && !existingUrls.has(l.url));

if (toAdd.length > 0) {
if (indicator) indicator.classList.remove('show');
pendingSyncData = { toAdd };
showSyncPreview(toAdd);
} else {
if (indicator) {
indicatorText.textContent = '✓ Up to date';
setTimeout(() => indicator.classList.remove('show'), 800);
}
haptic('light');
}
}

/* ===== PWA Update Check (on boot only) ===== */
async function showPendingUpdateIfAny() {
if (!swReg) return;
try { await swReg.update(); } catch {}
if (swReg.waiting && navigator.serviceWorker.controller) {
updatePending = true;
document.getElementById('updateBanner')?.classList.remove('hidden');
}
}

/* ===== Sync Preview ===== */
let pendingSyncData = null;
function showSyncPreview(toAdd) {
const content = document.getElementById('syncPreviewContent');
let html = `<div style="margin-bottom:12px;"><div style="font-size:12px;font-weight:600;color:var(--primary);margin-bottom:6px;">+ ${toAdd.length} to add</div>`;
toAdd.forEach(l => { html += `<div class="sync-preview-row"><span class="sync-preview-icon">🆕</span><div><div class="sync-preview-title">${l.title || safeGetDomain(l.url)}</div><div class="sync-preview-url">${l.url}</div></div></div>`; });
html += `</div>`;
content.innerHTML = html;
openModal('syncPreviewModal');
}
function applySyncPreview() {
if (!pendingSyncData) return;
enableCache();
const { toAdd } = pendingSyncData;
const existingUrls = new Set(links.map(l => l.url));
let added = 0;
toAdd.forEach(l => { if (!existingUrls.has(l.url)) { links.push(l); existingUrls.add(l.url); added++; } });
closeModal('syncPreviewModal'); pendingSyncData = null;
if (added > 0) { render(); saveToCache(); toast(L('synced', { n: added }), 'ok'); }
else toast(L('alreadyUpToDate'));
}

/* ===== Pull-to-Refresh Gesture — CSS-first + scoped JS ===== */
let pullStartY = 0, pullDistance = 0, isPulling = false;
const PULL_THRESHOLD = 70;
const pullIndicator = document.getElementById('pullIndicator');
const pullIndicatorText = document.getElementById('pullIndicatorText');

function isAnyModalOpen() {
return document.querySelectorAll('.modal-overlay').length > 0 &&
Array.from(document.querySelectorAll('.modal-overlay')).some(m => m.style.display === 'flex');
}

function handleTouchStart(e) {
if (isAnyModalOpen()) return;
if (window.scrollY <= 0 && !isPulling) {
pullStartY = e.touches[0].clientY;
isPulling = true;
pullDistance = 0;
}
}

function handleTouchMove(e) {
if (!isPulling) return;
if (isAnyModalOpen() || window.scrollY > 0) { isPulling = false; return; }

pullDistance = e.touches[0].clientY - pullStartY;

// Only intercept downward pull at top of page — this stops iOS rubber-band
if (pullDistance > 0 && window.scrollY <= 0) {
e.preventDefault();
if (pullIndicator) {
pullIndicator.classList.add('show');
if (pullIndicatorText) pullIndicatorText.textContent = pullDistance > PULL_THRESHOLD ? L('pullRelease') : L('pullDown');
}
} else if (pullDistance <= 0) {
// User scrolled up — let native handle it
if (pullIndicator) pullIndicator.classList.remove('show');
}
}

function handleTouchEnd() {
if (!isPulling) return;
isPulling = false;
if (isAnyModalOpen()) { pullDistance = 0; return; }

if (pullDistance > PULL_THRESHOLD) {
haptic('medium');
checkBookmarkUpdate();
}

if (pullIndicator) pullIndicator.classList.remove('show');
pullDistance = 0;
}

// touchstart: passive (no preventDefault needed)
document.addEventListener('touchstart', handleTouchStart, { passive: true });
// touchmove: NOT passive — only preventDefault for downward pull at top
document.addEventListener('touchmove', handleTouchMove, { passive: false });
// touchend: passive
document.addEventListener('touchend', handleTouchEnd, { passive: true });

/* ===== Modal ===== */
function openModal(id) { const m = document.getElementById(id); if (m) m.style.display = 'flex'; }
function closeModal(id) { const m = document.getElementById(id); if (m) m.style.display = 'none'; }
window.onclick = e => { if (e.target.classList.contains('modal-overlay')) e.target.style.display = 'none'; };

/* ===== DOM Setup ===== */
document.addEventListener('DOMContentLoaded', () => {
document.getElementById('confirmOk').onclick = () => { document.getElementById('confirmModal').style.display = 'none'; if (confirmResolver) { confirmResolver(true); confirmResolver = null; } haptic(); };
document.getElementById('confirmCancel').onclick = () => { document.getElementById('confirmModal').style.display = 'none'; if (confirmResolver) { confirmResolver(false); confirmResolver = null; } haptic(); };
document.getElementById('renameOk').onclick = () => { document.getElementById('renameModal').style.display = 'none'; if (promptResolver) { promptResolver(document.getElementById('renameInput').value.trim()); promptResolver = null; } haptic(); };
document.getElementById('renameCancel').onclick = () => { document.getElementById('renameModal').style.display = 'none'; if (promptResolver) { promptResolver(null); promptResolver = null; } haptic(); };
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