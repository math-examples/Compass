/* ===== script.js ===== */

// ─── i18n ───────────────────────────────────────────────────────────────
const I18N = {
  en: {
    navSettings: 'Settings',
    navExport: 'Export',
    navImport: 'Import',
    privacyZero: '🔒 Zero storage. Zero cache. Zero tracking.<br>Data lives only in this session — export to save.',
    privacyLocal: '💾 Data saved locally in your browser.<br>Disable cache in Settings for zero storage.',
    searchPh: 'Search or enter URL...',
    addLink: 'Add Link',
    urlPh: 'https://example.com',
    namePh: 'Name (optional)',
    groupPh: 'Group (e.g. Work)',
    cancel: 'Cancel',
    add: 'Add',
    settings: 'Settings',
    customBg: 'Or paste custom image URL...',
    engine: 'Search engine',
    auto: 'Auto',
    google: 'Google',
    bing: 'Bing',
    baidu: 'Baidu',
    cacheLabel: 'Enable local cache (save data in browser)',
    clearCache: 'Clear Cache',
    done: 'Done',
    empty: 'No links yet.<br>Tap <b>Import</b> to load your saved links,<br>or use the + button in a group to add new ones.<br><br><small>⚠️ Nothing is saved automatically.<br>Export to keep your changes.</small>',
    delTitle: 'Delete this link?',
    delMsg: 'This cannot be undone.',
    delGroupTitle: 'Delete group?',
    delGroupMsg: 'All links in this group will be removed.',
    rename: 'Rename:',
    imported: 'Imported {n}. Skipped {d} duplicates.',
    allExist: 'All links already exist.',
    invalid: 'Invalid file',
    clearConfirm: 'Clear all locally cached data?',
    clearMsg: 'This will remove all saved links and settings from this browser.',
    cleared: 'Cache cleared. Refresh to start fresh.',
    updateTitle: '🆕 A new version is available',
    updateBtn: 'Update',
    saveOk: 'Saved',
    delOk: 'Deleted',
    importOk: 'Imported',
    themeOk: 'Theme changed',
    bgOk: 'Background updated',
    searchModeSet: 'Search engine set',
    noLinksExport: 'No links to export. Export empty file anyway?',
    exportEmpty: 'Export empty file?',
  },
  zh: {
    navSettings: '设置',
    navExport: '导出',
    navImport: '导入',
    privacyZero: '🔒 零存储、零缓存、零追踪。<br>数据仅存在于本次会话——导出即保存。',
    privacyLocal: '💾 数据已保存在浏览器本地。<br>在设置中关闭缓存即可恢复零存储。',
    searchPh: '搜索或输入网址…',
    addLink: '添加链接',
    urlPh: 'https://example.com',
    namePh: '名称（可选）',
    groupPh: '分组（如 工作）',
    cancel: '取消',
    add: '添加',
    settings: '设置',
    customBg: '或粘贴自定义背景图 URL…',
    engine: '搜索引擎',
    auto: '自动',
    google: '谷歌',
    bing: '必应',
    baidu: '百度',
    cacheLabel: '启用本地缓存（将数据存到浏览器）',
    clearCache: '清除缓存',
    done: '完成',
    empty: '还没有链接。<br>点「导入」加载已保存的链接，<br>或点分组里的 + 新建。<br><br><small>⚠️ 不会自动保存。<br>导出才能保留更改。</small>',
    delTitle: '删除这个链接？',
    delMsg: '此操作无法撤销。',
    delGroupTitle: '删除分组？',
    delGroupMsg: '该分组下的所有链接都会被移除。',
    rename: '重命名：',
    imported: '已导入 {n} 条，跳过 {d} 条重复。',
    allExist: '链接已全部存在。',
    invalid: '文件无效',
    clearConfirm: '清除所有本地缓存数据？',
    clearMsg: '这将从浏览器中删除所有已保存的链接和设置。',
    cleared: '缓存已清除，刷新后重新开始。',
    updateTitle: '🆕 有新版本可用',
    updateBtn: '更新',
    saveOk: '已保存',
    delOk: '已删除',
    importOk: '已导入',
    themeOk: '主题已切换',
    bgOk: '背景已更新',
    searchModeSet: '搜索引擎已设置',
    noLinksExport: '没有链接可导出。仍要导出空文件吗？',
    exportEmpty: '导出空文件？',
  }
};

