/* ==========================================================
   이유민 Portfolio — main.js
   ========================================================== */
'use strict';

const root = document.documentElement;

/* ---------- U3: 다크 모드 토글 (classList.toggle) ---------- */
const THEME_KEY = 'ym-theme';
const themeBtn = document.querySelector('.header__theme-btn');

function setThemeState(isDark) {
  themeBtn.setAttribute('aria-pressed', String(isDark));
  themeBtn.setAttribute('aria-label', isDark ? '라이트 모드 전환' : '다크 모드 전환');
}

function initTheme() {
  let saved = null;
  try {
    saved = localStorage.getItem(THEME_KEY);
  } catch (e) {
    /* 저장소를 쓸 수 없는 환경이면 시스템 설정을 따른다 */
  }
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = saved ? saved === 'dark' : prefersDark;
  root.classList.toggle('theme-dark', isDark);
  setThemeState(isDark);
}

themeBtn.addEventListener('click', () => {
  const isDark = root.classList.toggle('theme-dark');
  setThemeState(isDark);
  try {
    localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
  } catch (e) {
    /* 저장 실패는 무시 (기능에는 영향 없음) */
  }
});

initTheme();

/* ---------- U3: 모바일 메뉴 토글 ---------- */
const menuBtn = document.querySelector('.header__menu-btn');
const nav = document.querySelector('.header__nav');

function setMenu(open) {
  nav.classList.toggle('header__nav--open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
}

menuBtn.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('header__nav--open');
  setMenu(isOpen);
});

// 메뉴 링크를 누르면 메뉴 닫기
nav.addEventListener('click', (event) => {
  if (event.target.closest('.nav__link')) setMenu(false);
});

/* ---------- U5 / U6: 3초마다 문구 자동 전환 + 정지 ---------- */
const words = [
  '컴퓨터비전 파이프라인을 설계하는',
  '모델 출력을 품질 판정으로 잇는',
  '데이터로 문제를 정의하는',
  '사용자 흐름을 기획하는',
];
const wordEl = document.querySelector('.hero__word');
const pauseBtn = document.querySelector('.hero__pause-btn');
const pauseIcon = pauseBtn.querySelector('.hero__pause-icon');
const pauseText = pauseBtn.querySelector('.hero__pause-text');

let wordIndex = 0;
let rotateTimer = null;

function showNextWord() {
  wordEl.classList.add('hero__word--hidden');
  // U4: 사라지는 전환(0.3초)이 끝난 뒤 글자 교체
  setTimeout(() => {
    wordIndex = (wordIndex + 1) % words.length;
    wordEl.textContent = words[wordIndex];
    wordEl.classList.remove('hero__word--hidden');
  }, 300);
}

function startRotate() {
  rotateTimer = setInterval(showNextWord, 3000);
  pauseBtn.setAttribute('aria-pressed', 'false');
  pauseIcon.textContent = '❚❚';
  pauseText.textContent = '문구 일시정지';
}

function stopRotate() {
  clearInterval(rotateTimer);
  rotateTimer = null;
  pauseBtn.setAttribute('aria-pressed', 'true');
  pauseIcon.textContent = '▶';
  pauseText.textContent = '문구 다시 재생';
}

pauseBtn.addEventListener('click', () => {
  if (rotateTimer) {
    stopRotate();
  } else {
    startRotate();
  }
});

startRotate();

/* ---------- U4: 페이지 로드 후 인사 문구 표시 ---------- */
setTimeout(() => {
  document.querySelector('.hero__greeting').classList.add('hero__greeting--visible');
}, 800);

/* ---------- D1~D5: 프로젝트 데이터 불러오기 ---------- */
const grid = document.querySelector('.projects__grid');
const statusEl = document.querySelector('.projects__status');

function createProjectCard(project) {
  const card = document.createElement('article');
  card.className = project.featured ? 'card card--featured' : 'card';

  const media = document.createElement('div');
  media.className = 'card__media';
  const img = document.createElement('img');
  img.className = 'card__image';
  img.src = project.image;
  img.alt = project.imageAlt; // A3: 대체 텍스트
  img.loading = 'lazy';
  media.append(img);

  const body = document.createElement('div');
  body.className = 'card__body';

  const meta = document.createElement('p');
  meta.className = 'card__meta';
  const category = document.createElement('span');
  category.textContent = project.featured ? `★ ${project.category}` : project.category;
  const period = document.createElement('span');
  period.textContent = project.period;
  meta.append(category, period);

  const title = document.createElement('h3');
  title.className = 'card__title';
  title.textContent = project.title;

  body.append(meta, title);

  // 수상·출품 정보가 있을 때만 표시
  if (project.award) {
    const award = document.createElement('p');
    award.className = 'card__award';
    award.textContent = project.award;
    body.append(award);
  }

  const desc = document.createElement('p');
  desc.className = 'card__desc';
  desc.textContent = project.description;

  const tags = document.createElement('ul');
  tags.className = 'card__tags';
  tags.setAttribute('aria-label', '사용 기술');
  project.tags.forEach((tag) => {
    const li = document.createElement('li');
    li.className = 'card__tag';
    li.textContent = tag;
    tags.append(li);
  });

  const link = document.createElement('a');
  link.className = 'card__link';
  link.href = project.link;
  const isExternal = project.link.startsWith('http');
  link.textContent = isExternal ? '자세히 보기 ↗' : '자세히 보기 →';
  link.setAttribute('aria-label', `${project.title} 자세히 보기${isExternal ? ' (새 창)' : ''}`);
  if (isExternal) {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  }

  // U3: 스마트폰에서 설명 펼치기/접기 (데스크톱에서는 CSS로 숨김)
  desc.id = `project-desc-${project.id}`;
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'card__toggle';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', desc.id);
  toggle.textContent = '설명 보기 ▾';
  toggle.addEventListener('click', () => {
    const isOpen = card.classList.toggle('card--expanded');
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.textContent = isOpen ? '접기 ▴' : '설명 보기 ▾';
  });

  const actions = document.createElement('div');
  actions.className = 'card__actions';
  actions.append(link);

  // 발표자료(PDF)가 있는 프로젝트에만 버튼 생성
  if (project.slides) {
    const slides = document.createElement('a');
    slides.className = 'card__slides';
    slides.href = project.slides;
    slides.target = '_blank';
    slides.rel = 'noopener';
    slides.textContent = '발표자료 PDF';
    slides.setAttribute('aria-label', `${project.title} 발표자료 PDF 보기 (새 창)`);
    actions.append(slides);
  }

  actions.append(toggle);

  body.append(desc, tags, actions);
  card.append(media, body);
  return card;
}

// D2: async/await
async function loadProjects() {
  try {
    const response = await fetch('data/projects.json'); // D1
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const projects = await response.json(); // D3

    // D4: 반복문으로 카드 생성
    const fragment = document.createDocumentFragment();
    for (const project of projects) {
      fragment.append(createProjectCard(project));
    }
    grid.append(fragment);
    statusEl.textContent = '';
  } catch (error) {
    // D5: 오류 시 사용자 안내
    console.error('프로젝트 불러오기 실패:', error);
    statusEl.classList.add('projects__status--error');
    statusEl.textContent = '프로젝트 목록을 불러오지 못했어요. 잠시 후 새로고침해 주세요.';
  }
}

loadProjects();

/* ---------- Footer 연도 ---------- */
document.querySelector('.footer__year').textContent = new Date().getFullYear();
