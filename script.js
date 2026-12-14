// Ссылки. Пустое значение — кнопка неактивна.
const LINKS = {
  telegram: 'https://t.me/bbbodnarchuk',
  linkedin: 'https://www.linkedin.com/in/bogdan-bodnarchuk-b93a28341/',
  mail: 'mailto:bbbodnarchuk@gmail.com',
  call: 'tel:+79674926443',
  cv: 'Bogdan-Bodnarchuk-CV.pdf?v=20261210-photo'
};

document.querySelectorAll('[data-link]').forEach(a => {
  const v = LINKS[a.dataset.link];
  if (v) {
    a.href = v;
    if (a.dataset.link === 'cv') { a.setAttribute('download', 'Bogdan-Bodnarchuk-CV.pdf'); a.removeAttribute('target'); }
    else if (!/^(mailto|tel):/.test(v)) { a.target = '_blank'; a.rel = 'noopener'; } else a.removeAttribute('target');
  } else {
    a.removeAttribute('target'); a.setAttribute('aria-disabled', 'true');
    a.addEventListener('click', e => e.preventDefault());
  }
});

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const body = document.body;
const desktop = matchMedia('(min-width: 900px)');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ---------- Мобильные контакты: «Написать» раскрывает нижнюю панель ---------- */
const socialToggle = $('[data-social-toggle]');
const socialPanel = $('#social-links');
const socialBackdrop = $('[data-social-close]');

function setSocial(open) {
  const next = Boolean(open && !desktop.matches && socialToggle && socialPanel);
  body.classList.toggle('is-social-open', next);
  socialToggle?.setAttribute('aria-expanded', String(next));
  const label = socialToggle?.querySelector('span');
  if (label) label.textContent = next ? 'Свернуть' : 'Написать';
  if (socialBackdrop) socialBackdrop.hidden = !next;
}
function closeSocial(returnFocus = false) {
  const wasOpen = body.classList.contains('is-social-open');
  setSocial(false);
  if (wasOpen && returnFocus && !desktop.matches) socialToggle?.focus({ preventScroll: true });
}

socialToggle?.addEventListener('click', () => setSocial(!body.classList.contains('is-social-open')));
socialBackdrop?.addEventListener('click', () => closeSocial(true));
socialPanel?.addEventListener('click', event => {
  if (event.target.closest('[data-link]')) closeSocial();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && body.classList.contains('is-social-open')) {
    event.preventDefault();
    closeSocial(true);
  }
});
desktop.addEventListener('change', () => { if (desktop.matches) closeSocial(); });

/* ---------- Градиентная плашка под активным пунктом меню ---------- */
const ind = $('.menu__ind');
function placeInd(instant) {
  const a = $('.menu__item.is-active'); if (!a || !ind) return;
  if (instant) ind.classList.add('is-init');
  if (desktop.matches) {            // вертикальное меню: плашка шире и выше текста
    ind.style.width = (a.offsetWidth + 24) + 'px';
    ind.style.height = (a.offsetHeight + 24) + 'px';
    ind.style.transform = `translate(0, ${a.offsetTop - 12}px)`;
  } else {                          // нижняя навигация: плашка ровно по пункту
    ind.style.width = a.offsetWidth + 'px';
    ind.style.height = a.offsetHeight + 'px';
    ind.style.transform = `translate(${a.offsetLeft}px, ${a.offsetTop}px)`;
  }
  if (instant) { void ind.offsetWidth; ind.classList.remove('is-init'); }
}

/* ---------- Появление слов: заголовки собираются мягко, слово за словом ---------- */
function splitWords(el) {
  if (!el || el.dataset.split) return;
  const text = el.textContent.trim();
  el.dataset.split = '1';
  el.setAttribute('aria-label', text);
  el.textContent = '';
  text.split(/(\s+)/).forEach((part, k, arr) => {
    if (!part) return;
    if (/^\s+$/.test(part)) { el.appendChild(document.createTextNode(' ')); return; }
    const w = document.createElement('span');
    w.className = 'word'; w.setAttribute('aria-hidden', 'true');
    w.style.setProperty('--i', String(el.querySelectorAll('.word').length));
    w.textContent = part; el.appendChild(w);
  });
}
['.hero-d__title h1', '.hero-d__title p', '.hero-d__lead p'].forEach(s => splitWords($(s)));

