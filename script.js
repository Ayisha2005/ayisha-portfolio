// High-Performance Interactive & Data-Driven Logic for Ayisha Parveen A Portfolio

// Default EmailJS Credentials (overridden cleanly if present in data/portfolio.json)
let EMAILJS_SERVICE_ID = "service_gwa0w4c";
let EMAILJS_TEMPLATE_ID = "template_2b49j5e";
let EMAILJS_PUBLIC_KEY = "0zFsSwyaOaKfKshHO";
let CURRENT_RESUME_URL = "Ayisha_Parveen_A_Resume.pdf";

// Dynamic typing roles reference so data/portfolio.json can update smoothly
let typingRoles = [
  "Aspiring Software Developer",
  "B.Tech CSBS Final Year Student",
  "Apollo Engineering College",
  "Problem Solver & Programmer"
];

// Global Mobile Menu Helpers
function openMobileMenu() {
  const mobileMenu = document.getElementById('mobile-menu');
  const openIcon = document.getElementById('mobile-menu-icon-open');
  const closeIcon = document.getElementById('mobile-menu-icon-close');

  if (!mobileMenu) return;
  mobileMenu.classList.remove('hidden');
  setTimeout(() => {
    mobileMenu.classList.remove('-translate-y-4', 'opacity-0', 'scale-95');
    mobileMenu.classList.add('translate-y-0', 'opacity-100', 'scale-100');
  }, 10);

  if (openIcon) openIcon.classList.add('hidden');
  if (closeIcon) closeIcon.classList.remove('hidden');
}

function closeMobileMenu() {
  const mobileMenu = document.getElementById('mobile-menu');
  const openIcon = document.getElementById('mobile-menu-icon-open');
  const closeIcon = document.getElementById('mobile-menu-icon-close');

  if (!mobileMenu) return;
  mobileMenu.classList.remove('translate-y-0', 'opacity-100', 'scale-100');
  mobileMenu.classList.add('-translate-y-4', 'opacity-0', 'scale-95');
  setTimeout(() => {
    mobileMenu.classList.add('hidden');
  }, 200);

  if (openIcon) openIcon.classList.remove('hidden');
  if (closeIcon) closeIcon.classList.add('hidden');
}

function toggleMobileMenu(e) {
  if (e) {
    e.stopPropagation();
  }
  const mobileMenu = document.getElementById('mobile-menu');
  if (!mobileMenu) return;

  if (mobileMenu.classList.contains('hidden') || mobileMenu.classList.contains('opacity-0')) {
    openMobileMenu();
  } else {
    closeMobileMenu();
  }
}

// Security Helpers (strict XSS & URL sanitization)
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
  if (raw.startsWith('#')) return raw;
  // Safe relative path (no protocol, no parent traversal, no leading double slash)
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(raw) && !raw.startsWith('//')) {
    if (raw.includes('..')) return '';
    return raw;
  }
  try {
    const parsed = new URL(raw);
    const allowed = allowMailTel
      ? ['https:', 'http:', 'mailto:', 'tel:']
      : ['https:', 'http:'];
    return allowed.includes(parsed.protocol) ? raw : '';
  } catch {
    return '';
  }
}

function appendVersion(url, version) {
  const safe = sanitizeUrl(url, false);
  if (!safe) return '';
  if (!version) return safe;
  const sep = safe.includes('?') ? '&' : '?';
  return `${safe}${sep}v=${encodeURIComponent(version)}`;
}