let LANG = localStorage.getItem('compassLang') || (navigator.language?.toLowerCase().startsWith('zh') ? 'zh' : 'en');

function L(key, vars) {
  let s = (I18N[LANG] && I18N[LANG][key]) || key;
  if (vars) { for (const p in vars) s = s.replace('{' + p + '}', vars[p]); }
  return s;
}

function applyI18n() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const k = el.dataset.i18n;
    if (I18N[LANG] && I18N[LANG][k]) el.textContent = I18N[LANG][k];
  });
  // Update dynamic placeholders
  const si = document.getElementById('searchInput');
  if (si) si.placeholder = L('searchPh');
  const lu = document.getElementById('linkUrl');
  if (lu) lu.placeholder = L('urlPh');
  const lt = document.getElementById('linkTitle');
  if (lt) lt.placeholder = L('namePh');
  const lg = document.getElementById('linkGroup');
  if (lg) lg.placeholder = L('groupPh');
  const bg = document.getElementById('bgImageUrl');
  if (bg) bg.placeholder = L('customBg');
  const ct = document.querySelector('label[for="cacheToggle"]');
  if (ct) ct.textContent = L('cacheLabel');
  updatePrivacyNote();
  // Re-render to update empty state text
  render();
  // Sync lang radio
  document.querySelectorAll('input[name="lang"]').forEach(r => { if (r.value === LANG) r.checked = true; });
}

// ─── Toast (non-blocking) ────────────────────────────────────────────────
function toast(msg, type = '') {
  let host = document.getElementById('toastHost');
  if (!host) {
    host = document.createElement('div');
    host.id = 'toastHost';
    document.body.appendChild(host);
  }
  const t = document.createElement('div');
  t.className = 'toast ' + type;
  t.textContent = msg;
  host.appendChild(t);
  requestAnimationFrame(() => t.classList.add('show'));
  setTimeout(() => {
    t.classList.remove('show');
    setTimeout(() => t.remove(), 300);
  }, 2600);
  haptic();
}

// ─── Styled Confirm (replaces window.confirm) ────────────────────────────
let confirmResolver = null;
function askConfirm(titleKey, msgKey) {
  return new Promise(res => {
    document.getElementById('confirmTitle').textContent = L(titleKey);
    document.getElementById('confirmMsg').textContent = L(msgKey);
    document.getElementById('confirmOk').textContent = L('delOk');
    document.getElementById('confirmCancel').textContent = L('cancel');
    document.getElementById('confirmModal').style.display = 'flex';
    confirmResolver = res;
    haptic();
  });
}
document.addEventListener('DOMContentLoaded', () => {
  const ok = document.getElementById('confirmOk');
  const cn = document.getElementById('confirmCancel');
  if (ok) ok.onclick = () => { document.getElementById('confirmModal').style.display = 'none'; if (confirmResolver) { confirmResolver(true); confirmResolver = null; } haptic(); };
  if (cn) cn.onclick = () => { document.getElementById('confirmModal').style.display = 'none'; if (confirmResolver) { confirmResolver(false); confirmResolver = null; } };
});

// ─── Haptic ──────────────────────────────────────────────────────────────
function haptic() {
  if (navigator.vibrate) navigator.vibrate(8);
}

