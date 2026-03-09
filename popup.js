var usernameInput = document.getElementById('usernameInput');
var passwordInput = document.getElementById('passwordInput');
var saveBtn       = document.getElementById('saveBtn');
var clearBtn      = document.getElementById('clearBtn');
var togglePw      = document.getElementById('togglePw');
var statusDot     = document.getElementById('statusDot');
var statusText    = document.getElementById('statusText');
var toast         = document.getElementById('toast');
var roleButtons   = document.querySelectorAll('.role-btn');

var selectedRole  = 'student'; // default

/* ── Role button logic ── */
roleButtons.forEach(function(btn) {
  btn.addEventListener('click', function() {
    selectedRole = btn.dataset.role;
    roleButtons.forEach(function(b) { b.classList.remove('active'); });
    btn.classList.add('active');
  });
});

/* ── Load saved settings ── */
chrome.storage.local.get(['vtop_username','vtop_password','vtop_role'], function(r) {
  if (r.vtop_username) usernameInput.value = r.vtop_username;
  if (r.vtop_password) passwordInput.value = r.vtop_password;

  // Highlight saved role
  var role = r.vtop_role || 'student';
  selectedRole = role;
  roleButtons.forEach(function(b) {
    if (b.dataset.role === role) b.classList.add('active');
  });

  if (r.vtop_username && r.vtop_password) {
    var roleLabel = role.charAt(0).toUpperCase() + role.slice(1);
    setStatus('saved', '✓ Ready · ' + roleLabel + ' · ' + r.vtop_username);
  } else {
    setStatus('empty', 'Enter your credentials to begin');
  }
});

/* ── Save ── */
saveBtn.addEventListener('click', function() {
  var u = usernameInput.value.trim();
  var p = passwordInput.value;
  if (!u || !p) { showToast('error', '⚠ Enter username and password.'); return; }

  chrome.storage.local.set({ vtop_username: u, vtop_password: p, vtop_role: selectedRole }, function() {
    var roleLabel = selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1);
    setStatus('saved', '✓ Ready · ' + roleLabel + ' · ' + u);
    showToast('success', '✓ Saved! Auto-login active as ' + roleLabel + '.');
  });
});

/* ── Clear ── */
clearBtn.addEventListener('click', function() {
  chrome.storage.local.remove(['vtop_username','vtop_password','vtop_role'], function() {
    usernameInput.value = ''; passwordInput.value = '';
    roleButtons.forEach(function(b) { b.classList.remove('active'); });
    // Reset to default
    document.querySelector('[data-role="student"]').classList.add('active');
    selectedRole = 'student';
    setStatus('empty', 'Credentials cleared.');
    showToast('error', '✕ All data removed.');
  });
});

/* ── Toggle password ── */
var pwVis = false;
togglePw.addEventListener('click', function() {
  pwVis = !pwVis;
  passwordInput.type = pwVis ? 'text' : 'password';
  togglePw.textContent = pwVis ? '🙈' : '👁';
});

/* ── Helpers ── */
function setStatus(type, msg) {
  statusDot.className = 'dot ' + type;
  statusText.textContent = msg;
}
var tt;
function showToast(type, msg) {
  toast.className = 'toast ' + type;
  toast.textContent = msg;
  clearTimeout(tt);
  tt = setTimeout(function() { toast.className = 'toast'; }, 3000);
}
