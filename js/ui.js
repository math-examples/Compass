window.confirmResolver = null;
window.promptResolver = null;
let previousBodyOverflow = '';
function toast(msg, type = '') {
let host = document.getElementById('toastHost');
if (!host) { host = document.createElement('div'); host.id = 'toastHost'; document.body.appendChild(host); }

// Enforce max 3 toasts — remove oldest if exceeded
const existing = host.querySelectorAll('.toast');
if (existing.length >= 3) {
  existing[0].classList.remove('show');
  setTimeout(() => existing[0].remove(), 300);
}

const t = document.createElement('div'); t.className = 'toast ' + type; t.textContent = msg;
host.appendChild(t);
requestAnimationFrame(() => t.classList.add('show'));
setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, 2600);
haptic();
}

function haptic(type = 'light') {
  try { if (navigator.vibrate) navigator.vibrate(type === 'light' ? 8 : type === 'medium' ? 15 : 25); } catch(e) {}
}

function openModal(id) { 
  const m = document.getElementById(id); 
  if (m) {
    m.style.display = 'flex';
    previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
}

function closeModal(id) { 
  const m = document.getElementById(id); 
  if (m) {
    m.style.display = 'none';
    document.body.style.overflow = previousBodyOverflow;
  }
}

function askConfirm(titleKey, msgKey, okTextKey) {
  return new Promise(res => {
    document.getElementById('confirmTitle').textContent = L(titleKey);
    document.getElementById('confirmMsg').textContent = L(msgKey);
    document.getElementById('confirmOk').textContent = L(okTextKey || 'delete');
    document.getElementById('confirmCancel').textContent = L('cancel');
    document.getElementById('confirmModal').style.display = 'flex';
    window.confirmResolver = res; haptic();
  });
}

function askPrompt(titleKey, placeholder, defaultValue = '') {
  return new Promise(res => {
    document.getElementById('renameTitle').textContent = L(titleKey);
    const input = document.getElementById('renameInput');
    input.placeholder = placeholder; input.value = defaultValue;
    document.getElementById('renameOk').textContent = L('ok');
    document.getElementById('renameCancel').textContent = L('cancel');
    document.getElementById('renameModal').style.display = 'flex';
    input.focus(); input.select();
    window.promptResolver = res; haptic();
  });
}