// ─── Service Worker Registration + Auto-Update ───────────────────────────
let swReg = null;
if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      swReg = await navigator.serviceWorker.register('./service-worker.js', { scope: './' });
      swReg.addEventListener('updatefound', () => {
        const nw = swReg.installing;
        nw.addEventListener('statechange', () => {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) {
            document.getElementById('updateBanner')?.classList.remove('hidden');
          }
        });
      });
      // Check for updates every 60s
      setInterval(() => swReg.update(), 60000);
    } catch (e) {
      console.warn('SW registration failed:', e);
    }
  });
}
// Update banner button
document.addEventListener('DOMContentLoaded', () => {
  const ub = document.getElementById('updateBtn');
  if (ub) ub.addEventListener('click', () => {
    if (swReg && swReg.waiting) swReg.waiting.postMessage({ type: 'SKIP_WAITING' });
    else if (swReg) swReg.update();
    window.location.reload();
  });
});
navigator.serviceWorker?.addEventListener('controllerchange', () => window.location.reload());

// ─── App State ───────────────────────────────────────────────────────────
const FORCE_NO_CACHE = new URLSearchParams(window.location.search).has('nocache');
let cacheEnabled = !FORCE_NO_CACHE && localStorage.getItem('compassCacheEnabled') !== 'false';
let links = [];
let searchMode = localStorage.getItem('compassSearchMode') || 'auto';
let currentTheme = localStorage.getItem('compassTheme') || 'silver';
let customBg = localStorage.getItem('compassBg') || '';

// ─── Themes ──────────────────────────────────────────────────────────────
const themes = {
  silver: { bg: 'radial-gradient(at 0% 0%, #f5f7fa 0px, transparent 60%), radial-gradient(at 100% 100%, #e0e0e6 0px, transparent 60%) #f5f5f7', tint: '245, 245, 247' },
  indigo: { bg: 'radial-gradient(at 20% 30%, #5E5CE6 0px, transparent 60%), radial-gradient(at 80% 80%, #0A84FF 0px, transparent 60%) #1a1a2e', tint: '94, 92, 230' },
  sky:   { bg: 'radial-gradient(at 10% 20%, #5AC8FA 0px, transparent 60%), radial-gradient(at 90% 80%, #007AFF 0px, transparent 60%) #e0f7ff', tint: '0, 122, 255' },
  mono:  { bg: 'radial-gradient(at 0% 0%, #2c2c2e 0px, transparent 60%), radial-gradient(at 100% 100%, #000 0px, transparent 60%) #000', tint: '44, 44, 46' },
  sunset:{ bg: 'radial-gradient(at 0% 100%, #FF9500 0px, transparent 60%), radial-gradient(at 100% 0%, #FF3B30 0px, transparent 60%) #fff5f0', tint: '255, 149, 0' },
  forest:{ bg: 'radial-gradient(at 30% 70%, #34C759 0px, transparent 60%), radial-gradient(at 70% 30%, #30D158 0px, transparent 60%) #e8f5e9', tint: '52, 199, 89' },
  pro:   { bg: 'radial-gradient(at 15% 15%, #8e8e93 0px, transparent 50%), radial-gradient(at 85% 85%, #3a3a3c 0px, transparent 50%), linear-gradient(135deg, #2c2c2e 0%, #1c1c1e 50%, #000 100%)', tint: '142, 142, 147' }
};

// ─── Cache Functions ─────────────────────────────────────────────────────
function saveToCache() {
  if (!cacheEnabled || FORCE_NO_CACHE) return;
  const data = { links, theme: currentTheme, bgImage: customBg, searchMode, version: 1 };
  localStorage.setItem('webDirectoryData', JSON.stringify(data));
  localStorage.setItem('compassCacheEnabled', 'true');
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
    if (data.links) links = data.links;
    if (data.theme) currentTheme = data.theme;
    if (data.bgImage !== undefined) customBg = data.bgImage;
    if (data.searchMode) searchMode = data.searchMode;
    return true;
  } catch { return false; }
}

