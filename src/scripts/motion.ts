import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T>(sel));

let lenisInstance: Lenis | null = null;

/* ---------- Fit display headings to their container width ---------- */
function fitHeadings() {
  $$<HTMLElement>('[data-fit]').forEach((el) => {
    const max = parseFloat(el.dataset.fitMax || '14');
    const width = el.clientWidth;
    if (!width) return;
    el.style.fontSize = '100px';
    const lines = $$<HTMLElement>('.ln__in', el);
    const widest = Math.max(...lines.map((l) => l.offsetWidth));
    if (!widest) return;
    const fitted = (100 * width * 0.985) / widest;
    const cap = (max / 100) * window.innerWidth;
    el.style.fontSize = `${Math.min(fitted, cap).toFixed(2)}px`;
  });
}

/* ---------- Smooth scroll (Lenis) ---------- */
function smoothScroll() {
  if (reduce) return;
  lenisInstance = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenisInstance.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenisInstance?.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  // Smooth anchor scrolling for in-page links like #links
  $$<HTMLAnchorElement>('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector<HTMLElement>(id);
      if (target && lenisInstance) {
        e.preventDefault();
        lenisInstance.scrollTo(target, { duration: 1.2 });
      }
    });
  });
}

/* ---------- Page colour morph between dark / light sections ---------- */
function themeMorph() {
  const secs = $$<HTMLElement>('[data-theme]').filter((s) => s !== document.body);
  secs.forEach((sec) => {
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 55%',
      end: 'bottom 45%',
      onToggle: (self) => {
        if (self.isActive && sec.dataset.theme) {
          document.body.dataset.theme = sec.dataset.theme;
        }
      },
    });
  });
}

/* ---------- Split-word 3D twist reveals, highlighter label sweeps, fades ---------- */
function reveals() {
  const headings = $$<HTMLElement>('.display');
  if (reduce) {
    headings.forEach((h) => h.classList.add('is-in'));
    $$('.mark, [data-reveal]').forEach((el) => el.classList.add('is-in'));
    return;
  }

  headings.forEach((h) => {
    const isHero = !!h.closest('.hero');
    const isFooter = !!h.closest('.site-footer');
    if (isHero) h.style.setProperty('--base-delay', '120ms');

    const triggerEl = isFooter ? (h.closest('.site-footer') as HTMLElement) : h;
    const inViewNow = triggerEl.getBoundingClientRect().top < window.innerHeight * 0.96;

    if (isHero || inViewNow) {
      requestAnimationFrame(() => requestAnimationFrame(() => h.classList.add('is-in')));
    } else {
      ScrollTrigger.create({
        trigger: triggerEl,
        start: isFooter ? 'top 95%' : 'top 92%',
        once: true,
        onEnter: () => h.classList.add('is-in'),
      });
    }
  });

  // ScrollTrigger reveals for left-to-right eyebrow highlighter sweeps (.mark) and content fades ([data-reveal])
  const revealEls = $$<HTMLElement>('.mark, [data-reveal]');
  revealEls.forEach((el) => {
    if (el.getBoundingClientRect().top < window.innerHeight * 0.96) {
      requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('is-in')));
    } else {
      ScrollTrigger.create({
        trigger: el,
        start: 'top 92%',
        once: true,
        onEnter: () => el.classList.add('is-in'),
      });
    }
  });
}

/* ---------- Hero cinematic slow zoom-out on load ---------- */
function heroIntro() {
  const heroImg = document.querySelector<HTMLImageElement>('.hero__media img');
  if (!heroImg) return;
  if (reduce) {
    gsap.set(heroImg, { scale: 1 });
    return;
  }
  gsap.fromTo(
    heroImg,
    { scale: 1.18 },
    { scale: 1, duration: 2.6, ease: 'power2.out', clearProps: 'will-change' },
  );
}

/* ---------- Parallax ---------- */
function parallax() {
  if (reduce) return;
  const hero = document.querySelector<HTMLElement>('[data-hero-parallax]');
  if (hero) {
    gsap.to(hero, {
      yPercent: 12, ease: 'none',
      scrollTrigger: { trigger: hero.parentElement, start: 'top top', end: 'bottom top', scrub: true },
    });
  }

  $$<HTMLImageElement>('img[data-parallax]').forEach((img) => {
    const k = parseFloat(img.dataset.parallax || '0.08');
    const frame = img.parentElement!;
    gsap.fromTo(
      img,
      { yPercent: -k * 60, scale: 1.05 },
      {
        yPercent: k * 60, scale: 1, ease: 'none',
        scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true },
      },
    );
  });

  $$<HTMLElement>('.waterfall__col').forEach((col) => {
    const speed = parseFloat(col.dataset.speed || '0');
    gsap.fromTo(
      col,
      { y: -speed },
      {
        y: speed, ease: 'none',
        scrollTrigger: { trigger: '.waterfall', start: 'top bottom', end: 'bottom top', scrub: true },
      },
    );
  });

  const footer = document.querySelector<HTMLElement>('[data-footer-parallax]');
  if (footer) {
    gsap.fromTo(
      footer,
      { yPercent: -48 },
      {
        yPercent: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: footer.parentElement,
          start: 'top bottom',
          end: 'bottom bottom',
          scrub: true,
        },
      },
    );
  }
}

/* ---------- Lazy autoplay reels ---------- */
function reels() {
  const vids = $$<HTMLVideoElement>('video[data-lazy-video]');
  if (!vids.length || reduce) return;
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        const v = e.target as HTMLVideoElement;
        if (e.isIntersecting) v.play().catch(() => {});
        else v.pause();
      });
    },
    { rootMargin: '250px 0px', threshold: 0.1 },
  );
  vids.forEach((v) => io.observe(v));
}

/* ---------- Inquiry modal trigger delegation ---------- */
function inquiryTriggers() {
  document.addEventListener('click', (e) => {
    const trigger = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-open-inquiry]');
    if (!trigger) return;
    e.preventDefault();
    const category = trigger.dataset.openInquiry || 'General';
    window.dispatchEvent(new CustomEvent('open-inquiry', { detail: { category } }));
  });
}

function init() {
  fitHeadings();
  heroIntro();
  smoothScroll();
  themeMorph();
  reveals();
  parallax();
  reels();
  inquiryTriggers();

  let t: number;
  addEventListener('resize', () => {
    clearTimeout(t);
    t = window.setTimeout(() => { fitHeadings(); ScrollTrigger.refresh(); }, 150);
  });
  addEventListener('load', () => { fitHeadings(); ScrollTrigger.refresh(); });
}

if (document.fonts?.ready) document.fonts.ready.then(init);
else init();
