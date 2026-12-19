'use strict';
// 이벤트 → 상태 변경 → render 함수 → DOM 업데이트의 흐름으로 구성합니다.
const GITHUB_USER = 'mickey6339';
const API_URL = `https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=100`;
const CACHE_KEY = `portfolio-repos-${GITHUB_USER}-v1`;
const CACHE_TTL = 10 * 60 * 1000;
const state = { theme: 'light', menuOpen: false, projectFilter: 'all', projects: { status: 'loading', items: [], error: '' }, form: { values: { name: '', email: '', message: '' }, errors: {}, submitted: false } };
const $ = (selector) => document.querySelector(selector);
const header = $('#site-header');
const themeButton = $('#theme-toggle');
const menuButton = $('#menu-toggle');
const menu = $('#nav-menu');
const projectGrid = $('#projects-grid');
const projectStatus = $('#projects-status');
const retryButton = $('#retry-projects');
const topButton = $('#back-to-top');
const form = $('#contact-form');
const fields = ['name', 'email', 'message'];
const storageGet = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
const storageSet = (key, value) => { try { localStorage.setItem(key, value); } catch { /* 저장이 제한되어도 현재 화면은 동작합니다. */ } };

const renderTheme = () => {
  document.documentElement.dataset.theme = state.theme;
  const dark = state.theme === 'dark';
  themeButton.setAttribute('aria-pressed', String(dark));
  themeButton.setAttribute('aria-label', dark ? '라이트 모드 켜기' : '다크 모드 켜기');
  $('#theme-icon').textContent = dark ? '☀' : '☾';
};
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
const savedTheme = storageGet('portfolio-theme');
let manualTheme = savedTheme === 'dark' || savedTheme === 'light';
state.theme = manualTheme ? savedTheme : systemTheme.matches ? 'dark' : 'light';
renderTheme();
systemTheme.addEventListener('change', (event) => {
  if (!manualTheme) { state.theme = event.matches ? 'dark' : 'light'; renderTheme(); }
});
themeButton.addEventListener('click', () => {
  manualTheme = true;
  state.theme = state.theme === 'light' ? 'dark' : 'light';
  storageSet('portfolio-theme', state.theme);
  renderTheme();
});
const renderMenu = () => {
  menu.classList.toggle('active', state.menuOpen);
  menuButton.classList.toggle('active', state.menuOpen);
  menuButton.setAttribute('aria-expanded', String(state.menuOpen));
  menuButton.setAttribute('aria-label', state.menuOpen ? '메뉴 닫기' : '메뉴 열기');
};
menuButton.addEventListener('click', () => { state.menuOpen = !state.menuOpen; renderMenu(); });
document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && state.menuOpen) { state.menuOpen = false; renderMenu(); menuButton.focus(); } });
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const typingText = $('#typing-text');
const fullGreeting = typingText.textContent;
let typingTimer;
const stopTyping = () => { clearTimeout(typingTimer); typingText.textContent = fullGreeting; typingText.parentElement.classList.remove('typing'); };
if (!reducedMotion.matches) {
  typingText.textContent = '';
  typingText.parentElement.classList.add('typing');
  let position = 0;
  const typeNext = () => {
    if (reducedMotion.matches) { stopTyping(); return; }
    typingText.textContent = fullGreeting.slice(0, ++position);
    if (position < fullGreeting.length) typingTimer = setTimeout(typeNext, 100);
    else typingText.parentElement.classList.remove('typing');
  };
  typingTimer = setTimeout(typeNext, 300);
}
reducedMotion.addEventListener('change', (event) => { if (event.matches) stopTyping(); });
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const target = document.getElementById(link.getAttribute('href').slice(1));
    if (!target) return;
    event.preventDefault();
    state.menuOpen = false;
    renderMenu();
    target.scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    history.replaceState(null, '', link.getAttribute('href'));
  });
});
const renderScroll = () => {
  header.classList.toggle('scrolled', window.scrollY >= 60);
  topButton.hidden = window.scrollY < 300;
};
window.addEventListener('scroll', renderScroll, { passive: true });
topButton.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'instant' : 'smooth' }));
renderScroll();
if ('IntersectionObserver' in window && !reducedMotion.matches) {
  document.documentElement.classList.add('js-reveal');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
    });
  }, { threshold: 0.2 });
  document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));
}

