// Shared cinematic interactions with safe guards for every page.
if (window.AOS) {
  AOS.init({ duration: 1000, once: true, offset: 100, easing: 'ease-out-cubic' });
}

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const nextBtn = document.querySelector('#next');
const prevBtn = document.querySelector('#prev');
const slider = document.querySelector('.hero-slider');
const listHTML = document.querySelector('.hero-slider .list');
const thumbnailHTML = document.querySelector('.hero-slider .thumbnail');
const timeRunning = 3000;
const timeAutoNext = 7000;
let runTimeOut;
let runNextAuto;

const cursorDot = document.querySelector('.cursor-dot');
const cursorGlow = document.querySelector('.cursor-glow');

if (!prefersReducedMotion && cursorDot && cursorGlow) {
  window.addEventListener('mousemove', (e) => {
    cursorDot.style.left = e.clientX + 'px';
    cursorDot.style.top = e.clientY + 'px';
    cursorGlow.style.left = e.clientX + 'px';
    cursorGlow.style.top = e.clientY + 'px';
  });

  document.querySelectorAll('button, a, .keunikan-card-premium, .siklus-item').forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
  });

  document.querySelectorAll('.cycle-primary, .cycle-secondary').forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cycle-action-hover'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cycle-action-hover'));
  });
}

const animateActiveSlide = () => {
  if (!window.gsap || prefersReducedMotion || !slider) return;
  const activeItem = document.querySelector('.hero-slider .list .item');
  if (!activeItem) return;
  const parts = [
    activeItem.querySelector('.title, .hero-big-title'),
    activeItem.querySelector('.author'),
    activeItem.querySelector('.topic, .hero-person'),
    activeItem.querySelector('.hero-campus'),
    activeItem.querySelector('.des, .hero-quote'),
    activeItem.querySelector('.buttons')
  ].filter(Boolean);
  parts.forEach((part, index) => gsap.set(part, { opacity: 0, y: index ? 20 : 30 }));
  const tl = gsap.timeline({ defaults: { ease: 'power3.out', duration: 1 } });
  parts.forEach((part, index) => tl.to(part, { opacity: 1, y: 0, duration: index ? 1 : 1.3, force3D: true }, index ? '-=0.85' : undefined));
};

const showSlider = (type) => {
  if (!slider || !listHTML || !thumbnailHTML || !nextBtn) return;
  const itemSlider = document.querySelectorAll('.hero-slider .list .item');
  const itemThumbnail = document.querySelectorAll('.hero-slider .thumbnail .item');
  if (!itemSlider.length || !itemThumbnail.length) return;
  if (type === 'next') {
    listHTML.appendChild(itemSlider[0]);
    thumbnailHTML.appendChild(itemThumbnail[0]);
    slider.classList.add('next');
  } else if (type === 'prev') {
    const positionLastItem = itemSlider.length - 1;
    listHTML.prepend(itemSlider[positionLastItem]);
    thumbnailHTML.prepend(itemThumbnail[positionLastItem]);
    slider.classList.add('prev');
  }
  animateActiveSlide();
  clearTimeout(runTimeOut);
  runTimeOut = setTimeout(() => slider.classList.remove('next', 'prev'), timeRunning);
  clearTimeout(runNextAuto);
  if (!prefersReducedMotion) runNextAuto = setTimeout(() => nextBtn.click(), timeAutoNext);
};

const introScreen = document.getElementById('intro-screen');
const btnLetsGo = document.getElementById('btn-lets-go');
if (btnLetsGo && introScreen) {
  btnLetsGo.addEventListener('click', () => {
    introScreen.classList.add('hidden');
    setTimeout(() => {
      animateActiveSlide();
      if (nextBtn && !prefersReducedMotion) runNextAuto = setTimeout(() => nextBtn.click(), timeAutoNext);
    }, 500);
  });
} else {
  animateActiveSlide();
}
if (nextBtn) nextBtn.addEventListener('click', () => showSlider('next'));
if (prevBtn) prevBtn.addEventListener('click', () => showSlider('prev'));

const navbar = document.getElementById('navbar');
if (navbar) window.addEventListener('scroll', () => navbar.classList.toggle('scrolled', window.scrollY > 50), { passive: true });