// Safe Theme Token Maps (avoids arbitrary Tailwind class injection)
const THEME_MAP = {
  indigo: {
    hover: '',
    top: 'accent-top-indigo',
    banner: 'banner-project-indigo',
    pillBg: 'bg-indigo-500/20 border border-indigo-400/35',
    pillKeep: 'keep-indigo-light',
    iconBg: 'bg-gradient-to-br from-indigo-500/25 to-violet-500/20 border border-indigo-400/30',
    iconText: 'text-indigo-400',
    bannerIconBg: 'bg-gradient-to-br from-indigo-500/35 to-violet-500/35 border border-indigo-300/40 shadow-md shadow-indigo-500/20',
    timelineDot: 'bg-gradient-to-tr from-indigo-600 to-violet-500',
    periodPill: 'bg-gradient-to-r from-indigo-500/20 to-violet-500/20 border border-indigo-400/30 text-indigo-400',
    taglineGrad: 'from-indigo-400 to-cyan-400',
    checkText: 'text-indigo-400',
    btn: 'btn-gradient-primary',
    certBg: 'bg-gradient-to-br from-purple-500/25 to-indigo-500/20 border border-purple-400/35',
    certText: 'text-purple-400'
  },
  cyan: {
    hover: 'grad-card-cyan',
    top: 'accent-top-cyan',
    banner: 'banner-project-cyan',
    pillBg: 'bg-cyan-500/20 border border-cyan-400/35',
    pillKeep: 'keep-cyan-light',
    iconBg: 'bg-gradient-to-br from-cyan-500/25 to-blue-500/20 border border-cyan-400/30',
    iconText: 'text-cyan-400',
    bannerIconBg: 'bg-gradient-to-br from-cyan-500/35 to-indigo-500/35 border border-cyan-300/40 shadow-md shadow-cyan-500/20',
    timelineDot: 'bg-gradient-to-tr from-cyan-600 to-blue-500',
    periodPill: 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border border-cyan-400/30 text-cyan-400',
    taglineGrad: 'from-cyan-400 to-indigo-400',
    checkText: 'text-cyan-400',
    btn: 'btn-gradient-cyan',
    certBg: 'bg-gradient-to-br from-cyan-500/25 to-blue-500/20 border border-cyan-400/35',
    certText: 'text-cyan-400'
  },
  emerald: {
    hover: 'grad-card-emerald',
    top: 'accent-top-emerald',
    banner: 'banner-project-emerald',
    pillBg: 'bg-emerald-500/20 border border-emerald-400/35',
    pillKeep: 'keep-emerald-light',
    iconBg: 'bg-gradient-to-br from-emerald-500/25 to-teal-500/20 border border-emerald-400/30',
    iconText: 'text-emerald-400',
    bannerIconBg: 'bg-gradient-to-br from-emerald-500/35 to-cyan-500/30 border border-emerald-300/40 shadow-md shadow-emerald-500/20',
    timelineDot: 'bg-gradient-to-tr from-emerald-600 to-teal-500',
    periodPill: 'bg-gradient-to-r from-emerald-500/20 to-teal-500/20 border border-emerald-400/30 text-emerald-400',
    taglineGrad: 'from-emerald-400 to-cyan-400',
    checkText: 'text-emerald-400',
    btn: 'btn-gradient-emerald',
    certBg: 'bg-gradient-to-br from-emerald-500/25 to-teal-500/20 border border-emerald-400/35',
    certText: 'text-emerald-400'
  },
  amber: {
    hover: 'grad-card-violet',
    top: 'accent-top-amber',
    banner: 'banner-project-amber',
    pillBg: 'bg-amber-500/20 border border-amber-400/35',
    pillKeep: 'keep-amber-light',
    iconBg: 'bg-gradient-to-br from-amber-500/25 to-pink-500/20 border border-amber-400/30',
    iconText: 'text-amber-400',
    bannerIconBg: 'bg-gradient-to-br from-amber-500/35 to-pink-500/30 border border-amber-300/40 shadow-md shadow-amber-500/20',
    timelineDot: 'bg-gradient-to-tr from-amber-600 to-orange-500',
    periodPill: 'bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-400/30 text-amber-400',
    taglineGrad: 'from-amber-400 to-pink-400',
    checkText: 'text-amber-400',
    btn: 'btn-gradient-amber',
    certBg: 'bg-gradient-to-br from-amber-500/25 to-pink-500/20 border border-amber-400/35',
    certText: 'text-amber-400'
  }
};

const DOT_MAP = {
  blue: 'from-blue-400 to-cyan-300',
  amber: 'from-amber-400 to-orange-400',
  cyan: 'from-cyan-400 to-blue-400',
  purple: 'from-purple-400 to-pink-400',
  orange: 'from-orange-400 to-amber-300',
  emerald: 'from-emerald-400 to-teal-300',
  indigo: 'from-indigo-400 to-violet-400',
  pink: 'from-pink-400 to-rose-400'
};

function getTheme(key) {
  return THEME_MAP[key] || THEME_MAP.indigo;
}

function setText(id, value) {
  const el = document.getElementById(id);
  if (el && value !== undefined && value !== null) {
    el.textContent = String(value);
  }
}

function setLink(id, url, allowMailTel = true) {
  const el = document.getElementById(id);
  const safe = sanitizeUrl(url, allowMailTel);
  if (el && safe) {
    el.setAttribute('href', safe);
  }
}