function clearCache() {
  askConfirm('clearConfirm', 'clearMsg').then(confirmed => {
    if (confirmed) {
      localStorage.removeItem('webDirectoryData');
      localStorage.setItem('compassCacheEnabled', 'false');
      cacheEnabled = false;
      const ct = document.getElementById('cacheToggle');
      if (ct) ct.checked = false;
      updatePrivacyNote();
      toast(L('cleared'), 'ok');
    }
  });
}

function toggleCache() {
  const ct = document.getElementById('cacheToggle');
  if (ct) {
    cacheEnabled = ct.checked;
    localStorage.setItem('compassCacheEnabled', cacheEnabled ? 'true' : 'false');
    if (cacheEnabled) saveToCache();
    else localStorage.removeItem('webDirectoryData');
    updatePrivacyNote();
  }
}

function updatePrivacyNote() {
  const note = document.getElementById('privacyNote');
  if (!note) return;
  if (cacheEnabled && !FORCE_NO_CACHE) {
    note.innerHTML = L('privacyLocal');
  } else {
    note.innerHTML = L('privacyZero');
  }
}

// ─── Theme ───────────────────────────────────────────────────────────────
function applyTheme() {
  document.querySelectorAll('.theme-swatch').forEach(s => s.classList.remove('active'));
  const active = document.querySelector(`[data-theme="${currentTheme}"]`);
  if (active) active.classList.add('active');
  const themeObj = themes[currentTheme] || themes.silver;
  if (customBg) {
    document.body.style.background = `url(${customBg})`;
    document.body.classList.add('bg-image');
  } else {
    document.body.classList.remove('bg-image');
    document.body.style.background = themeObj.bg;
  }
  document.documentElement.style.setProperty('--theme-tint', themeObj.tint);
}

// Theme swatch clicks
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.theme-swatch').forEach(swatch => {
    swatch.addEventListener('click', () => {
      currentTheme = swatch.dataset.theme;
      customBg = '';
      const bgInput = document.getElementById('bgImageUrl');
      if (bgInput) bgInput.value = '';
      applyTheme();
      saveToCache();
      toast(L('themeOk'), 'ok');
      haptic();
    });
  });

  // Language swatch clicks
  document.querySelectorAll('input[name="lang"]').forEach(r => {
    r.addEventListener('change', () => {
      if (r.checked) {
        LANG = r.value;
        localStorage.setItem('compassLang', LANG);
        applyI18n();
        saveToCache();
        toast(L('themeOk'), 'ok'); // "Settings saved" feel
        haptic();
      }
    });
  });
});

function setCustomBg() {
  const u = document.getElementById('bgImageUrl')?.value.trim();
  if (u) { customBg = u; applyTheme(); saveToCache(); toast(L('bgOk'), 'ok'); }
}

// ─── Search ──────────────────────────────────────────────────────────────
function doSearch(e) {
  e.preventDefault();
  const q = document.getElementById('searchInput')?.value.trim();
  if (!q) return;
  if (q.includes('.') && !q.includes(' ')) {
    window.open(q.startsWith('http') ? q : 'https://' + q, '_blank');
  } else {
    const engines = {
      google: 'https://google.com/search?q=',
      bing: 'https://cn.bing.com/search?q=',
      baidu: 'https://www.baidu.com/s?wd='
    };
    const base = engines[searchMode] || (searchMode === 'auto' ? 'https://cn.bing.com/search?q=' : engines[searchMode]);
    window.open(base + encodeURIComponent(q), '_blank');
  }
  const si = document.getElementById('searchInput');
  if (si) si.value = '';
}

// ─── Render ──────────────────────────────────────────────────────────────
const colors = ['#ff3b30','#ff9500','#4cd964','#5ac8fa','#007aff','#5856d6','#ff2d55','#a2845e'];
function getDomain(u) {
  try { return new URL(u).hostname.replace('www.',''); } catch { return u; }
}
function fallback(img, l) {
  img.style.display = 'none';
  const d = document.createElement('div'); d.className = 'fallback-icon';
  d.style.background = colors[Math.abs(l.charCodeAt(0)) % colors.length];
  d.textContent = l.toUpperCase();
  img.parentElement.appendChild(d);
}

