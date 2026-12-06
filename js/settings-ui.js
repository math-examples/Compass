/* ===== Settings UI — collapsible panels ===== */
let importUrlExpanded = false;

window.toggleImportUrl = function() {
  importUrlExpanded = !importUrlExpanded;
  const expand = document.getElementById('importUrlExpand');
  const card = document.getElementById('importUrlCard');
  if (importUrlExpanded) {
    expand.classList.add('open');
    card.classList.add('active');
    setTimeout(() => document.getElementById('importUrl')?.focus(), 200);
  } else {
    expand.classList.remove('open');
    card.classList.remove('active');
  }
  if (window.haptic) haptic('light');
};

window.importFromUrlAndCollapse = function() {
  if (window.importFromUrl) importFromUrl();
  setTimeout(() => {
    if (importUrlExpanded) toggleImportUrl();
  }, 500);
};

// 点外部收起
document.addEventListener('click', (e) => {
  const expand = document.getElementById('importUrlExpand');
  const card = document.getElementById('importUrlCard');
  if (importUrlExpanded && expand && card && !expand.contains(e.target) && !card.contains(e.target)) {
    toggleImportUrl();
  }
});