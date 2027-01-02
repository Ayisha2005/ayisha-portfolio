// Owner Admin Console for Ayisha Parveen A Portfolio (/admin)
// =========================================================================
// EDIT YOUR EMAIL & DUMMY PASSWORD IN VS CODE BELOW:
// IMPORTANT: On a public GitHub Pages site, any password inside client-side
// JS is visible in View Source / GitHub repo. Do NOT put your real Gmail
// password here. Use the "GitHub Token (Live)" tab (or connect a token
// inside the dashboard) for true owner-only authentication & live deploys.
// =========================================================================
const ADMIN_CONFIG = {
  email: 'ayishaparveena36@gmail.com',
  dummyPassword: 'Ayisha2005@'
};

const REPO_OWNER = 'Ayisha2005';
const REPO_NAME = 'ayisha-portfolio';
const REPO_BRANCH = 'main';
const DATA_PATH = 'data/portfolio.json';
const SESSION_KEY = 'ayisha_admin_token_session';
const LOCAL_KEY = 'ayisha_admin_token_local';
const DEMO_SESSION_KEY = 'ayisha_admin_demo_auth';
const DRAFT_KEY = 'ayisha_admin_draft_json';
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_PDF_BYTES = 10 * 1024 * 1024;  // 10 MB

// Resolve site root cleanly whether served at /admin/ or /admin.html
const SITE_BASE = /\/admin(\/|$)/.test(window.location.pathname) ? '../' : './';

const THEME_OPTIONS = ['indigo', 'cyan', 'emerald', 'amber'];
const DOT_OPTIONS = ['', 'blue', 'amber', 'cyan', 'purple', 'orange', 'emerald', 'indigo', 'pink'];
const PROJECT_ICON_OPTIONS = ['droplets', 'leaf', 'globe', 'code-2', 'smartphone', 'database', 'layers', 'sparkles', 'rocket', 'folder-git-2', 'shopping-bag', 'cpu'];
const EDU_ICON_OPTIONS = ['graduation-cap', 'school', 'book-open', 'award'];
const SKILL_ICON_OPTIONS = ['code-2', 'database', 'wrench', 'sparkles', 'cpu', 'globe', 'layers', 'terminal'];

let state = {
  authMode: '', // 'github' | 'demo'
  loginModeTab: 'email', // 'email' | 'token'
  token: '',
  login: '',
  activeTab: 'overview',
  data: null,
  dataSha: null,
  dirty: false,
  pendingUploads: {}, // path -> { base64, contentType, name, size, previewUrl, kind }
  latestBuild: null,
  publishing: false
};

// Security & Utility Helpers
function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeUrl(url, allowMailTel = true) {
  const raw = String(url ?? '').trim();
  if (!raw) return '';
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(raw) && !raw.startsWith('//')) {
    return raw.includes('..') ? '' : raw;
  }
  try {
    const parsed = new URL(raw);
    const allowed = allowMailTel ? ['https:', 'http:', 'mailto:', 'tel:'] : ['https:', 'http:'];
    return allowed.includes(parsed.protocol) ? raw : '';
  } catch {
    return '';
  }
}

