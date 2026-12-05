window.pendingSyncData = null;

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
    window.pendingSyncData = { toAdd };
    showSyncPreview(toAdd);
  } else {
    if (indicator) {
      indicatorText.textContent = '✓ Up to date';
      setTimeout(() => indicator.classList.remove('show'), 800);
    }
    haptic('light');
  }
}

function showSyncPreview(toAdd) {
  const content = document.getElementById('syncPreviewContent');
  let html = `<div style="margin-bottom:12px;"><div style="font-size:12px;font-weight:600;color:var(--primary);margin-bottom:6px;">+ ${toAdd.length} to add</div>`;
  toAdd.forEach(l => { html += `<div class="sync-preview-row"><span class="sync-preview-icon">🆕</span><div><div class="sync-preview-title">${l.title || safeGetDomain(l.url)}</div><div class="sync-preview-url">${l.url}</div></div></div>`; });
  html += `</div>`;
  content.innerHTML = html;
  openModal('syncPreviewModal');
}

function applySyncPreview() {
  if (!window.pendingSyncData) return;
  enableCache();
  const { toAdd } = window.pendingSyncData;
  const existingUrls = new Set(links.map(l => l.url));
  let added = 0;
  toAdd.forEach(l => { if (!existingUrls.has(l.url)) { links.push(l); existingUrls.add(l.url); added++; } });
  closeModal('syncPreviewModal'); window.pendingSyncData = null;
  if (added > 0) { render(); saveToCache(); toast(L('synced', { n: added }), 'ok'); }
  else toast(L('alreadyUpToDate'));
}

async function showPendingUpdateIfAny() {
  if (!swReg) return;
  try { await swReg.update(); } catch {}
  if (swReg.waiting && navigator.serviceWorker.controller) {
    updatePending = true;
    document.getElementById('updateBanner')?.classList.remove('hidden');
  }
}

/* ===== Pull-to-Refresh Gesture ===== */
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
  if (pullDistance > 0 && window.scrollY <= 0) {
    e.preventDefault();
    if (pullIndicator) {
      pullIndicator.classList.add('show');
      if (pullIndicatorText) pullIndicatorText.textContent = pullDistance > PULL_THRESHOLD ? L('pullRelease') : L('pullDown');
    }
  } else if (pullDistance <= 0) {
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

document.addEventListener('touchstart', handleTouchStart, { passive: true });
document.addEventListener('touchmove', handleTouchMove, { passive: false });
document.addEventListener('touchend', handleTouchEnd, { passive: true });