function safeIconName(icon, fallback) {
  const clean = String(icon ?? '').trim().toLowerCase();
  return /^[a-z0-9-]+$/.test(clean) ? clean : fallback;
}

function formatRichText(text, boldPhrase, cyanPhrase) {
  let out = escapeHtml(text || '');
  if (boldPhrase) {
    const safeBold = escapeHtml(boldPhrase);
    if (out.includes(safeBold)) {
      out = out.replace(safeBold, `<strong class="text-white font-semibold">${safeBold}</strong>`);
    }
  }
  if (cyanPhrase) {
    const safeCyan = escapeHtml(cyanPhrase);
    if (out.includes(safeCyan)) {
      out = out.replace(safeCyan, `<strong class="text-cyan-400">${safeCyan}</strong>`);
    }
  }
  return out;
}

// Render Portfolio from data/portfolio.json
function applyPortfolioData(data) {
  if (!data || typeof data !== 'object') return;

  // Profile & Hero
  const p = data.profile || {};
  if (p.name && p.title) {
    document.title = `${p.name} | ${p.title} Portfolio`;
  }
  setText('brand-initials', p.initials || 'AP');
  setText('brand-name', p.name);
  setText('brand-title', p.title);
  setText('hero-greeting', p.heroGreeting || "Hi, I'm");
  setText('hero-name', p.name);
  setText('hero-card-name', p.name);
  setText('hero-card-college', p.college);
  setText('footer-name', p.name);
  setText('footer-title', p.title);
  setText('footer-college', p.college);

  const badgeEl = document.getElementById('hero-badge');
  if (badgeEl) {
    if (p.showBadge === false || !p.badgeText) {
      badgeEl.classList.add('hidden');
    } else {
      badgeEl.classList.remove('hidden');
      setText('hero-badge-text', p.badgeText);
    }
  }

  const bioEl = document.getElementById('hero-bio');
  if (bioEl && p.heroBio) {
    bioEl.innerHTML = formatRichText(p.heroBio, p.degree, p.college);
  }

  if (Array.isArray(p.typingRoles) && p.typingRoles.length > 0) {
    typingRoles = p.typingRoles.map(r => String(r)).filter(Boolean);
  }

  if (p.imageUrl) {
    const photoSrc = appendVersion(p.imageUrl, p.imageVersion);
    if (photoSrc) {
      ['hero-photo', 'about-photo', 'footer-photo'].forEach(id => {
        const img = document.getElementById(id);
        if (img) {
          img.setAttribute('src', photoSrc);
          if (p.name) img.setAttribute('alt', p.name);
        }
      });
    }
  }

  if (p.resumeUrl) {
    CURRENT_RESUME_URL = sanitizeUrl(p.resumeUrl, false) || CURRENT_RESUME_URL;
    const resumeHref = appendVersion(CURRENT_RESUME_URL, p.resumeVersion);
    const filename = CURRENT_RESUME_URL.split('/').pop() || 'Ayisha_Parveen_A_Resume.pdf';
    ['header-resume-btn', 'mobile-resume-btn', 'hero-resume-btn'].forEach(id => {
      const a = document.getElementById(id);
      if (a && resumeHref) {
        a.setAttribute('href', resumeHref);
        a.setAttribute('download', filename);
      }
    });
  }
  if (p.resumeButtonText) {
    setText('header-resume-text', p.resumeButtonText);
    setText('hero-resume-text', p.resumeButtonText);
    setText('mobile-resume-text', `Download ${p.resumeButtonText}`);
  }

  const copyrightEl = document.getElementById('footer-copyright');
  if (copyrightEl && p.name) {
    const yr = escapeHtml(p.copyrightYear || '2026');
    copyrightEl.innerHTML = `© ${yr} ${escapeHtml(p.name)}.<br>All rights reserved.`;
  }

  // About
  const about = data.about || {};
  setText('about-badge', about.badge);
  setText('about-heading', about.heading);
  setText('about-photo-caption', about.photoCaption);
  setText('about-overview-heading', about.overviewHeading);
  setText('about-highlight', about.highlightText);

  const aboutParas = document.getElementById('about-paragraphs');
  if (aboutParas && Array.isArray(about.paragraphs) && about.paragraphs.length > 0) {
    aboutParas.innerHTML = about.paragraphs.map((para, idx) => {
      const html = idx === 0 && p.degree && p.college
        ? formatRichText(para, `Final Year ${p.degree} student at ${p.college}`, '')
        : escapeHtml(para);
      return `<p class="text-slate-300 text-base sm:text-lg leading-relaxed">${html}</p>`;
    }).join('');
  }

  const aboutCards = document.getElementById('about-cards-grid');
  if (aboutCards && Array.isArray(about.cards) && about.cards.length > 0) {
    aboutCards.innerHTML = about.cards.map(card => {
      const t = getTheme(card.theme);
      return `
        <div class="glass-panel grad-card ${t.hover} rounded-2xl overflow-hidden">
          <div class="${t.top}"></div>
          <div class="p-5">
            <div class="text-lg font-bold font-display text-white">${escapeHtml(card.title)}</div>
            <div class="text-xs text-slate-400 font-mono mt-1">${escapeHtml(card.subtitle)}</div>
          </div>
        </div>`;
    }).join('');
  }

  // Education
  const edu = data.education || {};
  setText('education-badge', edu.badge);
  setText('education-heading', edu.heading);
  const eduTimeline = document.getElementById('education-timeline');
  if (eduTimeline && Array.isArray(edu.items) && edu.items.length > 0) {
    eduTimeline.innerHTML = edu.items.map((item, idx) => {
      const t = getTheme(item.theme);
      const icon = safeIconName(item.icon, 'graduation-cap');
      const titleClass = idx === 0 ? 'text-2xl' : 'text-xl';
      const instHtml = item.institution
        ? `<div class="text-base font-semibold bg-gradient-to-r ${t.taglineGrad} bg-clip-text text-transparent">${escapeHtml(item.institution)}</div>`
        : '';
      return `
        <div class="relative">
          <div class="timeline-dot-ring absolute -left-[44px] sm:-left-[60px] top-6 w-7 h-7 sm:w-9 sm:h-9 rounded-full ${t.timelineDot} flex items-center justify-center text-white keep-light">
            <i data-lucide="${icon}" class="w-3.5 h-3.5 sm:w-4 sm:h-4"></i>
          </div>
          <div class="glass-panel grad-card ${t.hover} rounded-3xl overflow-hidden">
            <div class="${t.top}"></div>
            <div class="p-7 sm:p-9 space-y-3">
              <span class="inline-block px-3.5 py-1 rounded-full ${t.periodPill} text-xs font-mono font-semibold">${escapeHtml(item.period)}</span>
              <h3 class="${titleClass} font-bold font-display text-white">${escapeHtml(item.degree)}</h3>
              ${instHtml}
            </div>
          </div>
        </div>`;
    }).join('');
  }

  // Skills
  const skills = data.skills || {};
  setText('skills-badge', skills.badge);
  setText('skills-heading', skills.heading);
  const skillsGrid = document.getElementById('skills-grid');
  if (skillsGrid && Array.isArray(skills.categories) && skills.categories.length > 0) {
    skillsGrid.innerHTML = skills.categories.map(cat => {
      const t = getTheme(cat.theme);
      const icon = safeIconName(cat.icon, 'code-2');
      const itemsHtml = (Array.isArray(cat.items) ? cat.items : []).map(item => {
        const name = typeof item === 'string' ? item : (item?.name || '');
        const dotKey = typeof item === 'object' ? (item?.dot || '') : '';
        if (dotKey && DOT_MAP[dotKey]) {
          return `<div class="skill-pill flex items-center justify-between p-3.5 rounded-2xl"><span class="text-sm font-semibold text-slate-100 flex items-center gap-2.5"><span class="w-2.5 h-2.5 rounded-full bg-gradient-to-tr ${DOT_MAP[dotKey]}"></span> ${escapeHtml(name)}</span></div>`;
        }
        return `<div class="skill-pill p-3 rounded-2xl text-xs text-slate-200 font-medium">${escapeHtml(name)}</div>`;
      }).join('');
      return `
        <div class="glass-panel grad-card ${t.hover} rounded-3xl overflow-hidden">
          <div class="${t.top}"></div>
          <div class="p-7 space-y-5">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl ${t.iconBg} flex items-center justify-center ${t.iconText}">
                <i data-lucide="${icon}" class="w-5 h-5"></i>
              </div>
              <h3 class="text-lg font-bold font-display text-white">${escapeHtml(cat.title)}</h3>
            </div>
            <div class="space-y-2.5">${itemsHtml}</div>
          </div>
        </div>`;
    }).join('');
  }

  // Projects
  const proj = data.projects || {};
  setText('projects-badge', proj.badge);
  setText('projects-heading', proj.heading);
  setText('projects-subtitle', proj.subtitle);
  const noteWrap = document.getElementById('projects-note-wrap');
  if (noteWrap) {
    if (proj.footerNote) {
      noteWrap.classList.remove('hidden');
      setText('projects-footer-note', proj.footerNote);
    } else {
      noteWrap.classList.add('hidden');
    }
  }
  const projGrid = document.getElementById('projects-grid');
  if (projGrid && Array.isArray(proj.items) && proj.items.length > 0) {
    projGrid.innerHTML = proj.items.map(item => {
      const t = getTheme(item.theme);
      const icon = safeIconName(item.icon, 'folder-git-2');
      const liveUrl = sanitizeUrl(item.liveUrl, false);
      const repoUrl = sanitizeUrl(item.repoUrl, false);
      const coverUrl = sanitizeUrl(item.imageUrl, false);
      const bannerCoverHtml = coverUrl
        ? `<img src="${escapeHtml(coverUrl)}" alt="${escapeHtml(item.title)}" loading="lazy" class="project-cover-img">`
        : '';
      const highlightsHtml = (Array.isArray(item.highlights) ? item.highlights : [])
        .filter(Boolean)
        .map(h => `
          <li class="flex items-start gap-2.5">
            <i data-lucide="check-circle-2" class="w-4 h-4 ${t.checkText} flex-shrink-0 mt-0.5"></i>
            <span>${escapeHtml(h)}</span>
          </li>`).join('');
      const tagsHtml = (Array.isArray(item.tags) ? item.tags : [])
        .filter(Boolean)
        .map(tag => `<span class="skill-pill px-3 py-1 rounded-full text-slate-300 text-[11px] font-mono">${escapeHtml(tag)}</span>`)
        .join('');
      const repoBtn = repoUrl
        ? `<a href="${escapeHtml(repoUrl)}" target="_blank" rel="noopener noreferrer" class="btn-ghost-grad inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold"><span>Code</span><i data-lucide="github" class="w-3.5 h-3.5"></i></a>`
        : '';
      const liveBtn = liveUrl
        ? `<a href="${escapeHtml(liveUrl)}" target="_blank" rel="noopener noreferrer" class="${t.btn} inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold"><span>Visit Live Site</span><i data-lucide="external-link" class="w-3.5 h-3.5"></i></a>`
        : '';
      const statusHtml = item.status
        ? `<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/35 keep-emerald-light text-[11px] font-mono"><span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>${escapeHtml(item.status)}</span>`
        : '';
      return `
        <article class="glass-panel grad-card ${t.hover} rounded-3xl overflow-hidden flex flex-col">
          <div class="${t.top}"></div>
          <div class="h-44 banner-grid ${t.banner} p-6 flex flex-col justify-between relative overflow-hidden">
            ${bannerCoverHtml}
            <div class="flex items-center justify-between gap-3 relative z-10">
              <span class="px-3 py-1 rounded-full ${t.pillBg} ${t.pillKeep} text-[11px] font-mono uppercase tracking-wider">${escapeHtml(item.category || 'Project')}</span>
              ${statusHtml}
            </div>
            <div class="flex items-center gap-4 relative z-10">
              <div class="w-12 h-12 rounded-2xl ${t.bannerIconBg} flex items-center justify-center ${t.pillKeep} flex-shrink-0">
                <i data-lucide="${icon}" class="w-6 h-6"></i>
              </div>
              <div class="min-w-0">
                <div class="font-display font-bold keep-light text-lg truncate">${escapeHtml(item.bannerTitle || item.title)}</div>
                <div class="text-xs font-mono ${t.pillKeep} truncate">${escapeHtml(item.bannerSubtitle || item.domain || '')}</div>
              </div>
            </div>
          </div>
          <div class="p-7 sm:p-8 flex flex-col flex-grow space-y-5">
            <div class="space-y-2">
              <h3 class="text-2xl font-bold font-display text-white">${escapeHtml(item.title)}</h3>
              ${item.tagline ? `<p class="text-xs font-mono bg-gradient-to-r ${t.taglineGrad} bg-clip-text text-transparent font-semibold">${escapeHtml(item.tagline)}</p>` : ''}
              <p class="text-slate-300 text-sm leading-relaxed pt-1">${escapeHtml(item.description)}</p>
            </div>
            ${highlightsHtml ? `<ul class="space-y-2.5 text-xs sm:text-sm text-slate-300">${highlightsHtml}</ul>` : ''}
            ${tagsHtml ? `<div class="flex flex-wrap gap-2 pt-1">${tagsHtml}</div>` : ''}
            <div class="pt-4 mt-auto border-t border-slate-500/20 flex flex-wrap items-center justify-between gap-3">
              <span class="text-[11px] font-mono text-slate-400 truncate">${escapeHtml(item.domain || '')}</span>
              <div class="flex items-center gap-2">${repoBtn}${liveBtn}</div>
            </div>
          </div>
        </article>`;
    }).join('');
  }

  // Certifications
  const certs = data.certifications || {};
  setText('certifications-badge', certs.badge);
  setText('certifications-heading', certs.heading);
  setText('certifications-subtitle', certs.subtitle);
  const certsGrid = document.getElementById('certifications-grid');
  if (certsGrid && Array.isArray(certs.items) && certs.items.length > 0) {
    certsGrid.innerHTML = certs.items.map(item => {
      const t = getTheme(item.theme);
      const fileUrl = sanitizeUrl(item.fileUrl, false);
      const credUrl = sanitizeUrl(item.credentialUrl, false);
      const isImageFile = fileUrl && /\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(fileUrl);
      const visualHtml = isImageFile
        ? `<img src="${escapeHtml(fileUrl)}" alt="${escapeHtml(item.title)}" loading="lazy" class="cert-thumb">`
        : `<div class="w-14 h-14 rounded-2xl ${t.certBg} flex items-center justify-center mx-auto text-2xl">${escapeHtml(item.emoji || '🏆')}</div>`;
      const metaParts = [item.issuer, item.date].filter(Boolean).map(escapeHtml).join(' • ');
      const actions = [];
      if (fileUrl) {
        actions.push(`<a href="${escapeHtml(fileUrl)}" target="_blank" rel="noopener noreferrer" class="${t.btn} inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold"><i data-lucide="file-text" class="w-3.5 h-3.5"></i><span>View Certificate</span></a>`);
      }
      if (credUrl) {
        actions.push(`<a href="${escapeHtml(credUrl)}" target="_blank" rel="noopener noreferrer" class="btn-ghost-grad inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold"><i data-lucide="external-link" class="w-3.5 h-3.5"></i><span>Verify</span></a>`);
      }
      return `
        <div class="glass-panel grad-card ${t.hover} rounded-3xl overflow-hidden text-center flex flex-col">
          <div class="${t.top}"></div>
          <div class="p-8 space-y-4 flex flex-col flex-grow justify-between">
            <div class="space-y-4">
              ${visualHtml}
              <div class="text-lg font-bold text-white">${escapeHtml(item.title)}</div>
              <div class="text-xs ${t.certText} font-mono">${escapeHtml(item.subtitle || metaParts)}</div>
              ${item.subtitle && metaParts ? `<div class="text-[11px] text-slate-400 font-mono">${metaParts}</div>` : ''}
            </div>
            ${actions.length ? `<div class="flex flex-wrap items-center justify-center gap-2 pt-2">${actions.join('')}</div>` : ''}
          </div>
        </div>`;
    }).join('');
  }

  // Contact & Socials
  const c = data.contact || {};
  setText('contact-badge', c.badge);
  setText('contact-heading', c.heading);
  if (c.email) {
    setLink('hero-email-link', `mailto:${c.email}`);
    setLink('footer-email-link', `mailto:${c.email}`);
    setLink('contact-email-card', `mailto:${c.email}`);
    setText('contact-email-text', c.email);
  }
  if (c.phone) {
    const cleanPhone = String(c.phone).replace(/[^\d+]/g, '');
    setLink('contact-phone-card', `tel:${cleanPhone}`);
    setText('contact-phone-text', c.phone);
  }
  const waRaw = String(c.whatsappNumber || c.phone || '').replace(/[^\d]/g, '');
  if (waRaw) {
    const waMsg = c.whatsappMessage || 'Hi Ayisha, I visited your portfolio and would like to connect!';
    const waUrl = `https://wa.me/${waRaw}?text=${encodeURIComponent(waMsg)}`;
    ['hero-whatsapp-link', 'contact-whatsapp-card', 'footer-whatsapp-link', 'whatsapp-fab'].forEach(id => {
      setLink(id, waUrl, false);
    });
    if (c.phone) {
      setText('contact-whatsapp-text', c.phone);
    }
  }
  if (c.githubUrl) {
    setLink('hero-github-link', c.githubUrl, false);
    setLink('footer-github-link', c.githubUrl, false);
    setLink('contact-github-card', c.githubUrl, false);
    setText('contact-github-text', c.githubLabel || c.githubUrl.replace(/^https?:\/\//, ''));
  }
  if (c.linkedinUrl) {
    setLink('hero-linkedin-link', c.linkedinUrl, false);
    setLink('footer-linkedin-link', c.linkedinUrl, false);
    setLink('contact-linkedin-card', c.linkedinUrl, false);
    setText('contact-linkedin-text', c.linkedinLabel || c.linkedinUrl.replace(/^https?:\/\//, ''));
  }
  if (c.emailjs && typeof c.emailjs === 'object') {
    if (c.emailjs.serviceId) EMAILJS_SERVICE_ID = String(c.emailjs.serviceId);
    if (c.emailjs.templateId) EMAILJS_TEMPLATE_ID = String(c.emailjs.templateId);
    if (c.emailjs.publicKey) {
      EMAILJS_PUBLIC_KEY = String(c.emailjs.publicKey);
      if (typeof emailjs !== 'undefined') {
        try { emailjs.init(EMAILJS_PUBLIC_KEY); } catch {}
      }
    }
  }

  // Re-initialize Lucide Icons for newly rendered elements
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }
}

document.addEventListener('DOMContentLoaded', () => {

  // 1. Initialize Lucide Icons
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // 2. Initialize EmailJS
  if (typeof emailjs !== 'undefined') {
    try {
      emailjs.init(EMAILJS_PUBLIC_KEY);
    } catch (e) {
      console.error("EmailJS Init Error:", e);
    }
  }

  // 3. Load Latest Portfolio Data (non-blocking; timestamp bypasses stale 10-min CDN cache)
  fetch(`data/portfolio.json?t=${Date.now()}`, { cache: 'no-cache' })
    .then(res => (res.ok ? res.json() : null))
    .then(data => {
      if (data) applyPortfolioData(data);
    })
    .catch(() => {
      // Silently keep static fallback when opened via file:// or offline
    });

  // 4. Dynamic Typing Animation
  const typingElement = document.getElementById('typing-text');
  if (typingElement) {
    let roleIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    function typeEffect() {
      if (!typingRoles.length) return;
      roleIndex = roleIndex % typingRoles.length;
      const currentRole = typingRoles[roleIndex];
      if (isDeleting) {
        typingElement.textContent = currentRole.substring(0, charIndex - 1);
        charIndex--;
      } else {
        typingElement.textContent = currentRole.substring(0, charIndex + 1);
        charIndex++;
      }

      let typeSpeed = isDeleting ? 40 : 80;

      if (!isDeleting && charIndex >= currentRole.length) {
        typeSpeed = 2200;
        isDeleting = true;
      } else if (isDeleting && charIndex <= 0) {
        isDeleting = false;
        roleIndex = (roleIndex + 1) % typingRoles.length;
        typeSpeed = 400;
      }

      setTimeout(typeEffect, typeSpeed);
    }

    typeEffect();
  }

  // 5. Lightweight Passive Scroll Progress & ScrollSpy
  const scrollProgress = document.getElementById('scroll-progress');
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  let isTicking = false;
  window.addEventListener('scroll', () => {
    if (!isTicking) {
      window.requestAnimationFrame(() => {
        const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = totalHeight > 0 ? (window.scrollY / totalHeight) * 100 : 0;
        if (scrollProgress) {
          scrollProgress.style.width = `${progress}%`;
        }

        let currentSection = '';
        sections.forEach(section => {
          const sectionTop = section.offsetTop - 140;
          const sectionHeight = section.offsetHeight;
          if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
            currentSection = section.getAttribute('id');
          }
        });

        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('data-section') === currentSection) {
            link.classList.add('active');
          }
        });

        isTicking = false;
      });
      isTicking = true;
    }
  }, { passive: true });

  // 6. Theme Toggle Switch
  const themeToggleBtn = document.getElementById('theme-toggle');
  const htmlElement = document.documentElement;

  const savedTheme = localStorage.getItem('ayisha_portfolio_theme');
  if (savedTheme === 'light') {
    htmlElement.classList.remove('dark');
  } else {
    htmlElement.classList.add('dark');
  }

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      if (htmlElement.classList.contains('dark')) {
        htmlElement.classList.remove('dark');
        localStorage.setItem('ayisha_portfolio_theme', 'light');
        showToast('Switched to Light Theme ☀️');
      } else {
        htmlElement.classList.add('dark');
        localStorage.setItem('ayisha_portfolio_theme', 'dark');
        showToast('Switched to Dark Theme 🌙');
      }
    });
  }

  // 7. Outside Click Safety for Mobile Menu
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  if (mobileMenuBtn && mobileMenu) {
    document.addEventListener('click', (e) => {
      if (!mobileMenu.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
        if (!mobileMenu.classList.contains('hidden')) {
          closeMobileMenu();
        }
      }
    });
  }

});