function resolveAssetHref(repoPath) {
  const safe = sanitizeUrl(repoPath, false);
  if (!safe) return '';
  if (/^https?:\/\//i.test(safe) || safe.startsWith('blob:')) return safe;
  return `${SITE_BASE}${safe.replace(/^\.?\//, '')}`;
}

function slugify(text) {
  return String(text || 'file')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'file';
}

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function base64ToUtf8(b64) {
  const clean = b64.replace(/\s+/g, '');
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const idx = result.indexOf(',');
      resolve(idx >= 0 ? result.slice(idx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.readAsDataURL(file);
  });
}

function extractDomain(url) {
  try {
    const parsed = new URL(url);
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

function refreshIcons() {
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

function showToast(message, isError = false) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  const dotClass = isError ? 'bg-rose-400' : 'bg-cyan-400';
  const borderClass = isError ? 'border-rose-500/50' : 'border-indigo-500/40';
  toast.className = `glass-panel rounded-2xl px-5 py-3.5 border ${borderClass} text-white text-xs font-semibold shadow-md flex items-center gap-2.5 pointer-events-auto transition-all duration-200 transform translate-y-2 opacity-0`;
  toast.innerHTML = `<span class="w-2.5 h-2.5 rounded-full ${dotClass}"></span><span>${escapeHtml(message)}</span>`;
  container.appendChild(toast);
  setTimeout(() => toast.classList.remove('translate-y-2', 'opacity-0'), 30);
  setTimeout(() => {
    toast.classList.add('translate-y-2', 'opacity-0');
    setTimeout(() => toast.remove(), 220);
  }, 3800);
}

function updatePublishButtonLabel() {
  const btnText = document.getElementById('publish-btn-text');
  if (!btnText) return;
  btnText.textContent = state.token ? 'Publish Live' : 'Save Local Draft';
}

function markDirty() {
  state.dirty = true;
  updateDirtyIndicator();
}

function updateDirtyIndicator() {
  const el = document.getElementById('unsaved-indicator');
  if (!el) return;
  const fileCount = Object.keys(state.pendingUploads).length;
  if (state.dirty || fileCount > 0) {
    el.className = 'text-amber-400 font-semibold';
    el.textContent = fileCount > 0
      ? `Unsaved changes + ${fileCount} file(s) queued`
      : 'Unsaved changes';
  } else {
    el.className = 'text-emerald-400';
    el.textContent = state.token ? 'All changes published' : 'Draft Mode (local)';
  }
}

function setStatusBar(html, type = 'info') {
  const bar = document.getElementById('publish-status-bar');
  if (!bar) return;
  if (!html) {
    bar.classList.add('hidden');
    return;
  }
  const color = type === 'error' ? 'text-rose-400' : type === 'success' ? 'text-emerald-400' : 'text-cyan-400';
  bar.classList.remove('hidden');
  bar.innerHTML = `<div class="${color}">${html}</div><button type="button" onclick="setStatusBar('')" class="text-slate-400 hover:text-white text-xs px-2">✕</button>`;
}

// GitHub API Helpers
async function ghRequest(path, options = {}) {
  const headers = {
    'Authorization': `Bearer ${state.token}`,
    'Accept': 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    ...(options.headers || {})
  };
  const res = await fetch(`https://api.github.com${path}`, { ...options, headers });
  let body = null;
  const text = await res.text();
  if (text) {
    try { body = JSON.parse(text); } catch { body = { message: text }; }
  }
  if (!res.ok) {
    const err = new Error(body?.message || `GitHub API error (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return body;
}

async function verifyOwnerToken(token) {
  state.token = token.trim();
  const user = await ghRequest('/user');
  if (!user || !user.login || user.login.toLowerCase() !== REPO_OWNER.toLowerCase()) {
    throw new Error(`Access denied: signed in as "${user?.login || 'unknown'}". Only @${REPO_OWNER} can publish to this site.`);
  }
  const repo = await ghRequest(`/repos/${REPO_OWNER}/${REPO_NAME}`);
  if (!repo?.permissions?.push) {
    throw new Error('This token does not have Contents: Read and write permission on ayisha-portfolio.');
  }
  state.login = user.login;
  state.authMode = 'github';
}

function normalizePortfolioData(data) {
  const d = data && typeof data === 'object' ? data : {};
  d.profile = d.profile || {};
  d.about = d.about || {};
  d.about.paragraphs = Array.isArray(d.about.paragraphs) ? d.about.paragraphs : [];
  d.about.cards = Array.isArray(d.about.cards) ? d.about.cards : [];
  d.education = d.education || {};
  d.education.items = Array.isArray(d.education.items) ? d.education.items : [];
  d.skills = d.skills || {};
  d.skills.categories = Array.isArray(d.skills.categories) ? d.skills.categories : [];
  d.projects = d.projects || {};
  d.projects.items = Array.isArray(d.projects.items) ? d.projects.items : [];
  d.certifications = d.certifications || {};
  d.certifications.items = Array.isArray(d.certifications.items) ? d.certifications.items : [];
  d.contact = d.contact || {};
  d.contact.emailjs = d.contact.emailjs || {};
  return d;
}

async function loadPortfolioData(preferDraft = false) {
  if (!state.token) {
    // Email & Password local draft mode
    if (preferDraft) {
      const draftRaw = localStorage.getItem(DRAFT_KEY);
      if (draftRaw) {
        try {
          state.data = normalizePortfolioData(JSON.parse(draftRaw));
          state.dataSha = null;
          state.dirty = false;
          state.pendingUploads = {};
          updateDirtyIndicator();
          return;
        } catch {}
      }
    }
    const raw = await fetch(`${SITE_BASE}${DATA_PATH}?v=${Date.now()}`, { cache: 'no-cache' });
    if (!raw.ok) throw new Error('Could not load data/portfolio.json.');
    state.data = normalizePortfolioData(await raw.json());
    state.dataSha = null;
    state.dirty = false;
    state.pendingUploads = {};
    updateDirtyIndicator();
    return;
  }

  try {
    const res = await ghRequest(`/repos/${REPO_OWNER}/${REPO_NAME}/contents/${DATA_PATH}?ref=${REPO_BRANCH}&_=${Date.now()}`);
    state.dataSha = res.sha;
    state.data = normalizePortfolioData(JSON.parse(base64ToUtf8(res.content)));
  } catch (err) {
    if (err.status === 404) {
      const raw = await fetch(`${SITE_BASE}${DATA_PATH}?v=${Date.now()}`, { cache: 'no-cache' });
      if (raw.ok) {
        state.data = normalizePortfolioData(await raw.json());
        state.dataSha = null;
      } else {
        throw new Error('Could not find data/portfolio.json in the repository.');
      }
    } else {
      throw err;
    }
  }
  state.dirty = false;
  state.pendingUploads = {};
  updateDirtyIndicator();
}

async function fetchLatestBuild() {
  if (!state.token) {
    state.latestBuild = null;
    return;
  }
  try {
    state.latestBuild = await ghRequest(`/repos/${REPO_OWNER}/${REPO_NAME}/pages/builds/latest`);
  } catch {
    state.latestBuild = null;
  }
}

async function getFileSha(repoPath) {
  try {
    const res = await ghRequest(`/repos/${REPO_OWNER}/${REPO_NAME}/contents/${repoPath}?ref=${REPO_BRANCH}&_=${Date.now()}`);
    return res.sha || null;
  } catch (err) {
    if (err.status === 404) return null;
    throw err;
  }
}

async function putRepoFile(repoPath, base64Content, message, knownSha = undefined) {
  let sha = knownSha;
  if (sha === undefined) {
    sha = await getFileSha(repoPath);
  }
  const payload = { message, content: base64Content, branch: REPO_BRANCH };
  if (sha) payload.sha = sha;
  try {
    return await ghRequest(`/repos/${REPO_OWNER}/${REPO_NAME}/contents/${repoPath}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  } catch (err) {
    if (err.status === 409) {
      const freshSha = await getFileSha(repoPath);
      if (freshSha) payload.sha = freshSha;
      else delete payload.sha;
      return await ghRequest(`/repos/${REPO_OWNER}/${REPO_NAME}/contents/${repoPath}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    }
    throw err;
  }
}

async function publishAllChanges() {
  if (state.publishing) return;
  const uploadPaths = Object.keys(state.pendingUploads);

  // Local draft mode (Email & Password login without GitHub token yet)
  if (!state.token) {
    try {
      state.data.updatedAt = new Date().toISOString();
      localStorage.setItem(DRAFT_KEY, JSON.stringify(state.data));
      state.dirty = false;
      updateDirtyIndicator();
      const note = uploadPaths.length > 0
        ? `Local draft saved in this browser. Connect a GitHub token to upload ${uploadPaths.length} queued file(s) and publish live.`
        : 'Local draft saved in this browser. Connect a GitHub token below to publish live for visitors.';
      setStatusBar(escapeHtml(note), 'info');
      showToast('Draft saved locally!');
    } catch (err) {
      showToast(`Could not save draft: ${err.message}`, true);
    }
    return;
  }

  if (!state.dirty && uploadPaths.length === 0) {
    showToast('No changes to publish.');
    return;
  }

  state.publishing = true;
  const btn = document.getElementById('publish-btn');
  const btnText = document.getElementById('publish-btn-text');
  if (btn) btn.disabled = true;
  if (btnText) btnText.textContent = 'Publishing...';

  try {
    let uploadedCount = 0;
    for (const repoPath of uploadPaths) {
      const item = state.pendingUploads[repoPath];
      setStatusBar(`Uploading ${escapeHtml(repoPath)} (${uploadedCount + 1}/${uploadPaths.length})...`, 'info');
      await putRepoFile(repoPath, item.base64, `Admin upload: ${repoPath}`);
      uploadedCount++;
    }

    state.data.updatedAt = new Date().toISOString();
    const jsonStr = JSON.stringify(state.data, null, 2) + '\n';
    setStatusBar('Saving data/portfolio.json to GitHub...', 'info');
    const jsonRes = await putRepoFile(
      DATA_PATH,
      utf8ToBase64(jsonStr),
      'Update portfolio content via admin console',
      state.dataSha || undefined
    );
    state.dataSha = jsonRes?.content?.sha || state.dataSha;

    uploadPaths.forEach(p => {
      const u = state.pendingUploads[p]?.previewUrl;
      if (u && u.startsWith('blob:')) URL.revokeObjectURL(u);
    });
    state.pendingUploads = {};
    state.dirty = false;
    localStorage.removeItem(DRAFT_KEY);
    updateDirtyIndicator();

    await fetchLatestBuild();
    renderCurrentTab();

    const commitSha = (jsonRes?.commit?.sha || '').slice(0, 7);
    setStatusBar(`Published! Commit ${escapeHtml(commitSha || 'done')}. GitHub Pages typically updates in ~1 minute.`, 'success');
    showToast('Published live to GitHub Pages!');
  } catch (err) {
    console.error(err);
    const hint = err.status === 403
      ? ' — Ensure your GitHub token has Contents: Read and write on ayisha-portfolio.'
      : '';
    setStatusBar(`Publish failed: ${escapeHtml(err.message + hint)}`, 'error');
    showToast(`Publish failed: ${err.message}`, true);
  } finally {
    state.publishing = false;
    if (btn) btn.disabled = false;
    updatePublishButtonLabel();
  }
}

async function connectGitHubFromDashboard() {
  const input = document.getElementById('inline-token-input');
  const remember = document.getElementById('inline-remember-token')?.checked;
  const token = (input?.value || '').trim();
  if (!token) {
    showToast('Please paste your GitHub token first.', true);
    return;
  }
  try {
    await verifyOwnerToken(token);
    if (remember) {
      localStorage.setItem(LOCAL_KEY, token);
      sessionStorage.removeItem(SESSION_KEY);
    } else {
      sessionStorage.setItem(SESSION_KEY, token);
      localStorage.removeItem(LOCAL_KEY);
    }
    sessionStorage.removeItem(DEMO_SESSION_KEY);
    document.getElementById('signed-in-user').textContent = `@${state.login} (Live)`;
    updatePublishButtonLabel();
    await fetchLatestBuild();
    state.dataSha = await getFileSha(DATA_PATH);
    updateDirtyIndicator();
    renderCurrentTab();
    setStatusBar('GitHub connected! Click Publish Live to deploy your edits & uploads.', 'success');
    showToast('Connected to GitHub Live Publishing!');
  } catch (err) {
    state.token = '';
    setStatusBar(`GitHub connection failed: ${escapeHtml(err.message)}`, 'error');
    showToast(err.message, true);
  }
}

// Reusable Field Builders
function themeOptionsHtml(selected) {
  return THEME_OPTIONS.map(t => `<option value="${t}" ${t === selected ? 'selected' : ''}>${t}</option>`).join('');
}

function selectOptionsHtml(options, selected, emptyLabel = '') {
  return options.map(opt => {
    const label = opt || emptyLabel || 'none';
    return `<option value="${escapeHtml(opt)}" ${opt === selected ? 'selected' : ''}>${escapeHtml(label)}</option>`;
  }).join('');
}

function arrayMove(arr, index, delta) {
  const target = index + delta;
  if (target < 0 || target >= arr.length) return;
  const [item] = arr.splice(index, 1);
  arr.splice(target, 0, item);
}

// Queueing File Uploads
async function queueProfilePhoto(file) {
  if (!file) return;
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    showToast('Please select a JPG, PNG, or WEBP image.', true);
    return;
  }
  if (file.size > MAX_IMAGE_BYTES) {
    showToast('Photo must be 5 MB or smaller.', true);
    return;
  }
  const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
  const ts = Date.now();
  const repoPath = ext === 'jpg' ? 'profile.jpg' : `assets/uploads/profile-${ts}.${ext}`;
  const base64 = await fileToBase64(file);
  const previewUrl = URL.createObjectURL(file);

  Object.keys(state.pendingUploads).forEach(k => {
    if (state.pendingUploads[k].kind === 'profile-photo' && k !== repoPath) {
      if (state.pendingUploads[k].previewUrl?.startsWith('blob:')) URL.revokeObjectURL(state.pendingUploads[k].previewUrl);
      delete state.pendingUploads[k];
    }
  });

  state.pendingUploads[repoPath] = { base64, contentType: file.type, name: file.name, size: file.size, previewUrl, kind: 'profile-photo' };
  state.data.profile.imageUrl = repoPath;
  state.data.profile.imageVersion = String(ts);
  markDirty();
  renderCurrentTab();
  showToast(state.token ? 'Profile photo queued. Click Publish Live.' : 'Profile photo preview ready. Connect GitHub to upload.');
}

async function queueResumePdf(file) {
  if (!file) return;
  if (file.type !== 'application/pdf') {
    showToast('Please select a PDF file.', true);
    return;
  }
  if (file.size > MAX_PDF_BYTES) {
    showToast('Resume PDF must be 10 MB or smaller.', true);
    return;
  }
  const ts = Date.now();
  const repoPath = 'Ayisha_Parveen_A_Resume.pdf';
  const base64 = await fileToBase64(file);

  state.pendingUploads[repoPath] = { base64, contentType: file.type, name: file.name, size: file.size, previewUrl: '', kind: 'resume' };
  state.data.profile.resumeUrl = repoPath;
  state.data.profile.resumeVersion = String(ts);
  markDirty();
  renderCurrentTab();
  showToast(state.token ? 'Resume PDF queued. Click Publish Live.' : 'Resume PDF queued. Connect GitHub to upload.');
}

async function queueProjectImage(index, file) {
  if (!file) return;
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    showToast('Please select a JPG, PNG, or WEBP image.', true);
    return;
  }
  if (file.size > MAX_IMAGE_BYTES) {
    showToast('Cover image must be 5 MB or smaller.', true);
    return;
  }
  const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
  const item = state.data.projects.items[index];
  const repoPath = `assets/projects/${slugify(item.title)}-${Date.now()}.${ext}`;
  const base64 = await fileToBase64(file);
  const previewUrl = URL.createObjectURL(file);

  state.pendingUploads[repoPath] = { base64, contentType: file.type, name: file.name, size: file.size, previewUrl, kind: 'project' };
  item.imageUrl = repoPath;
  markDirty();
  renderCurrentTab();
  showToast(state.token ? 'Project cover queued. Click Publish Live.' : 'Cover preview ready. Connect GitHub to upload.');
}

async function queueCertFile(index, file) {
  if (!file) return;
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
  if (!allowed.includes(file.type)) {
    showToast('Please select a JPG, PNG, WEBP image or PDF.', true);
    return;
  }
  if (file.size > MAX_PDF_BYTES) {
    showToast('Certificate file must be 10 MB or smaller.', true);
    return;
  }
  const ext = file.type === 'application/pdf' ? 'pdf' : file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
  const item = state.data.certifications.items[index];
  const repoPath = `assets/certificates/${slugify(item.title || `cert-${index + 1}`)}-${Date.now()}.${ext}`;
  const base64 = await fileToBase64(file);
  const previewUrl = file.type.startsWith('image/') ? URL.createObjectURL(file) : '';

  state.pendingUploads[repoPath] = { base64, contentType: file.type, name: file.name, size: file.size, previewUrl, kind: 'cert' };
  item.fileUrl = repoPath;
  markDirty();
  renderCurrentTab();
  showToast(state.token ? 'Certificate file queued. Click Publish Live.' : 'Certificate queued. Connect GitHub to upload.');
}

function getPreviewUrl(repoPath) {
  if (!repoPath) return '';
  if (state.pendingUploads[repoPath]?.previewUrl) return state.pendingUploads[repoPath].previewUrl;
  return resolveAssetHref(repoPath);
}

// Tab Renderers
function renderOverview() {
  const p = state.data.profile || {};
  const photoPreview = getPreviewUrl(p.imageUrl || 'profile.jpg');
  const queuedPhoto = Object.values(state.pendingUploads).find(u => u.kind === 'profile-photo');
  const queuedResume = state.pendingUploads['Ayisha_Parveen_A_Resume.pdf'];
  const build = state.latestBuild;
  const buildStatus = build?.status ? build.status.toUpperCase() : 'UNKNOWN';
  const buildColor = build?.status === 'built' ? 'text-emerald-400' : build?.status === 'building' ? 'text-amber-400' : 'text-slate-400';

  const deployCardHtml = state.token
    ? `
      <div class="glass-panel rounded-3xl overflow-hidden">
        <div class="accent-top-cyan"></div>
        <div class="p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 class="text-lg font-display font-bold text-white">Live Deployment Status</h2>
            <p class="text-xs font-mono text-slate-400 mt-1">
              GitHub Pages: <span class="${buildColor} font-semibold">${escapeHtml(buildStatus)}</span>
              ${build?.updated_at ? ` • ${escapeHtml(new Date(build.updated_at).toLocaleString())}` : ''}
            </p>
          </div>
          <div class="flex items-center gap-2">
            <button type="button" onclick="refreshBuildStatus()" class="btn-ghost-grad px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5">
              <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i><span>Refresh</span>
            </button>
            <a href="../" target="_blank" rel="noopener noreferrer" class="btn-gradient-cyan px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5">
              <span>Open Site</span><i data-lucide="external-link" class="w-3.5 h-3.5"></i>
            </a>
          </div>
        </div>
      </div>`
    : `
      <div class="glass-panel rounded-3xl overflow-hidden">
        <div class="accent-top-amber"></div>
        <div class="p-6 sm:p-8 space-y-4">
          <div>
            <h2 class="text-lg font-display font-bold text-white">Draft Mode Active — Connect GitHub to Publish Live</h2>
            <p class="text-xs text-slate-300 mt-1 leading-relaxed">
              You can edit every section, preview uploads, and click <strong>Save Local Draft</strong> right now. When you want changes published live for everyone on <code class="font-mono text-cyan-400">ayisha2005.github.io/ayisha-portfolio/</code>, paste your GitHub Fine-Grained Token below.
            </p>
          </div>
          <div class="flex flex-wrap gap-2.5 items-center">
            <input id="inline-token-input" type="password" autocomplete="off" spellcheck="false" placeholder="github_pat_..." class="hifi-input flex-grow min-w-[220px] px-4 py-2.5 rounded-xl text-xs font-mono">
            <label class="flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer"><input id="inline-remember-token" type="checkbox" class="accent-indigo-500"><span>Remember</span></label>
            <button type="button" onclick="connectGitHubFromDashboard()" class="btn-gradient-primary px-5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5">
              <i data-lucide="link" class="w-3.5 h-3.5"></i><span>Connect GitHub</span>
            </button>
          </div>
        </div>
      </div>`;

  return `
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
      <div class="glass-panel rounded-2xl overflow-hidden"><div class="accent-top-indigo"></div><div class="p-5"><div class="text-2xl font-display font-bold text-white">${state.data.projects.items.length}</div><div class="text-xs font-mono text-slate-400">Projects</div></div></div>
      <div class="glass-panel rounded-2xl overflow-hidden"><div class="accent-top-cyan"></div><div class="p-5"><div class="text-2xl font-display font-bold text-white">${state.data.skills.categories.reduce((a, c) => a + (c.items?.length || 0), 0)}</div><div class="text-xs font-mono text-slate-400">Skills</div></div></div>
      <div class="glass-panel rounded-2xl overflow-hidden"><div class="accent-top-amber"></div><div class="p-5"><div class="text-2xl font-display font-bold text-white">${state.data.education.items.length}</div><div class="text-xs font-mono text-slate-400">Education</div></div></div>
      <div class="glass-panel rounded-2xl overflow-hidden"><div class="accent-top-emerald"></div><div class="p-5"><div class="text-2xl font-display font-bold text-white">${state.data.certifications.items.length}</div><div class="text-xs font-mono text-slate-400">Certifications</div></div></div>
    </div>

    ${deployCardHtml}

    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div class="glass-panel rounded-3xl overflow-hidden">
        <div class="accent-top-indigo"></div>
        <div class="p-6 sm:p-8 space-y-4">
          <h3 class="text-lg font-display font-bold text-white flex items-center gap-2"><i data-lucide="image" class="w-4 h-4 text-indigo-400"></i> Profile Photo</h3>
          <div class="flex items-center gap-4">
            <div class="w-20 h-20 rounded-2xl overflow-hidden border border-indigo-400/35 flex-shrink-0 bg-slate-900">
              <img src="${escapeHtml(photoPreview)}" alt="Profile preview" class="w-full h-full object-cover">
            </div>
            <div class="text-xs text-slate-300 space-y-1 min-w-0">
              <div class="font-mono truncate">${escapeHtml(p.imageUrl || 'profile.jpg')}</div>
              ${queuedPhoto ? `<div class="text-amber-400 font-mono">Queued: ${escapeHtml(queuedPhoto.name)} (${formatBytes(queuedPhoto.size)})</div>` : `<div class="text-slate-400">JPG, PNG, or WEBP (max 5 MB)</div>`}
            </div>
          </div>
          <label class="btn-gradient-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer">
            <i data-lucide="upload" class="w-3.5 h-3.5"></i>
            <span>Upload New Photo</span>
            <input type="file" accept="image/jpeg,image/png,image/webp" class="hidden" onchange="queueProfilePhoto(this.files[0])">
          </label>
        </div>
      </div>

      <div class="glass-panel rounded-3xl overflow-hidden">
        <div class="accent-top-emerald"></div>
        <div class="p-6 sm:p-8 space-y-4">
          <h3 class="text-lg font-display font-bold text-white flex items-center gap-2"><i data-lucide="file-text" class="w-4 h-4 text-emerald-400"></i> Shared Resume PDF</h3>
          <div class="text-xs text-slate-300 space-y-1.5">
            <div class="font-mono truncate">${escapeHtml(p.resumeUrl || 'Ayisha_Parveen_A_Resume.pdf')}</div>
            ${queuedResume ? `<div class="text-amber-400 font-mono">Queued: ${escapeHtml(queuedResume.name)} (${formatBytes(queuedResume.size)})</div>` : `<div class="text-slate-400">Replaces the single shared PDF across Header, Hero &amp; Mobile menu (max 10 MB).</div>`}
          </div>
          <div class="flex flex-wrap items-center gap-2.5">
            <label class="btn-gradient-emerald inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer">
              <i data-lucide="upload" class="w-3.5 h-3.5"></i>
              <span>Upload New PDF</span>
              <input type="file" accept="application/pdf" class="hidden" onchange="queueResumePdf(this.files[0])">
            </label>
            <a href="${escapeHtml(resolveAssetHref(p.resumeUrl || 'Ayisha_Parveen_A_Resume.pdf'))}" target="_blank" rel="noopener noreferrer" class="btn-ghost-grad inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold">
              <i data-lucide="external-link" class="w-3.5 h-3.5"></i>
              <span>View Current</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderProfile() {
  const p = state.data.profile;
  return `
    <div class="glass-panel rounded-3xl overflow-hidden">
      <div class="accent-top-indigo"></div>
      <div class="p-6 sm:p-8 space-y-5">
        <h2 class="text-xl font-display font-bold text-white">Hero &amp; Identity</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label class="block text-xs font-mono text-slate-300 mb-1.5">Full Name</label><input data-path="profile.name" value="${escapeHtml(p.name)}" class="hifi-input w-full px-4 py-3 rounded-xl text-sm"></div>
          <div><label class="block text-xs font-mono text-slate-300 mb-1.5">Brand Initials</label><input data-path="profile.initials" value="${escapeHtml(p.initials)}" class="hifi-input w-full px-4 py-3 rounded-xl text-sm"></div>
          <div><label class="block text-xs font-mono text-slate-300 mb-1.5">Professional Title</label><input data-path="profile.title" value="${escapeHtml(p.title)}" class="hifi-input w-full px-4 py-3 rounded-xl text-sm"></div>
          <div><label class="block text-xs font-mono text-slate-300 mb-1.5">Hero Greeting</label><input data-path="profile.heroGreeting" value="${escapeHtml(p.heroGreeting)}" class="hifi-input w-full px-4 py-3 rounded-xl text-sm"></div>
          <div><label class="block text-xs font-mono text-slate-300 mb-1.5">Degree (auto-highlighted)</label><input data-path="profile.degree" value="${escapeHtml(p.degree)}" class="hifi-input w-full px-4 py-3 rounded-xl text-sm"></div>
          <div><label class="block text-xs font-mono text-slate-300 mb-1.5">College (auto-highlighted)</label><input data-path="profile.college" value="${escapeHtml(p.college)}" class="hifi-input w-full px-4 py-3 rounded-xl text-sm"></div>
          <div><label class="block text-xs font-mono text-slate-300 mb-1.5">Resume Button Text</label><input data-path="profile.resumeButtonText" value="${escapeHtml(p.resumeButtonText)}" class="hifi-input w-full px-4 py-3 rounded-xl text-sm"></div>
          <div><label class="block text-xs font-mono text-slate-300 mb-1.5">Copyright Year</label><input data-path="profile.copyrightYear" value="${escapeHtml(p.copyrightYear)}" class="hifi-input w-full px-4 py-3 rounded-xl text-sm"></div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div class="sm:col-span-2"><label class="block text-xs font-mono text-slate-300 mb-1.5">Availability Badge Text</label><input data-path="profile.badgeText" value="${escapeHtml(p.badgeText)}" class="hifi-input w-full px-4 py-3 rounded-xl text-sm"></div>
          <label class="flex items-center gap-2.5 text-xs text-slate-300 pb-3 cursor-pointer"><input type="checkbox" ${p.showBadge !== false ? 'checked' : ''} onchange="state.data.profile.showBadge = this.checked; markDirty();" class="accent-emerald-500"><span>Show availability badge</span></label>
        </div>

        <div><label class="block text-xs font-mono text-slate-300 mb-1.5">Hero Bio</label><textarea data-path="profile.heroBio" rows="3" class="hifi-input w-full px-4 py-3 rounded-xl text-sm">${escapeHtml(p.heroBio)}</textarea></div>
        <div><label class="block text-xs font-mono text-slate-300 mb-1.5">Typing Animation Roles (one per line)</label><textarea rows="4" oninput="state.data.profile.typingRoles = this.value.split('\\n').map(s => s.trim()).filter(Boolean); markDirty();" class="hifi-input w-full px-4 py-3 rounded-xl text-sm font-mono">${escapeHtml((p.typingRoles || []).join('\n'))}</textarea></div>
      </div>
    </div>
  `;
}

function renderAbout() {
  const a = state.data.about;
  const parasHtml = a.paragraphs.map((p, i) => `
    <div class="flex gap-2 items-start">
      <textarea rows="2" oninput="state.data.about.paragraphs[${i}] = this.value; markDirty();" class="hifi-input flex-grow px-4 py-2.5 rounded-xl text-sm">${escapeHtml(p)}</textarea>
      <button type="button" onclick="state.data.about.paragraphs.splice(${i}, 1); markDirty(); renderCurrentTab();" class="p-2.5 rounded-xl border border-rose-500/30 text-rose-400 hover:bg-rose-500/15" title="Remove paragraph"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
    </div>
  `).join('');

  const cardsHtml = a.cards.map((c, i) => `
    <div class="rounded-2xl border border-slate-500/25 p-4 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
      <input value="${escapeHtml(c.title)}" oninput="state.data.about.cards[${i}].title = this.value; markDirty();" placeholder="Card Title" class="hifi-input sm:col-span-4 px-3 py-2 rounded-xl text-sm">
      <input value="${escapeHtml(c.subtitle)}" oninput="state.data.about.cards[${i}].subtitle = this.value; markDirty();" placeholder="Subtitle" class="hifi-input sm:col-span-5 px-3 py-2 rounded-xl text-sm">
      <select onchange="state.data.about.cards[${i}].theme = this.value; markDirty();" class="hifi-input sm:col-span-2 px-3 py-2 rounded-xl text-xs">${themeOptionsHtml(c.theme)}</select>
      <button type="button" onclick="state.data.about.cards.splice(${i}, 1); markDirty(); renderCurrentTab();" class="p-2 rounded-xl border border-rose-500/30 text-rose-400 hover:bg-rose-500/15 flex justify-center"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
    </div>
  `).join('');

  return `
    <div class="glass-panel rounded-3xl overflow-hidden">
      <div class="accent-top-indigo"></div>
      <div class="p-6 sm:p-8 space-y-5">
        <h2 class="text-xl font-display font-bold text-white">About Section</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label class="block text-xs font-mono text-slate-300 mb-1.5">Section Badge</label><input data-path="about.badge" value="${escapeHtml(a.badge)}" class="hifi-input w-full px-4 py-2.5 rounded-xl text-sm"></div>
          <div><label class="block text-xs font-mono text-slate-300 mb-1.5">Photo Caption</label><input data-path="about.photoCaption" value="${escapeHtml(a.photoCaption)}" class="hifi-input w-full px-4 py-2.5 rounded-xl text-sm"></div>
        </div>
        <div><label class="block text-xs font-mono text-slate-300 mb-1.5">Section Heading</label><input data-path="about.heading" value="${escapeHtml(a.heading)}" class="hifi-input w-full px-4 py-2.5 rounded-xl text-sm"></div>
        <div><label class="block text-xs font-mono text-slate-300 mb-1.5">Overview Card Heading</label><input data-path="about.overviewHeading" value="${escapeHtml(a.overviewHeading)}" class="hifi-input w-full px-4 py-2.5 rounded-xl text-sm"></div>
        <div class="space-y-2.5">
          <div class="flex items-center justify-between"><label class="text-xs font-mono text-slate-300">Paragraphs</label><button type="button" onclick="state.data.about.paragraphs.push(''); markDirty(); renderCurrentTab();" class="text-xs text-cyan-400 hover:underline">+ Add Paragraph</button></div>
          ${parasHtml}
        </div>
        <div><label class="block text-xs font-mono text-slate-300 mb-1.5">Gradient Highlight Line</label><input data-path="about.highlightText" value="${escapeHtml(a.highlightText)}" class="hifi-input w-full px-4 py-2.5 rounded-xl text-sm"></div>
        <div class="space-y-3 pt-2">
          <div class="flex items-center justify-between"><label class="text-xs font-mono text-slate-300">Highlight Cards</label><button type="button" onclick="state.data.about.cards.push({title:'New Card',subtitle:'',theme:'indigo'}); markDirty(); renderCurrentTab();" class="text-xs text-cyan-400 hover:underline">+ Add Card</button></div>
          ${cardsHtml}
        </div>
      </div>
    </div>
  `;
}

function renderEducation() {
  const edu = state.data.education;
  const itemsHtml = edu.items.map((item, i) => `
    <div class="glass-panel rounded-2xl overflow-hidden">
      <div class="accent-top-${THEME_OPTIONS.includes(item.theme) ? item.theme : 'indigo'}"></div>
      <div class="p-5 space-y-4">
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-mono text-slate-400">Entry #${i + 1}</span>
          <div class="flex items-center gap-1.5">
            <button type="button" onclick="arrayMove(state.data.education.items, ${i}, -1); markDirty(); renderCurrentTab();" class="p-1.5 rounded-lg border border-slate-500/30 text-slate-300 hover:text-white" title="Move up"><i data-lucide="arrow-up" class="w-3.5 h-3.5"></i></button>
            <button type="button" onclick="arrayMove(state.data.education.items, ${i}, 1); markDirty(); renderCurrentTab();" class="p-1.5 rounded-lg border border-slate-500/30 text-slate-300 hover:text-white" title="Move down"><i data-lucide="arrow-down" class="w-3.5 h-3.5"></i></button>
            <button type="button" onclick="state.data.education.items.splice(${i}, 1); markDirty(); renderCurrentTab();" class="p-1.5 rounded-lg border border-rose-500/30 text-rose-400 hover:bg-rose-500/15" title="Delete"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div><label class="block text-[11px] font-mono text-slate-400 mb-1">Period / Badge</label><input value="${escapeHtml(item.period)}" oninput="state.data.education.items[${i}].period = this.value; markDirty();" class="hifi-input w-full px-3 py-2 rounded-xl text-sm"></div>
          <div><label class="block text-[11px] font-mono text-slate-400 mb-1">Institution (optional subtitle)</label><input value="${escapeHtml(item.institution)}" oninput="state.data.education.items[${i}].institution = this.value; markDirty();" class="hifi-input w-full px-3 py-2 rounded-xl text-sm"></div>
          <div class="sm:col-span-2"><label class="block text-[11px] font-mono text-slate-400 mb-1">Degree / School Name</label><input value="${escapeHtml(item.degree)}" oninput="state.data.education.items[${i}].degree = this.value; markDirty();" class="hifi-input w-full px-3 py-2 rounded-xl text-sm"></div>
          <div><label class="block text-[11px] font-mono text-slate-400 mb-1">Icon</label><select onchange="state.data.education.items[${i}].icon = this.value; markDirty();" class="hifi-input w-full px-3 py-2 rounded-xl text-xs">${selectOptionsHtml(EDU_ICON_OPTIONS, item.icon)}</select></div>
          <div><label class="block text-[11px] font-mono text-slate-400 mb-1">Theme</label><select onchange="state.data.education.items[${i}].theme = this.value; markDirty(); renderCurrentTab();" class="hifi-input w-full px-3 py-2 rounded-xl text-xs">${themeOptionsHtml(item.theme)}</select></div>
        </div>
      </div>
    </div>
  `).join('');

  return `
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div><h2 class="text-xl font-display font-bold text-white">Education Timeline</h2><p class="text-xs text-slate-400">Add, reorder, or edit your academic milestones.</p></div>
      <button type="button" onclick="state.data.education.items.push({period:'Year',degree:'New Qualification',institution:'',icon:'graduation-cap',theme:'indigo'}); markDirty(); renderCurrentTab();" class="btn-gradient-primary px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5"><i data-lucide="plus" class="w-3.5 h-3.5"></i><span>Add Education</span></button>
    </div>
    <div class="space-y-4">${itemsHtml}</div>
  `;
}

function renderSkills() {
  const catsHtml = state.data.skills.categories.map((cat, ci) => {
    const itemsHtml = (cat.items || []).map((item, ii) => {
      const name = typeof item === 'string' ? item : item.name;
      const dot = typeof item === 'object' ? (item.dot || '') : '';
      return `
        <div class="flex items-center gap-2">
          <input value="${escapeHtml(name)}" oninput="const cur = state.data.skills.categories[${ci}].items[${ii}]; state.data.skills.categories[${ci}].items[${ii}] = { name: this.value, dot: typeof cur === 'object' ? (cur.dot || '') : '' }; markDirty();" placeholder="Skill name" class="hifi-input flex-grow px-3 py-2 rounded-xl text-xs">
          <select onchange="const cur = state.data.skills.categories[${ci}].items[${ii}]; state.data.skills.categories[${ci}].items[${ii}] = { name: typeof cur === 'object' ? (cur.name || '') : String(cur || ''), dot: this.value }; markDirty();" class="hifi-input w-24 px-2 py-2 rounded-xl text-xs">${selectOptionsHtml(DOT_OPTIONS, dot, 'no dot')}</select>
          <button type="button" onclick="state.data.skills.categories[${ci}].items.splice(${ii}, 1); markDirty(); renderCurrentTab();" class="p-2 rounded-xl border border-rose-500/30 text-rose-400 hover:bg-rose-500/15"><i data-lucide="x" class="w-3.5 h-3.5"></i></button>
        </div>`;
    }).join('');

    return `
      <div class="glass-panel rounded-3xl overflow-hidden">
        <div class="accent-top-${THEME_OPTIONS.includes(cat.theme) ? cat.theme : 'indigo'}"></div>
        <div class="p-5 space-y-4">
          <div class="flex flex-wrap items-center gap-2">
            <input value="${escapeHtml(cat.title)}" oninput="state.data.skills.categories[${ci}].title = this.value; markDirty();" class="hifi-input flex-grow px-3 py-2 rounded-xl text-sm font-semibold">
            <select onchange="state.data.skills.categories[${ci}].icon = this.value; markDirty();" class="hifi-input px-2.5 py-2 rounded-xl text-xs">${selectOptionsHtml(SKILL_ICON_OPTIONS, cat.icon)}</select>
            <select onchange="state.data.skills.categories[${ci}].theme = this.value; markDirty(); renderCurrentTab();" class="hifi-input px-2.5 py-2 rounded-xl text-xs">${themeOptionsHtml(cat.theme)}</select>
            <button type="button" onclick="state.data.skills.categories.splice(${ci}, 1); markDirty(); renderCurrentTab();" class="p-2 rounded-xl border border-rose-500/30 text-rose-400 hover:bg-rose-500/15" title="Delete category"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
          </div>
          <div class="space-y-2">${itemsHtml}</div>
          <button type="button" onclick="state.data.skills.categories[${ci}].items.push({name:'New Skill',dot:'cyan'}); markDirty(); renderCurrentTab();" class="text-xs text-cyan-400 hover:underline font-semibold">+ Add Skill</button>
        </div>
      </div>`;
  }).join('');

  return `
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div><h2 class="text-xl font-display font-bold text-white">Skills &amp; Competencies</h2><p class="text-xs text-slate-400">Manage skill categories and individual skills.</p></div>
      <button type="button" onclick="state.data.skills.categories.push({title:'New Category',icon:'code-2',theme:'indigo',items:[]}); markDirty(); renderCurrentTab();" class="btn-gradient-primary px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5"><i data-lucide="plus" class="w-3.5 h-3.5"></i><span>Add Category</span></button>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">${catsHtml}</div>
  `;
}

function renderProjects() {
  const proj = state.data.projects;
  const itemsHtml = proj.items.map((item, i) => {
    const coverPreview = getPreviewUrl(item.imageUrl);
    return `
      <div class="glass-panel rounded-3xl overflow-hidden">
        <div class="accent-top-${THEME_OPTIONS.includes(item.theme) ? item.theme : 'cyan'}"></div>
        <div class="p-6 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs font-mono text-slate-400">Project #${i + 1}</span>
            <div class="flex items-center gap-1.5">
              <button type="button" onclick="arrayMove(state.data.projects.items, ${i}, -1); markDirty(); renderCurrentTab();" class="p-1.5 rounded-lg border border-slate-500/30 text-slate-300 hover:text-white" title="Move up"><i data-lucide="arrow-up" class="w-3.5 h-3.5"></i></button>
              <button type="button" onclick="arrayMove(state.data.projects.items, ${i}, 1); markDirty(); renderCurrentTab();" class="p-1.5 rounded-lg border border-slate-500/30 text-slate-300 hover:text-white" title="Move down"><i data-lucide="arrow-down" class="w-3.5 h-3.5"></i></button>
              <button type="button" onclick="if(confirm('Remove this project?')){state.data.projects.items.splice(${i}, 1); markDirty(); renderCurrentTab();}" class="p-1.5 rounded-lg border border-rose-500/30 text-rose-400 hover:bg-rose-500/15" title="Delete"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label class="block text-[11px] font-mono text-slate-400 mb-1">Project Title *</label><input value="${escapeHtml(item.title)}" oninput="state.data.projects.items[${i}].title = this.value; markDirty();" class="hifi-input w-full px-3 py-2 rounded-xl text-sm"></div>
            <div><label class="block text-[11px] font-mono text-slate-400 mb-1">Category Badge</label><input value="${escapeHtml(item.category)}" oninput="state.data.projects.items[${i}].category = this.value; markDirty();" placeholder="Web App" class="hifi-input w-full px-3 py-2 rounded-xl text-sm"></div>
            <div><label class="block text-[11px] font-mono text-slate-400 mb-1">Banner Short Title</label><input value="${escapeHtml(item.bannerTitle)}" oninput="state.data.projects.items[${i}].bannerTitle = this.value; markDirty();" class="hifi-input w-full px-3 py-2 rounded-xl text-sm"></div>
            <div><label class="block text-[11px] font-mono text-slate-400 mb-1">Banner Subtitle</label><input value="${escapeHtml(item.bannerSubtitle)}" oninput="state.data.projects.items[${i}].bannerSubtitle = this.value; markDirty();" class="hifi-input w-full px-3 py-2 rounded-xl text-sm"></div>
            <div><label class="block text-[11px] font-mono text-slate-400 mb-1">Live URL</label><input value="${escapeHtml(item.liveUrl)}" oninput="state.data.projects.items[${i}].liveUrl = this.value; if(!state.data.projects.items[${i}].domain){state.data.projects.items[${i}].domain = extractDomain(this.value);} markDirty();" placeholder="https://..." class="hifi-input w-full px-3 py-2 rounded-xl text-sm font-mono"></div>
            <div><label class="block text-[11px] font-mono text-slate-400 mb-1">Display Domain</label><input value="${escapeHtml(item.domain)}" oninput="state.data.projects.items[${i}].domain = this.value; markDirty();" placeholder="example.com" class="hifi-input w-full px-3 py-2 rounded-xl text-sm font-mono"></div>
            <div><label class="block text-[11px] font-mono text-slate-400 mb-1">GitHub Repo URL (optional)</label><input value="${escapeHtml(item.repoUrl || '')}" oninput="state.data.projects.items[${i}].repoUrl = this.value; markDirty();" placeholder="https://github.com/..." class="hifi-input w-full px-3 py-2 rounded-xl text-sm font-mono"></div>
            <div><label class="block text-[11px] font-mono text-slate-400 mb-1">Status Badge</label><input value="${escapeHtml(item.status)}" oninput="state.data.projects.items[${i}].status = this.value; markDirty();" placeholder="Live" class="hifi-input w-full px-3 py-2 rounded-xl text-sm"></div>
            <div class="sm:col-span-2"><label class="block text-[11px] font-mono text-slate-400 mb-1">Tagline</label><input value="${escapeHtml(item.tagline)}" oninput="state.data.projects.items[${i}].tagline = this.value; markDirty();" class="hifi-input w-full px-3 py-2 rounded-xl text-sm"></div>
            <div class="sm:col-span-2"><label class="block text-[11px] font-mono text-slate-400 mb-1">Description</label><textarea rows="2" oninput="state.data.projects.items[${i}].description = this.value; markDirty();" class="hifi-input w-full px-3 py-2 rounded-xl text-sm">${escapeHtml(item.description)}</textarea></div>
            <div class="sm:col-span-2"><label class="block text-[11px] font-mono text-slate-400 mb-1">Highlights (one bullet per line)</label><textarea rows="3" oninput="state.data.projects.items[${i}].highlights = this.value.split('\\n').map(s=>s.trim()).filter(Boolean); markDirty();" class="hifi-input w-full px-3 py-2 rounded-xl text-xs">${escapeHtml((item.highlights || []).join('\n'))}</textarea></div>
            <div><label class="block text-[11px] font-mono text-slate-400 mb-1">Tech Tags (comma-separated)</label><input value="${escapeHtml((item.tags || []).join(', '))}" oninput="state.data.projects.items[${i}].tags = this.value.split(',').map(s=>s.trim()).filter(Boolean); markDirty();" class="hifi-input w-full px-3 py-2 rounded-xl text-xs font-mono"></div>
            <div class="grid grid-cols-2 gap-2">
              <div><label class="block text-[11px] font-mono text-slate-400 mb-1">Icon</label><select onchange="state.data.projects.items[${i}].icon = this.value; markDirty();" class="hifi-input w-full px-2.5 py-2 rounded-xl text-xs">${selectOptionsHtml(PROJECT_ICON_OPTIONS, item.icon)}</select></div>
              <div><label class="block text-[11px] font-mono text-slate-400 mb-1">Theme</label><select onchange="state.data.projects.items[${i}].theme = this.value; markDirty(); renderCurrentTab();" class="hifi-input w-full px-2.5 py-2 rounded-xl text-xs">${themeOptionsHtml(item.theme)}</select></div>
            </div>
          </div>

          <div class="pt-3 border-t border-slate-500/20 flex flex-wrap items-center gap-3">
            ${coverPreview ? `<img src="${escapeHtml(coverPreview)}" alt="Cover" class="w-16 h-10 rounded-lg object-cover border border-slate-500/30">` : ''}
            <label class="btn-ghost-grad px-3.5 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
              <i data-lucide="image" class="w-3.5 h-3.5"></i><span>${item.imageUrl ? 'Replace Cover Image' : 'Upload Cover Image'}</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" class="hidden" onchange="queueProjectImage(${i}, this.files[0])">
            </label>
            ${item.imageUrl ? `<button type="button" onclick="state.data.projects.items[${i}].imageUrl = ''; markDirty(); renderCurrentTab();" class="text-xs text-rose-400 hover:underline">Remove image</button>` : ''}
          </div>
        </div>
      </div>`;
  }).join('');

  return `
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div><h2 class="text-xl font-display font-bold text-white">Featured Projects</h2><p class="text-xs text-slate-400">Add new deployed projects, cover images, links, and highlights.</p></div>
      <button type="button" onclick="state.data.projects.items.unshift({title:'New Project',bannerTitle:'New Project',bannerSubtitle:'',category:'Web App',status:'Live',tagline:'',description:'',highlights:[],tags:[],liveUrl:'',repoUrl:'',domain:'',icon:'globe',theme:'indigo',imageUrl:''}); markDirty(); renderCurrentTab();" class="btn-gradient-primary px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5"><i data-lucide="plus" class="w-3.5 h-3.5"></i><span>Add Project</span></button>
    </div>
    <div class="glass-panel rounded-2xl p-4">
      <label class="block text-[11px] font-mono text-slate-400 mb-1">Footer Note Below Projects</label>
      <input data-path="projects.footerNote" value="${escapeHtml(proj.footerNote || '')}" class="hifi-input w-full px-3 py-2 rounded-xl text-xs">
    </div>
    <div class="space-y-4">${itemsHtml}</div>
  `;
}

function renderCertifications() {
  const certs = state.data.certifications;
  const itemsHtml = certs.items.map((item, i) => {
    const filePreview = getPreviewUrl(item.fileUrl);
    const isImage = item.fileUrl && /\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(item.fileUrl);
    return `
      <div class="glass-panel rounded-3xl overflow-hidden">
        <div class="accent-top-${THEME_OPTIONS.includes(item.theme) ? item.theme : 'indigo'}"></div>
        <div class="p-6 space-y-4">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-mono text-slate-400">Certificate #${i + 1}</span>
            <div class="flex items-center gap-1.5">
              <button type="button" onclick="arrayMove(state.data.certifications.items, ${i}, -1); markDirty(); renderCurrentTab();" class="p-1.5 rounded-lg border border-slate-500/30 text-slate-300 hover:text-white"><i data-lucide="arrow-up" class="w-3.5 h-3.5"></i></button>
              <button type="button" onclick="arrayMove(state.data.certifications.items, ${i}, 1); markDirty(); renderCurrentTab();" class="p-1.5 rounded-lg border border-slate-500/30 text-slate-300 hover:text-white"><i data-lucide="arrow-down" class="w-3.5 h-3.5"></i></button>
              <button type="button" onclick="if(confirm('Remove this certificate?')){state.data.certifications.items.splice(${i}, 1); markDirty(); renderCurrentTab();}" class="p-1.5 rounded-lg border border-rose-500/30 text-rose-400 hover:bg-rose-500/15"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label class="block text-[11px] font-mono text-slate-400 mb-1">Title</label><input value="${escapeHtml(item.title)}" oninput="state.data.certifications.items[${i}].title = this.value; markDirty();" class="hifi-input w-full px-3 py-2 rounded-xl text-sm"></div>
            <div><label class="block text-[11px] font-mono text-slate-400 mb-1">Subtitle / Status</label><input value="${escapeHtml(item.subtitle || '')}" oninput="state.data.certifications.items[${i}].subtitle = this.value; markDirty();" class="hifi-input w-full px-3 py-2 rounded-xl text-sm"></div>
            <div><label class="block text-[11px] font-mono text-slate-400 mb-1">Issuer (e.g. NPTEL, AWS)</label><input value="${escapeHtml(item.issuer || '')}" oninput="state.data.certifications.items[${i}].issuer = this.value; markDirty();" class="hifi-input w-full px-3 py-2 rounded-xl text-sm"></div>
            <div><label class="block text-[11px] font-mono text-slate-400 mb-1">Date / Year</label><input value="${escapeHtml(item.date || '')}" oninput="state.data.certifications.items[${i}].date = this.value; markDirty();" placeholder="Jan 2027" class="hifi-input w-full px-3 py-2 rounded-xl text-sm"></div>
            <div><label class="block text-[11px] font-mono text-slate-400 mb-1">Credential Verify URL (optional)</label><input value="${escapeHtml(item.credentialUrl || '')}" oninput="state.data.certifications.items[${i}].credentialUrl = this.value; markDirty();" placeholder="https://..." class="hifi-input w-full px-3 py-2 rounded-xl text-sm font-mono"></div>
            <div class="grid grid-cols-2 gap-2">
              <div><label class="block text-[11px] font-mono text-slate-400 mb-1">Emoji</label><input value="${escapeHtml(item.emoji || '🏆')}" oninput="state.data.certifications.items[${i}].emoji = this.value; markDirty();" class="hifi-input w-full px-3 py-2 rounded-xl text-sm text-center"></div>
              <div><label class="block text-[11px] font-mono text-slate-400 mb-1">Theme</label><select onchange="state.data.certifications.items[${i}].theme = this.value; markDirty(); renderCurrentTab();" class="hifi-input w-full px-2.5 py-2 rounded-xl text-xs">${themeOptionsHtml(item.theme)}</select></div>
            </div>
          </div>

          <div class="pt-3 border-t border-slate-500/20 flex flex-wrap items-center gap-3">
            ${isImage && filePreview ? `<img src="${escapeHtml(filePreview)}" alt="Certificate" class="w-16 h-12 rounded-lg object-cover border border-slate-500/30">` : ''}
            <label class="btn-gradient-emerald px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
              <i data-lucide="upload" class="w-3.5 h-3.5"></i><span>${item.fileUrl ? 'Replace Certificate File' : 'Upload Image / PDF'}</span>
              <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" class="hidden" onchange="queueCertFile(${i}, this.files[0])">
            </label>
            ${item.fileUrl ? `<span class="text-[11px] font-mono text-slate-400 truncate max-w-[200px]">${escapeHtml(item.fileUrl)}</span><button type="button" onclick="state.data.certifications.items[${i}].fileUrl = ''; markDirty(); renderCurrentTab();" class="text-xs text-rose-400 hover:underline">Remove</button>` : ''}
          </div>
        </div>
      </div>`;
  }).join('');

  return `
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div><h2 class="text-xl font-display font-bold text-white">Certifications</h2><p class="text-xs text-slate-400">Upload certificate images or PDFs directly to your live site.</p></div>
      <button type="button" onclick="state.data.certifications.items.push({title:'New Certificate',subtitle:'',issuer:'',date:'',credentialUrl:'',fileUrl:'',emoji:'🏆',theme:'emerald'}); markDirty(); renderCurrentTab();" class="btn-gradient-primary px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5"><i data-lucide="plus" class="w-3.5 h-3.5"></i><span>Add Certificate</span></button>
    </div>
    <div class="glass-panel rounded-2xl p-4">
      <label class="block text-[11px] font-mono text-slate-400 mb-1">Section Subtitle</label>
      <input data-path="certifications.subtitle" value="${escapeHtml(certs.subtitle || '')}" class="hifi-input w-full px-3 py-2 rounded-xl text-xs">
    </div>
    <div class="space-y-4">${itemsHtml}</div>
  `;
}

function renderContact() {
  const c = state.data.contact;
  const ej = c.emailjs || {};
  return `
    <div class="glass-panel rounded-3xl overflow-hidden">
      <div class="accent-top-cyan"></div>
      <div class="p-6 sm:p-8 space-y-5">
        <h2 class="text-xl font-display font-bold text-white">Contact &amp; Social Links</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label class="block text-xs font-mono text-slate-300 mb-1.5">Email Address</label><input data-path="contact.email" value="${escapeHtml(c.email)}" class="hifi-input w-full px-4 py-2.5 rounded-xl text-sm"></div>
          <div><label class="block text-xs font-mono text-slate-300 mb-1.5">Phone Number</label><input data-path="contact.phone" value="${escapeHtml(c.phone)}" class="hifi-input w-full px-4 py-2.5 rounded-xl text-sm"></div>
          <div><label class="block text-xs font-mono text-slate-300 mb-1.5">WhatsApp Number (digits w/ country code)</label><input data-path="contact.whatsappNumber" value="${escapeHtml(c.whatsappNumber || '917092320571')}" placeholder="917092320571" class="hifi-input w-full px-4 py-2.5 rounded-xl text-sm font-mono"></div>
          <div><label class="block text-xs font-mono text-slate-300 mb-1.5">WhatsApp Default Message</label><input data-path="contact.whatsappMessage" value="${escapeHtml(c.whatsappMessage || '')}" placeholder="Hi Ayisha, I visited your portfolio..." class="hifi-input w-full px-4 py-2.5 rounded-xl text-sm"></div>
          <div><label class="block text-xs font-mono text-slate-300 mb-1.5">GitHub URL</label><input data-path="contact.githubUrl" value="${escapeHtml(c.githubUrl)}" class="hifi-input w-full px-4 py-2.5 rounded-xl text-sm font-mono"></div>
          <div><label class="block text-xs font-mono text-slate-300 mb-1.5">GitHub Display Label</label><input data-path="contact.githubLabel" value="${escapeHtml(c.githubLabel)}" class="hifi-input w-full px-4 py-2.5 rounded-xl text-sm font-mono"></div>
          <div><label class="block text-xs font-mono text-slate-300 mb-1.5">LinkedIn URL</label><input data-path="contact.linkedinUrl" value="${escapeHtml(c.linkedinUrl)}" class="hifi-input w-full px-4 py-2.5 rounded-xl text-sm font-mono"></div>
          <div><label class="block text-xs font-mono text-slate-300 mb-1.5">LinkedIn Display Label</label><input data-path="contact.linkedinLabel" value="${escapeHtml(c.linkedinLabel)}" class="hifi-input w-full px-4 py-2.5 rounded-xl text-sm font-mono"></div>
        </div>
        <div class="pt-4 border-t border-slate-500/20 space-y-3">
          <h3 class="text-sm font-display font-bold text-white">EmailJS Public Configuration</h3>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div><label class="block text-[11px] font-mono text-slate-400 mb-1">Service ID</label><input data-path="contact.emailjs.serviceId" value="${escapeHtml(ej.serviceId || '')}" class="hifi-input w-full px-3 py-2 rounded-xl text-xs font-mono"></div>
            <div><label class="block text-[11px] font-mono text-slate-400 mb-1">Template ID</label><input data-path="contact.emailjs.templateId" value="${escapeHtml(ej.templateId || '')}" class="hifi-input w-full px-3 py-2 rounded-xl text-xs font-mono"></div>
            <div><label class="block text-[11px] font-mono text-slate-400 mb-1">Public Key</label><input data-path="contact.emailjs.publicKey" value="${escapeHtml(ej.publicKey || '')}" class="hifi-input w-full px-3 py-2 rounded-xl text-xs font-mono"></div>
          </div>
        </div>
      </div>
    </div>

    <div class="glass-panel rounded-3xl overflow-hidden">
      <div class="accent-top-amber"></div>
      <div class="p-6 sm:p-8 space-y-4">
        <h2 class="text-xl font-display font-bold text-white">Backup &amp; Recovery</h2>
        <p class="text-xs text-slate-400">Export a local backup of your portfolio JSON, restore from a backup, or discard unsaved edits.</p>
        <div class="flex flex-wrap gap-3">
          <button type="button" onclick="exportJsonBackup()" class="btn-gradient-cyan px-4 py-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5"><i data-lucide="download" class="w-3.5 h-3.5"></i><span>Export JSON</span></button>
          <label class="btn-ghost-grad px-4 py-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
            <i data-lucide="upload" class="w-3.5 h-3.5"></i><span>Import JSON</span>
            <input type="file" accept="application/json" class="hidden" onchange="importJsonBackup(this.files[0])">
          </label>
          <button type="button" onclick="discardAndReload()" class="px-4 py-2.5 rounded-full border border-rose-500/40 text-rose-400 hover:bg-rose-500/15 text-xs font-semibold inline-flex items-center gap-1.5"><i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i><span>Discard Unsaved &amp; Reload</span></button>
        </div>
      </div>
    </div>
  `;
}

function renderCurrentTab() {
  const container = document.getElementById('tab-content');
  if (!container || !state.data) return;

  const renderers = {
    overview: renderOverview,
    profile: renderProfile,
    about: renderAbout,
    education: renderEducation,
    skills: renderSkills,
    projects: renderProjects,
    certifications: renderCertifications,
    contact: renderContact
  };
  container.innerHTML = (renderers[state.activeTab] || renderOverview)();

  container.querySelectorAll('[data-path]').forEach(el => {
    el.addEventListener('input', () => {
      const keys = el.getAttribute('data-path').split('.');
      let obj = state.data;
      for (let i = 0; i < keys.length - 1; i++) {
        obj[keys[i]] = obj[keys[i]] || {};
        obj = obj[keys[i]];
      }
      obj[keys[keys.length - 1]] = el.value;
      markDirty();
    });
  });

  document.querySelectorAll('.admin-tab').forEach(btn => {
    const active = btn.getAttribute('data-tab') === state.activeTab;
    btn.classList.toggle('active', active);
    btn.classList.toggle('text-slate-300', !active);
  });

  refreshIcons();
}

async function refreshBuildStatus() {
  await fetchLatestBuild();
  renderCurrentTab();
  showToast('Deployment status refreshed.');
}

function exportJsonBackup() {
  const blob = new Blob([JSON.stringify(state.data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('Backup JSON downloaded.');
}

async function importJsonBackup(file) {
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text());
    if (!parsed || typeof parsed !== 'object' || !parsed.profile) {
      throw new Error('Invalid portfolio JSON format.');
    }
    state.data = normalizePortfolioData(parsed);
    markDirty();
    renderCurrentTab();
    showToast(state.token ? 'Backup imported. Click Publish Live.' : 'Backup imported. Click Save Local Draft.');
  } catch (err) {
    showToast(`Import failed: ${err.message}`, true);
  }
}

async function discardAndReload() {
  if (!confirm('Discard all unsaved edits and queued files?')) return;
  try {
    localStorage.removeItem(DRAFT_KEY);
    await loadPortfolioData(false);
    await fetchLatestBuild();
    renderCurrentTab();
    setStatusBar('');
    showToast(state.token ? 'Reloaded latest data from GitHub.' : 'Reloaded latest live portfolio data.');
  } catch (err) {
    showToast(err.message, true);
  }
}

function switchLoginMode(mode) {
  state.loginModeTab = mode;
  const emailForm = document.getElementById('email-login-form');
  const tokenForm = document.getElementById('login-form');
  const emailBtn = document.getElementById('mode-email-btn');
  const tokenBtn = document.getElementById('mode-token-btn');

  const isEmail = mode === 'email';
  emailForm?.classList.toggle('hidden', !isEmail);
  tokenForm?.classList.toggle('hidden', isEmail);
  emailBtn?.classList.toggle('active', isEmail);
  emailBtn?.classList.toggle('text-slate-300', !isEmail);
  tokenBtn?.classList.toggle('active', !isEmail);
  tokenBtn?.classList.toggle('text-slate-300', isEmail);
  refreshIcons();
}

function showDashboard() {
  document.getElementById('login-view').classList.add('hidden');
  document.getElementById('dashboard-view').classList.remove('hidden');
  const userLabel = state.token
    ? `@${state.login} (Live)`
    : `${ADMIN_CONFIG.email} (Draft)`;
  document.getElementById('signed-in-user').textContent = userLabel;
  updatePublishButtonLabel();
  updateDirtyIndicator();
  renderCurrentTab();
}

function showLogin(errorMsg = '', targetForm = 'token') {
  document.getElementById('dashboard-view').classList.add('hidden');
  document.getElementById('login-view').classList.remove('hidden');
  const errId = targetForm === 'email' ? 'email-login-error' : 'login-error';
  const errEl = document.getElementById(errId);
  if (errEl) {
    if (errorMsg) {
      errEl.textContent = errorMsg;
      errEl.classList.remove('hidden');
    } else {
      errEl.classList.add('hidden');
    }
  }
  refreshIcons();
}

function logout() {
  sessionStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(DEMO_SESSION_KEY);
  localStorage.removeItem(LOCAL_KEY);
  Object.values(state.pendingUploads).forEach(u => {
    if (u.previewUrl?.startsWith('blob:')) URL.revokeObjectURL(u.previewUrl);
  });
  state.token = '';
  state.authMode = '';
  state.login = '';
  state.data = null;
  state.dataSha = null;
  state.pendingUploads = {};
  state.dirty = false;
  const tokIn = document.getElementById('token-input');
  const pwIn = document.getElementById('admin-password-input');
  if (tokIn) tokIn.value = '';
  if (pwIn) pwIn.value = '';
  showLogin('', 'email');
  showLogin('', 'token');
  showToast('Signed out.');
}

function toggleTheme() {
  const html = document.documentElement;
  if (html.classList.contains('dark')) {
    html.classList.remove('dark');
    localStorage.setItem('ayisha_portfolio_theme', 'light');
  } else {
    html.classList.add('dark');
    localStorage.setItem('ayisha_portfolio_theme', 'dark');
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  const savedTheme = localStorage.getItem('ayisha_portfolio_theme');
  if (savedTheme === 'light') {
    document.documentElement.classList.remove('dark');
  } else {
    document.documentElement.classList.add('dark');
  }
  refreshIcons();

  document.getElementById('login-theme-toggle')?.addEventListener('click', toggleTheme);
  document.getElementById('theme-toggle')?.addEventListener('click', toggleTheme);

  document.getElementById('mode-email-btn')?.addEventListener('click', () => switchLoginMode('email'));
  document.getElementById('mode-token-btn')?.addEventListener('click', () => switchLoginMode('token'));

  document.getElementById('toggle-password-visibility')?.addEventListener('click', () => {
    const input = document.getElementById('admin-password-input');
    input.type = input.type === 'password' ? 'text' : 'password';
  });

  document.getElementById('toggle-token-visibility')?.addEventListener('click', () => {
    const input = document.getElementById('token-input');
    input.type = input.type === 'password' ? 'text' : 'password';
  });

  document.querySelectorAll('.admin-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      state.activeTab = btn.getAttribute('data-tab');
      renderCurrentTab();
    });
  });

  document.getElementById('publish-btn')?.addEventListener('click', publishAllChanges);
  document.getElementById('logout-btn')?.addEventListener('click', logout);

  window.addEventListener('beforeunload', (e) => {
    if (state.dirty || Object.keys(state.pendingUploads).length > 0) {
      e.preventDefault();
      e.returnValue = '';
    }
  });

  // Email & Password Login (Dummy config editable in VS Code)
  document.getElementById('email-login-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('admin-email-input').value.trim().toLowerCase();
    const password = document.getElementById('admin-password-input').value;
    if (email !== ADMIN_CONFIG.email.toLowerCase() || password !== ADMIN_CONFIG.dummyPassword) {
      showLogin('Invalid email or password. Edit ADMIN_CONFIG in admin.js to change them.', 'email');
      return;
    }
    try {
      state.authMode = 'demo';
      state.token = '';
      state.login = ADMIN_CONFIG.email;
      sessionStorage.setItem(DEMO_SESSION_KEY, '1');
      await loadPortfolioData(true);
      showDashboard();
      showToast('Signed in (Draft Mode). Connect GitHub to publish live.');
    } catch (err) {
      showLogin(err.message || 'Could not load portfolio data.', 'email');
    }
  });

  // GitHub Token Login (Real owner-only live auth)
  document.getElementById('login-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const token = document.getElementById('token-input').value.trim();
    const remember = document.getElementById('remember-token').checked;
    const btn = document.getElementById('login-btn');
    if (!token) return;

    btn.disabled = true;
    showLogin('', 'token');
    try {
      await verifyOwnerToken(token);
      if (remember) {
        localStorage.setItem(LOCAL_KEY, token);
        sessionStorage.removeItem(SESSION_KEY);
      } else {
        sessionStorage.setItem(SESSION_KEY, token);
        localStorage.removeItem(LOCAL_KEY);
      }
      sessionStorage.removeItem(DEMO_SESSION_KEY);
      await loadPortfolioData(false);
      await fetchLatestBuild();
      showDashboard();
      showToast(`Welcome back, @${state.login}!`);
    } catch (err) {
      state.token = '';
      showLogin(err.message || 'Authentication failed.', 'token');
    } finally {
      btn.disabled = false;
    }
  });

  // Auto-restore active session
  const savedToken = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(LOCAL_KEY);
  if (savedToken) {
    try {
      await verifyOwnerToken(savedToken);
      await loadPortfolioData(false);
      await fetchLatestBuild();
      showDashboard();
      return;
    } catch {
      sessionStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(LOCAL_KEY);
      switchLoginMode('token');
      showLogin('Saved session expired or revoked. Please sign in again.', 'token');
      return;
    }
  }

  if (sessionStorage.getItem(DEMO_SESSION_KEY) === '1') {
    try {
      state.authMode = 'demo';
      state.token = '';
      state.login = ADMIN_CONFIG.email;
      await loadPortfolioData(true);
      showDashboard();
    } catch {
      sessionStorage.removeItem(DEMO_SESSION_KEY);
    }
  }
});