/* ---------- Переключение разделов: мягкий уход → мягкое появление ---------- */
const SECTION = { about: '.hero-d', projects: '.projects-d', expect: '.wait' };
let navToken = 0, enterTimer;
function replay(el) {
  if (!el) return;
  el.classList.remove('is-entering'); void el.offsetWidth;
  if (el.classList.contains('wait')) countUp(el);
  if (reduce.matches) return;
  el.classList.add('is-entering');
  clearTimeout(enterTimer); enterTimer = setTimeout(() => el.classList.remove('is-entering'), 2600);
}
let countRaf;
function countUp(root) {
  const nodes = [...root.querySelectorAll('[data-count]')];
  const fmt = (n, d, n0) => (n0.pre || '') + n.toFixed(d).replace('.', ',') + (n0.suf || '');
  cancelAnimationFrame(countRaf);
  const items = nodes.map(n => ({ n, to: +n.dataset.count, d: +(n.dataset.dec || 0), o: { pre: n.dataset.prefix, suf: n.dataset.suffix } }));
  if (reduce.matches) { items.forEach(i => i.n.textContent = fmt(i.to, i.d, i.o)); return; }
  items.forEach(i => i.n.textContent = fmt(0, i.d, i.o));
  const t0 = performance.now() + 420, dur = 1700;
  const tick = now => {
    const p = Math.min(1, Math.max(0, (now - t0) / dur)), e = 1 - Math.pow(1 - p, 4);
    items.forEach(i => i.n.textContent = fmt(i.to * e, i.d, i.o));
    if (p < 1) countRaf = requestAnimationFrame(tick);
  };
  countRaf = requestAnimationFrame(tick);
}
async function go(view) {
  closeSocial();
  const prev = body.dataset.view;
  if (view === prev) return;
  const token = ++navToken;
  $$('.menu__item').forEach(m => {
    const on = m.dataset.go === view;
    m.classList.toggle('is-active', on);
    on ? m.setAttribute('aria-current', 'page') : m.removeAttribute('aria-current');
  });
  body.dataset.tone = view;          // палитра плашки меняется сразу
  placeInd(); closeCV();
  const cur = $(SECTION[prev]);
  if (!reduce.matches && cur) { cur.classList.add('is-leaving'); await wait(280); if (token !== navToken) return; }
  body.dataset.view = view;
  cur?.classList.remove('is-leaving', 'is-entering');
  replay($(SECTION[view]));
  window.scrollTo(0, 0);
}
$$('[data-go]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault(); go(a.dataset.go); history.replaceState(null, '', '#' + a.dataset.go);
}));
const start = location.hash.slice(1);
if (SECTION[start]) { body.dataset.view = body.dataset.tone = start; $$('.menu__item').forEach(m => m.classList.toggle('is-active', m.dataset.go === start)); }
body.dataset.tone = body.dataset.view;
replay($(SECTION[body.dataset.view]));