const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const safeRepoURL = (url) => { try { const parsed = new URL(url); return parsed.protocol === 'https:' && parsed.hostname === 'github.com' ? parsed.href : `https://github.com/${GITHUB_USER}`; } catch { return `https://github.com/${GITHUB_USER}`; } };
const renderProjects = () => {
  const { status, items, error } = state.projects;
  const filterBar = $('#project-filters');
  filterBar.hidden = status !== 'success';
  if (status === 'success') {
    const languages = [...new Set(items.map((repo) => repo.language || '기타'))];
    filterBar.replaceChildren(...['all', ...languages].map((language) => {
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'filter-button'; button.dataset.language = language;
      button.textContent = language === 'all' ? '전체' : language;
      button.setAttribute('aria-pressed', String(state.projectFilter === language));
      return button;
    }));
  }
  projectGrid.setAttribute('aria-busy', String(status === 'loading'));
  projectStatus.classList.remove('error');
  projectStatus.hidden = false;
  retryButton.hidden = status !== 'error';
  if (status === 'loading') { projectGrid.innerHTML = ''; projectStatus.innerHTML = '<span class="spinner" aria-hidden="true"></span> 프로젝트를 불러오는 중입니다.'; return; }
  if (status === 'error') { projectGrid.innerHTML = ''; projectStatus.classList.add('error'); projectStatus.textContent = `프로젝트를 불러올 수 없습니다. ${error}`; return; }
  if (status === 'empty') { projectGrid.innerHTML = ''; projectStatus.textContent = '표시할 프로젝트가 없습니다.'; return; }
  const visibleItems = items.filter((repo) => state.projectFilter === 'all' || (repo.language || '기타') === state.projectFilter);
  if (!visibleItems.length) { projectGrid.innerHTML = ''; projectStatus.textContent = '선택한 언어의 프로젝트가 없습니다.'; return; }
  projectStatus.hidden = true;
  projectGrid.innerHTML = visibleItems.map(({ name, description, html_url: url, language, stargazers_count: stars, updated_at: updated }) => `<article class="project-card"><p class="eyebrow">GITHUB PROJECT</p><h3>${escapeHTML(name)}</h3><p>${escapeHTML(description || '배움과 도전의 과정이 담긴 저장소입니다. GitHub에서 코드와 기록을 살펴보세요.')}</p><a class="repo-link" href="${escapeHTML(safeRepoURL(url))}" target="_blank" rel="noopener noreferrer">저장소 살펴보기<span class="sr-context"> · ${escapeHTML(name)}</span></a><div class="repo-meta"><span>${escapeHTML(language || '학습 기록')}</span><span>별 ${Number(stars) || 0}</span><span>업데이트 ${Number.isNaN(Date.parse(updated)) ? '정보 없음' : new Date(updated).toLocaleDateString('ko-KR')}</span></div></article>`).join('');
};
$('#project-filters').addEventListener('click', (event) => {
  const button = event.target.closest('button[data-language]');
  if (!button) return;
  state.projectFilter = button.dataset.language;
  renderProjects();
  [...$('#project-filters').querySelectorAll('button')].find((item) => item.dataset.language === state.projectFilter)?.focus({ preventScroll: true });
});
let requestInFlight = false;
const loadProjects = async ({ force = false } = {}) => {
  if (requestInFlight) return;
  requestInFlight = true;
  state.projects = { status: 'loading', items: [], error: '' };
  state.projectFilter = 'all';
  renderProjects();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    let repos;
    if (!force) {
      try { const cached = JSON.parse(storageGet(CACHE_KEY)); if (cached && Date.now() - cached.savedAt < CACHE_TTL && Array.isArray(cached.items)) repos = cached.items; } catch { /* 잘못된 캐시는 새로 요청합니다. */ }
    }
    if (!repos) {
      const response = await fetch(API_URL, { signal: controller.signal, headers: { Accept: 'application/vnd.github+json' } });
      if (!response.ok) throw new Error(response.status === 403 || response.status === 429 ? 'GitHub 요청 제한에 도달했을 수 있습니다. 잠시 후 다시 시도해 주세요.' : `서버 응답 오류 (${response.status})입니다.`);
      repos = await response.json();
      if (!Array.isArray(repos)) throw new Error('저장소 목록 형식이 올바르지 않습니다.');
      storageSet(CACHE_KEY, JSON.stringify({ savedAt: Date.now(), items: repos }));
    }
    const items = repos.filter((repo) => repo && !repo.private && typeof repo.name === 'string').slice(0, 6);
    state.projects = { status: items.length ? 'success' : 'empty', items, error: '' };
  } catch (error) {
    state.projects = { status: 'error', items: [], error: error.name === 'AbortError' ? '요청 시간이 초과되었습니다. 연결을 확인해 주세요.' : error.message || '인터넷 연결을 확인해 주세요.' };
  } finally {
    clearTimeout(timeout);
    requestInFlight = false;
    renderProjects();
  }
};
retryButton.addEventListener('click', () => loadProjects({ force: true }));
loadProjects();

