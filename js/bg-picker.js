// Depends on globals from script.js: enableCache, applyTheme, saveToCache, toast, haptic, L, customBg, currentTheme
/* ===== Image Compression ===== */
function compressImage(file, maxWidth = 1080, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const reader = new FileReader();
    reader.onload = (ev) => { img.src = ev.target.result; };
    reader.onerror = reject;
    img.onload = () => {
      const scale = Math.min(1, maxWidth / img.width);
      const canvas = document.createElement('canvas');
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      // Preserve PNG transparency; use JPEG for others
      const format = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
      resolve(canvas.toDataURL(format, quality));
    };
    img.onerror = reject;
    reader.readAsDataURL(file);
  });
}
/* ===== Choose from Device ===== */
window.setLocalBg = function(e) {
  const file = e.target.files[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) { toast(L('bgInvalid'), 'err'); return; }

  haptic('light');
  toast(L('bgLoading') || L('fetching') || 'Loading...');

  compressImage(file, 1080, 0.72).then(dataUrl => {
    enableCache();
    customBg = dataUrl;
    applyTheme();
    saveToCache();
    const bgInput = document.getElementById('bgImageUrl');
    if (bgInput) bgInput.value = '';
    updateThemeGridActive();
    toast(L('bgSet'), 'ok');
    haptic();
  }).catch(() => {
    toast(L('bgFail'), 'err');
    haptic('medium');
  });

  e.target.value = '';
};
/* ===== Unified Theme Grid ===== */
function initUnifiedThemeGrid() {
  document.querySelectorAll('.theme-swatch[data-theme]').forEach(swatch => {
    swatch.addEventListener('click', () => {
      enableCache();
      currentTheme = swatch.dataset.theme;
      customBg = ''; // picking color clears image
      const bgInput = document.getElementById('bgImageUrl');
      if (bgInput) bgInput.value = '';
      document.querySelectorAll('.theme-swatch').forEach(s => s.classList.remove('active'));
      swatch.classList.add('active');
      applyTheme();
      saveToCache();
      toast(L('themeOk'), 'ok');
      haptic();
    });
  });
}

/* ===== Active State ===== */
function updateThemeGridActive() {
  document.querySelectorAll('.theme-swatch').forEach(s => s.classList.remove('active'));
  if (customBg && customBg.startsWith('data:')) {
    document.querySelector('.theme-swatch.bg-device')?.classList.add('active');
  } else if (customBg) {
    document.querySelector('.theme-swatch.bg-url-trigger')?.classList.add('active');
  } else {
    const active = document.querySelector(`.theme-swatch[data-theme="${currentTheme}"]`);
    if (active) active.classList.add('active');
  }
}

/* ===== URL Expand Toggle ===== */
let bgUrlExpanded = false;
window.toggleBgUrl = function() {
  bgUrlExpanded = !bgUrlExpanded;
  const expand = document.getElementById('bgUrlExpand');
  if (bgUrlExpanded) {
    expand.classList.add('open');
    setTimeout(() => document.getElementById('bgImageUrl')?.focus(), 200);
  } else {
    expand.classList.remove('open');
  }
  haptic('light');
};

window.setCustomBgFromExpand = function() {
  const u = document.getElementById('bgImageUrl')?.value.trim();
  if (!u) return;
  enableCache();
  customBg = u;
  applyTheme();
  saveToCache();
  updateThemeGridActive();
  toast(L('bgSet'), 'ok');
  haptic();
  if (bgUrlExpanded) toggleBgUrl();
};

/* ===== Click Outside to Collapse URL ===== */
document.addEventListener('click', (e) => {
  const expand = document.getElementById('bgUrlExpand');
  const trigger = document.querySelector('.bg-url-trigger');
  if (!expand || !trigger) return;
  if (trigger.contains(e.target) || expand.contains(e.target)) return;
  if (e.target.closest('.bg-device')) return;
  if (bgUrlExpanded) toggleBgUrl();
});

/* ===== Expose init for script.js ===== */
/* ===== setCustomBg alias (for applyTheme compatibility) ===== */
window.setCustomBg = function(url) {
  if (!url) return;
  enableCache();
  customBg = url;
  applyTheme();
  saveToCache();
  updateThemeGridActive();
  toast(L('bgSet'), 'ok');
  haptic();
};
window.initUnifiedThemeGrid = initUnifiedThemeGrid;
window.updateThemeGridActive = updateThemeGridActive;