/* ---------- Листание разделов колесом мыши / тачпадом (десктоп) ---------- */
const ORDER = ['about', 'projects', 'expect'];
const desk = matchMedia('(min-width: 900px)');
let wheelAcc = 0, wheelLock = 0, wheelReset;
addEventListener('wheel', e => {
  if (!desk.matches || e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
  if (body.classList.contains('is-locked') || !$('#cv')?.hasAttribute('hidden')) return; // открыто окно CV — не листаем
  if (e.target.closest?.('.cv, #share-popup')) return;
  const dir = e.deltaY > 0 ? 1 : -1;
  const el = document.scrollingElement;
  const atEdge = dir > 0 ? el.scrollTop + innerHeight >= el.scrollHeight - 2 : el.scrollTop <= 2;
  if (!atEdge) { wheelAcc = 0; return; }             // сначала дочитываем длинную страницу
  const now = performance.now();
  if (now < wheelLock) { wheelAcc = 0; return; }     // гасим инерцию тачпада
  wheelAcc += e.deltaY;
  clearTimeout(wheelReset); wheelReset = setTimeout(() => wheelAcc = 0, 180);
  if (Math.abs(wheelAcc) < 60) return;
  const next = ORDER[ORDER.indexOf(body.dataset.view) + dir];
  wheelAcc = 0;
  if (!next) return;
  wheelLock = now + 1100;
  go(next); history.replaceState(null, '', '#' + next);
}, { passive: true });

(document.fonts?.ready ?? Promise.resolve()).then(() => placeInd(true));
placeInd(true);
addEventListener('resize', () => placeInd(true));

/* ---------- Резюме: плавное раскрытие и размытие фона ---------- */
const cv = document.getElementById('cv');
let cvTimer;
function openCV() {
  closeSocial();
  clearTimeout(cvTimer);
  cv.hidden = false; body.classList.add('is-locked');
  $$('.cv__scroll > *', cv).forEach((el, i) => el.style.setProperty('--k', Math.min(i, 12)));
  cv.scrollTop = 0; $('.cv__scroll', cv).scrollTop = 0;
  void cv.offsetWidth; cv.classList.add('is-open');
  cv.querySelector('button')?.focus({ preventScroll: true });
}
function closeCV() {
  if (!cv || cv.hidden) return;
  cv.classList.remove('is-open'); body.classList.remove('is-locked');
  clearTimeout(cvTimer); cvTimer = setTimeout(() => { cv.hidden = true; }, reduce.matches ? 0 : 700);
}
$$('[data-open="cv"]').forEach(b => b.addEventListener('click', openCV));
$$('[data-close]').forEach(b => b.addEventListener('click', closeCV));
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeCV(); });

/* ---------- Поделиться: копируем постоянный адрес и показываем окно на 2 секунды ---------- */
const SHARE_URL = 'https://bbbodnarchuk.kimi.page/';
const sharePopup = document.getElementById('share-popup');
let shareTimer, shareHideTimer;

function fallbackCopy(text) {
  const field = document.createElement('textarea');
  field.value = text;
  field.setAttribute('readonly', '');
  field.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
  document.body.appendChild(field);
  field.focus(); field.select(); field.setSelectionRange(0, text.length);
  const copied = document.execCommand('copy');
  field.remove();
  return copied;
}

async function copyShareUrl() {
  if (navigator.clipboard?.writeText) {
    try { await navigator.clipboard.writeText(SHARE_URL); return; } catch (_) {}
  }
  if (!fallbackCopy(SHARE_URL)) throw new Error('Clipboard unavailable');
}

function showSharePopup(copied) {
  clearTimeout(shareTimer); clearTimeout(shareHideTimer);
  $('.share-popup__title', sharePopup).textContent = copied ? 'Ссылка скопирована' : 'Не удалось скопировать';
  sharePopup.hidden = false;
  sharePopup.classList.remove('is-on');
  void sharePopup.offsetWidth;
  sharePopup.classList.add('is-on');
  shareTimer = setTimeout(() => {
    sharePopup.classList.remove('is-on');
    shareHideTimer = setTimeout(() => { sharePopup.hidden = true; }, reduce.matches ? 0 : 320);
  }, 2000);
}

document.querySelector('[data-share]')?.addEventListener('click', async () => {
  try { await copyShareUrl(); showSharePopup(true); }
  catch (_) { showSharePopup(false); }
});

