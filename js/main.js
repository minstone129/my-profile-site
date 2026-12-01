(() => {
  'use strict';

  /* =========================================================
   * 프로젝트 데이터 — 여기만 수정하면 카드 내용이 바뀝니다.
   * (현재는 샘플입니다. 실제 프로젝트로 교체하세요.)
   * ========================================================= */
  const projects = [
    {
      title: '개인 프로필 웹사이트',
      desc: 'Tailwind CSS CDN과 바닐라 JavaScript로 만든 반응형 프로필 사이트. 다크모드와 스크롤 인터랙션을 지원합니다.',
      tags: ['HTML', 'CSS', 'JavaScript'],
      gradient: 'from-brand-600 to-cyan-500',
      icon: 'M4 5h16v14H4zM4 9h16',
      url: '#projects',
    },
    {
      title: '단위 변환기',
      desc: '길이·무게·압력 등 자주 쓰는 단위를 즉시 변환해 주는 간단한 웹 도구.',
      tags: ['HTML', 'JavaScript'],
      gradient: 'from-emerald-500 to-teal-400',
      icon: 'M7 7h10l-3-3m3 3-3 3M17 17H7l3-3m-3 3 3 3',
      url: '#projects',
    },
    {
      title: '할 일 관리 앱',
      desc: '로컬 스토리지에 저장되는 할 일 목록. 추가·완료·삭제와 필터 기능을 제공합니다.',
      tags: ['HTML', 'CSS', 'JavaScript'],
      gradient: 'from-violet-500 to-fuchsia-400',
      icon: 'M5 12l4 4L19 6',
      url: '#projects',
    },
  ];

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 프로젝트 카드 렌더링 (3개) ---------- */
  const grid = $('#project-grid');
  grid.innerHTML = projects
    .map(
      (p) => `
      <article class="project-card reveal">
        <div class="relative grid h-40 place-items-center bg-gradient-to-br ${p.gradient}">
          <svg class="h-14 w-14 text-white/90" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
            <path d="${p.icon}" />
          </svg>
          <span class="absolute right-3 top-3 rounded-full bg-black/25 px-2.5 py-0.5 text-xs font-medium text-white backdrop-blur">샘플</span>
        </div>
        <div class="flex flex-1 flex-col p-6">
          <h3 class="text-lg font-bold text-slate-900 dark:text-white">${p.title}</h3>
          <p class="mt-2 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">${p.desc}</p>
          <ul class="mt-4 flex flex-wrap gap-2">
            ${p.tags
              .map(
                (t) =>
                  `<li class="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-900/30 dark:text-brand-300">${t}</li>`
              )
              .join('')}
          </ul>
          <a href="${p.url}" class="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:gap-2 dark:text-brand-300" style="transition: gap .2s">
            자세히 보기 <span aria-hidden="true">→</span>
          </a>
        </div>
      </article>`
    )
    .join('');

  /* ---------- 다크모드 ---------- */
  const root = document.documentElement;
  $('#theme-toggle').addEventListener('click', () => {
    const isDark = root.classList.toggle('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  });

  /* ---------- 모바일 메뉴 ---------- */
  const menuBtn = $('#menu-toggle');
  const menu = $('#mobile-menu');
  const setMenu = (open) => {
    menu.classList.toggle('hidden', !open);
    $('#menu-icon-open').classList.toggle('hidden', open);
    $('#menu-icon-close').classList.toggle('hidden', !open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  };
  menuBtn.addEventListener('click', () => setMenu(menu.classList.contains('hidden')));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  window.matchMedia('(min-width: 768px)').addEventListener('change', (e) => e.matches && setMenu(false));

  /* ---------- 스크롤 등장 효과 ---------- */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  $$('.reveal').forEach((el, i) => {
    // 같은 줄에 있는 카드들이 순차적으로 나타나도록 약간의 지연
    el.style.transitionDelay = `${(i % 3) * 80}ms`;
    revealObserver.observe(el);
  });

  /* ---------- 스크롤 스파이 (현재 섹션 메뉴 강조) ---------- */
  const navLinks = $$('.nav-link');
  const sections = $$('main section[id]');
  const setActive = (id) =>
    navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${id}`));

  const spy = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
    { rootMargin: '-45% 0px -50% 0px' }
  );
  sections.forEach((s) => spy.observe(s));

  /* ---------- 토스트 / 이메일 복사 ---------- */
  const toast = $('#toast');
  let toastTimer;
  const showToast = (msg) => {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  };

  $('#copy-email').addEventListener('click', async () => {
    const email = $('#email-link').textContent.trim();
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      // file:// 등 clipboard API를 쓸 수 없는 환경 대비
      const ta = document.createElement('textarea');
      ta.value = email;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      if (!ok) return showToast('복사에 실패했습니다. 직접 복사해 주세요.');
    }
    showToast('이메일 주소가 복사되었습니다');
  });

  /* ---------- Hero 타이핑 효과 ---------- */
  const typingEl = $('#typing');
  const fullText = typingEl.dataset.text;
  if (!reduceMotion) {
    typingEl.textContent = '';
    let i = 0;
    const tick = () => {
      typingEl.textContent = fullText.slice(0, ++i);
      if (i < fullText.length) setTimeout(tick, 70);
    };
    setTimeout(tick, 500);
  }
})();