const menuBtn = document.getElementById('menu-btn');
const navLinks = document.querySelector('.nav-links');
if (menuBtn && navLinks) {
  menuBtn.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('active');
    menuBtn.setAttribute('aria-expanded', String(isOpen));
    const icon = menuBtn.querySelector('i');
    if (icon) {
      icon.classList.toggle('fa-bars');
      icon.classList.toggle('fa-times');
    }
  });
}

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const selector = this.getAttribute('href');
    if (!selector || selector === '#') return;
    const target = document.querySelector(selector);
    if (!target) return;
    e.preventDefault();
    if (navLinks && menuBtn && navLinks.classList.contains('active')) {
      navLinks.classList.remove('active');
      menuBtn.setAttribute('aria-expanded', 'false');
      const icon = menuBtn.querySelector('i');
      if (icon) {
        icon.classList.add('fa-bars');
        icon.classList.remove('fa-times');
      }
    }
    window.scrollTo({ top: target.getBoundingClientRect().top + window.pageYOffset - 100, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  });
});

window.smoothScrollTo = function (targetId) {
  const target = document.querySelector(targetId);
  if (target) window.scrollTo({ top: target.getBoundingClientRect().top + window.pageYOffset - 100, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
};

const backToTopBtn = document.querySelector('#backToTop');
const progressCircle = document.querySelector('.progress-ring__circle');
if (backToTopBtn && progressCircle) {
  const radius = progressCircle.r.baseVal.value;
  const circumference = radius * 2 * Math.PI;
  progressCircle.style.strokeDasharray = `${circumference} ${circumference}`;
  progressCircle.style.strokeDashoffset = circumference;
  const setProgress = (percent) => {
    progressCircle.style.strokeDashoffset = circumference - (percent / 100) * circumference;
  };
  window.addEventListener('scroll', () => {
    backToTopBtn.classList.toggle('active', window.scrollY > 500);
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    setProgress(scrollHeight > 0 ? (window.scrollY / scrollHeight) * 100 : 0);
  }, { passive: true });
  backToTopBtn.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  });
}

if (!prefersReducedMotion && window.gsap) {
  const mouseGlow = document.createElement('div');
  mouseGlow.className = 'mouse-glow-follower';
  document.body.appendChild(mouseGlow);
  window.addEventListener('mousemove', (e) => {
    gsap.to(mouseGlow, { x: e.clientX, y: e.clientY, duration: 0.8, ease: 'power2.out' });
  });
}

document.querySelectorAll('[data-live-doc]').forEach((board) => {
  const cards = [...board.querySelectorAll('.doc-reel-card')];
  const dots = [...board.querySelectorAll('[data-doc-dot]')];
  const nodes = [...board.querySelectorAll('.divider-node')];
  const prev = board.querySelector('[data-doc-prev]');
  const next = board.querySelector('[data-doc-next]');
  if (!cards.length) return;

  let activeIndex = Math.max(0, cards.findIndex((card) => card.classList.contains('active')));

  const setActiveDoc = (index) => {
    activeIndex = (index + cards.length) % cards.length;
    cards.forEach((card, cardIndex) => card.classList.toggle('active', cardIndex === activeIndex));
    dots.forEach((dot, dotIndex) => dot.classList.toggle('active', dotIndex === activeIndex));
    nodes.forEach((node, nodeIndex) => node.classList.toggle('active', nodeIndex === activeIndex));
  };

  prev?.addEventListener('click', () => setActiveDoc(activeIndex - 1));
  next?.addEventListener('click', () => setActiveDoc(activeIndex + 1));
  dots.forEach((dot) => dot.addEventListener('click', () => setActiveDoc(Number(dot.dataset.docDot))));
  setActiveDoc(activeIndex);
});

document.querySelectorAll('.premium-pdf-alert').forEach((btn) => {
  if (btn.tagName === 'A' && btn.getAttribute('href')) return;

  btn.addEventListener('click', () => {
    if (btn.dataset.file) {
      window.open(encodeURI(btn.dataset.file), '_blank', 'noopener,noreferrer');
      return;
    }

    const toast = document.getElementById('pdfToast');
    const toastText = document.getElementById('pdfToastText');
    if (!toast || !toastText) return;
    const filePath = btn.dataset.file || 'folder assets/documents/rpp';
    toastText.textContent = `${btn.dataset.doc} belum memiliki file PDF di ${filePath}.`;
    toast.classList.add('show');
    clearTimeout(window.pdfToastTimer);
    window.pdfToastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
  });
});

// Analysis Tabs Logic
document.querySelectorAll('.analysis-tabs-wrapper').forEach((wrapper) => {
  const buttons = [...wrapper.querySelectorAll('.analysis-tab-btn')];
  const panes = [...wrapper.querySelectorAll('.analysis-tab-pane')];

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      const targetPane = targetId ? wrapper.querySelector(`#${CSS.escape(targetId)}`) : null;
      if (!targetPane) return;

      buttons.forEach(b => b.classList.remove('active'));
      panes.forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      targetPane.classList.add('active');
    });
  });
});