/* ---------- Два полноэкранных кейса +7 pay ---------- */
const casePanel = document.getElementById('case');
const caseScroll = $('.case__scroll', casePanel);
const caseProgress = $('.case__progress span', casePanel);
const casePanels = $$('[data-case-panel]', casePanel);
const caseMenuButtons = $$('.case__switch [data-case-switch]', casePanel);
const caseNames = ['native', 'payment'];
let currentCase = 'native', caseHideTimer, caseReturnFocus = null, caseScrollRaf = 0;

function caseHash(name) { return '#case-' + name; }
function caseFromHash() {
  const name = location.hash.replace('#case-', '');
  return caseNames.includes(name) && location.hash.startsWith('#case-') ? name : null;
}

function setCase(name, focus = false) {
  if (!caseNames.includes(name)) return;
  closeLightbox(false);
  currentCase = name;
  casePanels.forEach(panel => { panel.hidden = panel.dataset.casePanel !== name; });
  caseMenuButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.caseSwitch === name)));
  casePanel.setAttribute('aria-label', name === 'native' ? 'Кейс «Нативное приложение»' : 'Кейс «Флоу оплаты»');
  caseScroll.scrollTop = 0;
  updateCaseScroll();
  if (focus) $('[data-close-case]', casePanel)?.focus({ preventScroll: true });
}

function openCase(name, updateHistory = true) {
  if (!caseNames.includes(name)) return;
  closeSocial();
  clearTimeout(caseHideTimer);
  const wasHidden = casePanel.hidden;
  if (wasHidden) caseReturnFocus = document.activeElement;
  setCase(name, wasHidden);
  casePanel.hidden = false;
  body.classList.add('is-locked', 'is-case-open');
  void casePanel.offsetWidth;
  casePanel.classList.add('is-open');
  if (updateHistory) {
    const state = { case: name };
    if (wasHidden) history.pushState(state, '', caseHash(name));
    else history.replaceState(state, '', caseHash(name));
  }
  requestAnimationFrame(() => {
    caseRevealObserver?.refresh?.();
    updateCaseScroll();
  });
}

function closeCase(updateHistory = true) {
  if (casePanel.hidden) return;
  closeLightbox(false);
  clearTimeout(caseHideTimer);
  casePanel.classList.remove('is-open');
  $('#native-flow-video')?.pause();
  body.classList.toggle('is-locked', !cv.hidden);
  if (updateHistory) history.replaceState(null, '', '#projects');
  caseHideTimer = setTimeout(() => {
    casePanel.hidden = true;
    body.classList.remove('is-case-open');
    caseReturnFocus?.focus?.({ preventScroll: true });
  }, reduce.matches ? 0 : 560);
}

function requestCloseCase() {
  if (history.state?.case) history.back();
  else closeCase(true);
}

$$('[data-open-case]').forEach(button => button.addEventListener('click', () => openCase(button.dataset.openCase)));
$$('[data-close-case]').forEach(button => button.addEventListener('click', requestCloseCase));
$$('[data-case-switch]', casePanel).forEach(button => button.addEventListener('click', () => {
  const name = button.dataset.caseSwitch;
  setCase(name, true);
  history.replaceState({ case: name }, '', caseHash(name));
}));

$$('[data-scroll-to]', casePanel).forEach(button => button.addEventListener('click', () => {
  const target = document.getElementById(button.dataset.scrollTo);
  if (!target) return;
  const top = target.getBoundingClientRect().top - caseScroll.getBoundingClientRect().top + caseScroll.scrollTop - 64;
  caseScroll.scrollTo({ top, behavior: reduce.matches ? 'auto' : 'smooth' });
}));

/* Мягкое появление смысловых блоков по мере чтения */
const caseRevealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      caseRevealObserver.unobserve(entry.target);
    }
  });
}, { root: caseScroll, threshold: .06, rootMargin: '0px 0px -6% 0px' });
$$('.case-reveal', casePanel).forEach(element => caseRevealObserver.observe(element));