const validateField = (field) => {
  const value = state.form.values[field].trim();
  if (!value) return { name: '이름을 입력해 주세요.', email: '이메일을 입력해 주세요.', message: '메시지를 입력해 주세요.' }[field];
  if (field === 'name') {
    const letters = value.match(/\p{L}/gu) || [];
    if (letters.length < 2 || value.length > 80) return '이름은 글자 2개 이상, 전체 80자 이하로 입력해 주세요.';
    if (/[ㄱ-ㅎㅏ-ㅣ]/u.test(value) || !/^\p{L}[\p{L}\p{M}]*(?:[ '\u2019-]\p{L}[\p{L}\p{M}]*)*$/u.test(value)) return '이름은 완성된 문자로 입력해 주세요. 숫자와 특수기호는 사용할 수 없습니다. 공백·하이픈·작은따옴표는 이름 사이에 사용할 수 있습니다.';
  }
  if (field === 'email' && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || $('#email').validity.typeMismatch)) return '올바른 이메일 형식으로 입력해 주세요.';
  return '';
};
const renderField = (field) => {
  const error = state.form.errors[field] || '';
  $(`#${field}-error`).textContent = error;
  $(`#${field}`).setAttribute('aria-invalid', String(Boolean(error)));
};
fields.forEach((field) => {
  $(`#${field}`).addEventListener('input', (event) => {
    state.form.values[field] = event.target.value;
    state.form.errors[field] = validateField(field);
    state.form.submitted = false;
    $('#form-status').textContent = '';
    renderField(field);
  });
});
form.addEventListener('submit', (event) => {
  event.preventDefault();
  fields.forEach((field) => { state.form.values[field] = $(`#${field}`).value; state.form.errors[field] = validateField(field); renderField(field); });
  const invalid = fields.filter((field) => state.form.errors[field]);
  state.form.submitted = invalid.length === 0;
  $('#form-status').textContent = state.form.submitted ? '입력 확인이 완료되었습니다. 실습용 폼이므로 실제 전송되지는 않았습니다.' : '입력 내용을 다시 확인해 주세요.';
  if (invalid.length) $(`#${invalid[0]}`).focus();
});
$('#year').textContent = String(new Date().getFullYear());

// 페이지를 iframe 안에 390px로 열면 CSS 미디어 쿼리도 실제 작은 뷰포트에 적용됩니다.
const previewDialog = $('#mobile-preview');
const previewFrame = $('#mobile-preview-frame');
const previewToggle = $('#mobile-preview-toggle');
const isMobilePreview = window.self !== window.top && new URLSearchParams(location.search).get('preview') === 'mobile';
if (isMobilePreview) {
  document.documentElement.classList.add('inside-mobile-preview');
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      window.parent.postMessage({ type: 'close-mobile-preview' }, location.origin);
    }
  });
} else {
  const closePreview = () => {
    if (!previewDialog.open) return;
    previewDialog.close();
    previewFrame.removeAttribute('src');
    document.documentElement.classList.remove('preview-open');
    const saved = storageGet('portfolio-theme');
    if (saved === 'light' || saved === 'dark') { manualTheme = true; state.theme = saved; renderTheme(); }
    previewToggle.focus({ preventScroll: true });
  };
  previewToggle.addEventListener('click', () => {
    const url = new URL(location.href);
    url.searchParams.set('preview', 'mobile');
    previewFrame.src = url.href;
    previewDialog.showModal();
    document.documentElement.classList.add('preview-open');
  });
  $('#close-mobile-preview').addEventListener('click', closePreview);
  previewDialog.addEventListener('cancel', (event) => { event.preventDefault(); closePreview(); });
  window.addEventListener('message', (event) => {
    if (event.origin === location.origin && event.source === previewFrame.contentWindow && event.data?.type === 'close-mobile-preview') closePreview();
  });
}