// Global Helpers
function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Download PDF Resume Helper
function downloadResume() {
  if (typeof confetti === 'function') {
    confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
  }

  showToast('Downloading Resume PDF... 📄');

  const link = document.createElement('a');
  link.href = CURRENT_RESUME_URL;
  link.download = CURRENT_RESUME_URL.split('/').pop() || 'Ayisha_Parveen_A_Resume.pdf';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

let lastSubmissionTime = 0;

async function handleContactSubmit(event) {
  event.preventDefault();
  
  const nameInput = document.getElementById('form-name');
  const emailInput = document.getElementById('form-email');
  const subjectInput = document.getElementById('form-subject');
  const messageInput = document.getElementById('form-message');
  
  const submitBtn = document.getElementById('contact-submit-btn');
  const btnText = document.getElementById('submit-btn-text');
  const btnIcon = document.getElementById('submit-btn-icon');

  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const subject = subjectInput?.value.trim() || 'Portfolio Inquiry';
  const message = messageInput.value.trim();

  // 1. Client Validation
  if (!name || name.length < 2) {
    showToast('Please enter your name.');
    nameInput.focus();
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    showToast('Please enter a valid email address.');
    emailInput.focus();
    return;
  }

  if (!message || message.length < 5) {
    showToast('Please enter a message (at least 5 characters).');
    messageInput.focus();
    return;
  }

  // 2. Anti-Spam Rate Limiting (10s cooldown)
  const now = Date.now();
  if (now - lastSubmissionTime < 10000) {
    const secondsRemaining = Math.ceil((10000 - (now - lastSubmissionTime)) / 1000);
    showToast(`Please wait ${secondsRemaining}s before sending another message.`);
    return;
  }

  // 3. UI Loading State
  if (submitBtn) submitBtn.disabled = true;
  if (btnText) btnText.textContent = 'Sending Message...';
  if (btnIcon) {
    btnIcon.outerHTML = '<svg id="submit-btn-icon" class="w-4 h-4 animate-spin text-white" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>';
  }

  const templateParams = {
    from_name: name,
    from_email: email,
    reply_to: email,
    subject: subject,
    message: message,
    name: name,
    email: email
  };

  try {
    let emailjsResult = null;

    if (typeof emailjs !== 'undefined') {
      emailjsResult = await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams, EMAILJS_PUBLIC_KEY);
    } else {
      throw new Error("EmailJS SDK is not loaded.");
    }

    // Save copy to local server API log as backup
    fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, subject, message }),
    }).catch(() => {});

    lastSubmissionTime = Date.now();

    // Success Feedback
    if (typeof confetti === 'function') {
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
    }

    showToast('Message sent successfully!');
    document.getElementById('contact-form').reset();

  } catch (err) {
    const errorDetails = err?.text || err?.message || JSON.stringify(err);
    console.error("EmailJS Transmission Error:", errorDetails);
    showToast(`Failed to send email: ${errorDetails}`);
  } finally {
    if (submitBtn) submitBtn.disabled = false;
    if (btnText) btnText.textContent = 'Send Message';
    const currentSpinner = document.getElementById('submit-btn-icon');
    if (currentSpinner) {
      currentSpinner.outerHTML = '<i data-lucide="send" class="w-4 h-4" id="submit-btn-icon"></i>';
      if (typeof lucide !== 'undefined') lucide.createIcons();
    }
  }
}

function showToast(message) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'glass-panel rounded-2xl px-5 py-3.5 border border-indigo-500/40 bg-slate-900/95 text-white text-xs font-semibold shadow-md flex items-center gap-2.5 pointer-events-auto transition-all duration-200 transform translate-y-2 opacity-0';
  toast.innerHTML = `
    <span class="w-2.5 h-2.5 rounded-full bg-cyan-400"></span>
    <span>${escapeHtml(message)}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.remove('translate-y-2', 'opacity-0');
  }, 50);

  setTimeout(() => {
    toast.classList.add('translate-y-2', 'opacity-0');
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 200);
  }, 3500);
}