function render() {
  const app = document.getElementById('app');
  if (!app) return;
  app.innerHTML = '';
  if (!links.length) {
    app.innerHTML = `<div class="empty-state"><div class="pulse">+</div>${L('empty')}</div>`;
    return;
  }
  const groupOrder = []; const groups = {};
  links.forEach((l, i) => {
    if (!groups[l.group]) { groups[l.group] = []; }
    groups[l.group].push({ ...l, i });
    const idx = groupOrder.indexOf(l.group);
    if (idx !== -1) groupOrder.splice(idx, 1);
    groupOrder.push(l.group);
  });
  groupOrder.forEach(g => {
    const grp = document.createElement('div'); grp.className = 'group';
    grp.innerHTML = `<div class="group-header"><h2>${g}</h2><div><button onclick="renameGroup('${g}')">&#9998;</button><button onclick="deleteGroup('${g}')">&#128465;</button></div></div>`;
    const grid = document.createElement('div'); grid.className = 'grid';
    groups[g].forEach(l => {
      const dom = getDomain(l.url).charAt(0);
      const a = document.createElement('a'); a.className = 'link-card'; a.href = l.url; a.target = '_blank';
      a.innerHTML = `<button class="delete-btn" onclick="del(event,${l.i})">&times;</button>
        <div class="icon-wrapper"><img src="https://www.google.com/s2/favicons?domain=${getDomain(l.url)}&sz=128" onerror="fallback(this,'${dom}')"></div>
        <span class="link-title">${l.title || getDomain(l.url)}</span>`;
      grid.appendChild(a);
    });
    const add = document.createElement('div'); add.className = 'link-card add-card'; add.onclick = () => { document.getElementById('linkGroup').value = g; openModal('addModal'); };
    add.innerHTML = `<div class="add-icon">+</div><span class="link-title">${L('addLink')}</span>`;
    grid.appendChild(add);
    grp.appendChild(grid); app.appendChild(grp);
  });
}

// ─── Delete / Rename / Group Actions ────────────────────────────────────
async function del(e, i) {
  e.preventDefault(); e.stopPropagation();
  const confirmed = await askConfirm('delTitle', 'delMsg');
  if (confirmed) { links.splice(i, 1); render(); saveToCache(); toast(L('delOk'), 'ok'); }
}

function renameGroup(old) {
  const n = prompt(L('rename'), old);
  if (n && n !== old) { links.forEach(l => { if (l.group === old) l.group = n; }); render(); saveToCache(); toast(L('saveOk'), 'ok'); }
}

async function deleteGroup(g) {
  const confirmed = await askConfirm('delGroupTitle', 'delGroupMsg');
  if (confirmed) { links = links.filter(l => l.group !== g); render(); saveToCache(); toast(L('delOk'), 'ok'); }
}

// ─── Add Link ────────────────────────────────────────────────────────────
function addLink() {
  const url = document.getElementById('linkUrl')?.value.trim();
  const title = document.getElementById('linkTitle')?.value.trim();
  const group = document.getElementById('linkGroup')?.value.trim() || 'General';
  if (!url) return;
  links.push({ url: url.startsWith('http') ? url : 'https://' + url, title, group });
  render(); saveToCache();
  ['linkUrl', 'linkTitle', 'linkGroup'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
  closeModal('addModal');
  setTimeout(() => { window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }); }, 100);
  toast(L('saveOk'), 'ok');
}

// ─── Export ─────────────────────────────────────────────────────────────
function exportAll() {
  if (!links.length && !confirm(L('noLinksExport'))) return; // keep confirm for export since it's a yes/no
  const data = { links, theme: currentTheme, bgImage: customBg, searchMode, version: 1 };
  const b = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'compass.json'; a.click();
  toast(L('saveOk'), 'ok');
}

