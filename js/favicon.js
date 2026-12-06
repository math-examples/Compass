/* ===== js/favicon.js ===== */
const FAVICON_TTL = 7 * 24 * 60 * 60 * 1000; // 7 days
const faviconColors = ['#ff3b30','#ff9500','#4cd964','#5ac8fa','#007aff','#5856d6','#ff2d55','#a2845e'];

// Persistent cache with TTL
function loadFaviconCache() {
  try {
    const raw = localStorage.getItem('compassFaviconCache');
    if (!raw) return new Map();
    const data = JSON.parse(raw);
    const now = Date.now();
    const map = new Map();
    for (const [domain, entry] of Object.entries(data)) {
      if (entry.url && now - entry.ts < FAVICON_TTL) {
        map.set(domain, entry.url);
      }
    }
    return map;
  } catch { return new Map(); }
}
function saveFaviconCache(map) {
  try {
    const obj = {};
    for (const [domain, url] of map.entries()) {
      obj[domain] = { url, ts: Date.now() };
    }
    localStorage.setItem('compassFaviconCache', JSON.stringify(obj));
  } catch {}
}

const faviconCache = loadFaviconCache();
const faviconPending = new Map();

function createFallbackDOM(text) {
  const div = document.createElement('div');
  div.className = 'fallback-icon';
  div.style.background = faviconColors[Math.abs((text || '?').charCodeAt(0)) % faviconColors.length];
  div.textContent = (text || '?').toUpperCase().slice(0, 1);
  return div;
}

function getFaviconUrls(domain) {
  return [
    `https://icons.duckduckgo.com/ip3/${domain}.ico`,
    `https://${domain}/favicon.ico`,
    `https://www.google.com/s2/favicons?domain=${domain}&sz=128`
  ];
}

function checkImage(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(url);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

async function fetchFavicon(domain) {
  if (faviconCache.has(domain)) return faviconCache.get(domain);
  if (faviconPending.has(domain)) return faviconPending.get(domain);
  const promise = (async () => {
    for (const url of getFaviconUrls(domain)) {
      const result = await checkImage(url);
      if (result) {
        faviconCache.set(domain, result);
        saveFaviconCache(faviconCache);
        return result;
      }
    }
    faviconCache.set(domain, null);
    saveFaviconCache(faviconCache);
    return null;
  })();
  faviconPending.set(domain, promise);
  promise.finally(() => faviconPending.delete(domain));
  return promise;
}

window.renderIcon = function(wrapper, url, fallbackText) {
  wrapper.innerHTML = '';
  wrapper.appendChild(createFallbackDOM(fallbackText));
  let domain;
  try { domain = new URL(url).hostname.replace('www.', ''); } catch { return; }
  fetchFavicon(domain).then(iconUrl => {
    if (!iconUrl) return;
    const img = document.createElement('img');
    img.src = iconUrl;
    img.alt = '';
    wrapper.innerHTML = '';
    wrapper.appendChild(img);
  });
};