/* Прогресс чтения и сдержанный параллакс продуктового экрана */
function updateCaseScroll() {
  caseScrollRaf = 0;
  const max = Math.max(1, caseScroll.scrollHeight - caseScroll.clientHeight);
  caseProgress.style.transform = `scaleX(${Math.min(1, caseScroll.scrollTop / max)})`;
  const visual = $(`.case-article:not([hidden]) .case-hero__visual`, casePanel);
  if (visual) {
    const shift = !reduce.matches && desktop.matches ? Math.min(48, caseScroll.scrollTop * .075) : 0;
    visual.style.setProperty('--media-y', shift.toFixed(2) + 'px');
  }
}
caseScroll.addEventListener('scroll', () => {
  if (!caseScrollRaf) caseScrollRaf = requestAnimationFrame(updateCaseScroll);
}, { passive: true });
addEventListener('resize', updateCaseScroll);

/* Полный флоу: автозапуск только в зоне видимости, ручная пауза сохраняется */
const nativeVideo = $('#native-flow-video');
const videoToggle = $('[data-video-toggle]', casePanel);
let videoManuallyPaused = false;
function syncVideoButton() {
  const playing = nativeVideo && !nativeVideo.paused;
  $('span', videoToggle).textContent = playing ? 'Пауза' : 'Смотреть флоу';
  $('i', videoToggle).textContent = playing ? 'Ⅱ' : '▶';
  videoToggle.setAttribute('aria-label', playing ? 'Поставить видео на паузу' : 'Запустить видео полного флоу');
}
async function toggleNativeVideo() {
  if (!nativeVideo) return;
  if (nativeVideo.paused) {
    videoManuallyPaused = false;
    try { await nativeVideo.play(); } catch (_) {}
  } else {
    videoManuallyPaused = true;
    nativeVideo.pause();
  }
  syncVideoButton();
}
videoToggle?.addEventListener('click', toggleNativeVideo);
nativeVideo?.addEventListener('play', syncVideoButton);
nativeVideo?.addEventListener('pause', syncVideoButton);
if (nativeVideo) {
  new IntersectionObserver(entries => {
    const visible = entries[0]?.isIntersecting && !casePanel.hidden && currentCase === 'native';
    if (visible && !reduce.matches && !videoManuallyPaused && nativeVideo.paused) nativeVideo.play().catch(() => {});
    if (!visible && !nativeVideo.paused) nativeVideo.pause();
  }, { root: caseScroll, threshold: .28 }).observe(nativeVideo);
}

/* Увеличение экранов: клик, Enter/Space, Escape и возврат фокуса */
const imageLightbox = document.getElementById('image-lightbox');
const lightboxImage = document.getElementById('image-lightbox-image');
const lightboxCaption = document.getElementById('image-lightbox-caption');
const lightboxClose = $('[data-lightbox-close]', imageLightbox);
let lightboxReturnFocus = null, lightboxHideTimer;

function openLightbox(image) {
  clearTimeout(lightboxHideTimer);
  lightboxReturnFocus = image;
  lightboxImage.src = image.currentSrc || image.src;
  lightboxImage.alt = image.alt;
  const caption = image.closest('figure')?.querySelector('figcaption')?.textContent.trim();
  lightboxCaption.textContent = caption || image.alt;
  imageLightbox.hidden = false;
  body.classList.add('is-lightbox-open');
  nativeVideo?.pause();
  void imageLightbox.offsetWidth;
  imageLightbox.classList.add('is-open');
  lightboxClose.focus({ preventScroll: true });
}

function closeLightbox(restoreFocus = true) {
  if (!imageLightbox || imageLightbox.hidden) return;
  clearTimeout(lightboxHideTimer);
  const returnFocus = lightboxReturnFocus;
  lightboxReturnFocus = null;
  imageLightbox.classList.remove('is-open');
  body.classList.remove('is-lightbox-open');
  lightboxHideTimer = setTimeout(() => {
    imageLightbox.hidden = true;
    lightboxImage.removeAttribute('src');
    if (restoreFocus && returnFocus?.isConnected && !returnFocus.closest('[hidden]')) {
      returnFocus.focus({ preventScroll: true });
    }
  }, reduce.matches ? 0 : 240);
}