// ─── Import ──────────────────────────────────────────────────────────────
function importAll(e) {
  const f = e.target.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const data = JSON.parse(r.result);
      let importedLinks = [];
      if (Array.isArray(data)) importedLinks = data;
      else if (data && Array.isArray(data.links)) {
        importedLinks = data.links;
        if (data.theme) { currentTheme = data.theme; applyTheme(); }
        if (data.bgImage !== undefined) { customBg = data.bgImage; const bg = document.getElementById('bgImageUrl'); if (bg) bg.value = customBg; }
        if (data.searchMode) { searchMode = data.searchMode; }
      } else throw new Error('Invalid');
      const existingUrls = new Set(links.map(l => l.url));
      const newLinks = importedLinks.filter(l => !existingUrls.has(l.url));
      if (newLinks.length === 0) toast(L('allExist'), 'err');
      else {
        links = [...links, ...newLinks]; render(); saveToCache();
        setTimeout(() => { window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }); }, 100);
        toast(L('imported', { n: newLinks.length, d: importedLinks.length - newLinks.length }), 'ok');
      }
    } catch { toast(L('invalid'), 'err'); }
  };
  r.readAsText(f); e.target.value = '';
}

// ─── Modal ───────────────────────────────────────────────────────────────
function openModal(id) { const m = document.getElementById(id); if (m) m.style.display = 'flex'; }
function closeModal(id) { const m = document.getElementById(id); if (m) m.style.display = 'none'; }
window.onclick = e => { if (e.target.classList.contains('modal-overlay')) e.target.style.display = 'none'; }

// ─── Search Mode ─────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('input[name="sm"]').forEach(r => {
    r.addEventListener('change', function () {
      if (this.checked) { searchMode = this.value; saveToCache(); toast(L('searchModeSet'), 'ok'); haptic(); }
    });
  });
  // Cache toggle
  const ct = document.getElementById('cacheToggle');
  if (ct) {
    ct.addEventListener('change', toggleCache);
  }
});

// ─── Auto-load ───────────────────────────────────────────────────────────
window.addEventListener('load', () => {
  const ct = document.getElementById('cacheToggle');
  if (ct) ct.checked = cacheEnabled;
  updatePrivacyNote();
  const loadedFromCache = loadFromCache();
  applyTheme();
  applyI18n(); // This calls render() internally
  document.querySelectorAll('input[name="sm"]').forEach(radio => { if (radio.value === searchMode) radio.checked = true; });

  if (!loadedFromCache || links.length === 0) {
    // Network-first fetch: always try remote, fallback local
    fetch('https://math-examples.github.io/Compass/compass.json', { cache: 'no-cache' })
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(loadDefaultData)
      .catch(() => {
        fetch('./compass.json', { cache: 'no-cache' })
          .then(r => r.ok ? r.json() : Promise.reject())
          .then(loadDefaultData)
          .catch(() => {});
      });
  } else {
    setTimeout(() => { window.scrollTo({ top: document.body.scrollHeight, behavior: 'auto' }); }, 150);
  }

  function loadDefaultData(data) {
    let importedLinks = [];
    if (Array.isArray(data)) importedLinks = data;
    else if (data && Array.isArray(data.links)) {
      importedLinks = data.links;
      if (data.theme) { currentTheme = data.theme; applyTheme(); }
      if (data.bgImage !== undefined) { customBg = data.bgImage; const bg = document.getElementById('bgImageUrl'); if (bg) bg.value = customBg; }
      if (data.searchMode) { searchMode = data.searchMode; }
    }
    const existingUrls = new Set(links.map(l => l.url));
    const newLinks = importedLinks.filter(l => !existingUrls.has(l.url));
    if (newLinks.length > 0) {
      links = [...links, ...newLinks]; render(); saveToCache();
      setTimeout(() => { window.scrollTo({ top: document.body.scrollHeight, behavior: 'auto' }); }, 150);
    }
  }
});