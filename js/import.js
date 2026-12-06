function parseBookmarkHtml(html) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const result = [];

  // Build a map: each DL → its parent group name
  const dlToGroup = new Map();
  doc.querySelectorAll('dl').forEach(dl => {
    // Walk up the DOM to find the nearest H3 ancestor/sibling
    let group = 'Imported';
    let el = dl;
    while (el.parentElement) {
      el = el.parentElement;
      // Check if this parent contains an H3
      const h3 = el.querySelector?.('h3');
      if (h3) { group = h3.textContent.trim(); break; }
      // Also check previous sibling H3
      let prev = el.previousElementSibling;
      while (prev) {
        if (prev.tagName === 'H3') { group = prev.textContent.trim(); break; }
        prev = prev.previousElementSibling;
      }
      if (group !== 'Imported') break;
    }
    dlToGroup.set(dl, group);
  });

  doc.querySelectorAll('a[href]').forEach(a => {
    const url = a.getAttribute('href');
    if (!url || url.startsWith('chrome://') || url.startsWith('about:') || url.startsWith('javascript:') || url.startsWith('#') || url.startsWith('data:')) return;
    let group = 'Imported';
    // Walk up parentElement chain to find the DL this link belongs to
    let el = a.parentElement;
    while (el) {
      if (el.tagName === 'DL' && dlToGroup.has(el)) {
        group = dlToGroup.get(el);
        break;
      }
      el = el.parentElement;
    }
    result.push({ url, title: a.textContent.trim() || '', group });
  });
  return result;
}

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
  // Validate URL before fetching
  try { new URL(finalUrl); } catch {
    toast(L('invalid'), 'err');
    return;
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