$$('.case-article img[alt]:not([alt=""])', casePanel).forEach(image => {
  if (image.closest('.case-hero__icon')) return;
  image.classList.add('case-zoomable');
  image.tabIndex = 0;
  image.setAttribute('role', 'button');
  image.setAttribute('aria-label', `Увеличить изображение: ${image.alt}`);
  image.title = 'Нажмите, чтобы рассмотреть экран';
  image.addEventListener('click', () => openLightbox(image));
  image.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    openLightbox(image);
  });
});

lightboxClose.addEventListener('click', () => closeLightbox());
imageLightbox.addEventListener('click', event => {
  if (event.target === imageLightbox) closeLightbox();
});
document.addEventListener('keydown', event => {
  if (imageLightbox.hidden) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopImmediatePropagation();
    closeLightbox();
    return;
  }
  if (event.key === 'Tab') {
    event.preventDefault();
    event.stopImmediatePropagation();
    lightboxClose.focus({ preventScroll: true });
  }
}, true);

/* Клавиатура: Escape закрывает кейс, Tab остаётся внутри открытого диалога */
document.addEventListener('keydown', event => {
  if (casePanel.hidden) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    requestCloseCase();
    return;
  }
  if (event.key !== 'Tab') return;
  const focusable = $$('button:not([disabled]),a[href],video[controls],[tabindex]:not([tabindex="-1"])', casePanel)
    .filter(element => element.offsetParent !== null);
  if (!focusable.length) return;
  const first = focusable[0], last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
});

addEventListener('popstate', () => {
  const name = caseFromHash();
  if (name) openCase(name, false);
  else if (!casePanel.hidden) closeCase(false);
  const view = location.hash.slice(1);
  if (SECTION[view] && body.dataset.view !== view) go(view);
});

const initialCase = caseFromHash();
if (initialCase) {
  body.dataset.view = body.dataset.tone = 'projects';
  $$('.menu__item').forEach(item => item.classList.toggle('is-active', item.dataset.go === 'projects'));
  placeInd(true);
  openCase(initialCase, false);
}

/* ---------- Лёгкий параллакс фото за курсором (как дыхание, без рывков) ---------- */
if (matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce.matches) {
  const bg = $('.hero-d__bg');
  let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
  const clamp = (v, m) => Math.max(-m, Math.min(m, v));
  const tick = () => {
    cx += (tx - cx) * 0.06; cy += (ty - cy) * 0.06;
    bg.style.translate = `${cx.toFixed(2)}px ${cy.toFixed(2)}px`;
    raf = (Math.abs(tx - cx) > 0.05 || Math.abs(ty - cy) > 0.05) ? requestAnimationFrame(tick) : 0;
  };
  addEventListener('pointermove', e => {
    tx = clamp(-(e.clientX / innerWidth - 0.5) * 18, 8);
    ty = clamp(-(e.clientY / innerHeight - 0.5) * 12, 6);
    if (!raf) raf = requestAnimationFrame(tick);
  }, { passive: true });
}

/* Компании: причина меняется при наведении / выборе */
(() => {
  const why = $('.wco__why'); let t;
  $$('.wco').forEach(b => {
    const pick = () => {
      if (b.classList.contains('is-on')) return;
      $$('.wco').forEach(x => x.classList.toggle('is-on', x === b));
      why.classList.add('is-swap'); clearTimeout(t);
      t = setTimeout(() => { why.textContent = b.dataset.why; why.classList.remove('is-swap'); }, 220);
    };
    b.addEventListener('click', pick); b.addEventListener('focus', pick);
    matchMedia('(hover:hover)').matches && b.addEventListener('mouseenter', pick);
  });
})();

/* Мягкий блик стекла за курсором */
document.querySelectorAll('.wait .wcard').forEach(card => {
  card.addEventListener('pointermove', e => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    card.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });
});
