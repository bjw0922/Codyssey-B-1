'use strict';

// 1. DOM 선택 + 사용자 설정 상태
const root = document.documentElement;
const header = document.querySelector('#header');
const themeToggle = document.querySelector('#theme-toggle');
const themeIcon = document.querySelector('#theme-icon');
const menuToggle = document.querySelector('#menu-toggle');
const navMenu = document.querySelector('#nav-menu');
const scrollTopButton = document.querySelector('#scroll-top');
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const getSavedTheme = () => {
  try { return localStorage.getItem('portfolio-theme'); }
  catch { return null; }
};

let savedTheme = getSavedTheme();
let theme = savedTheme === 'dark' || savedTheme === 'light'
  ? savedTheme : (systemTheme.matches ? 'dark' : 'light');

// 상태 → DOM 업데이트: data-theme 속성이 CSS 변수에 연결된다.
const renderTheme = () => {
  const isDark = theme === 'dark';
  root.dataset.theme = theme;
  themeIcon.textContent = isDark ? '☀' : '☾';
  themeToggle.setAttribute('aria-pressed', String(isDark));
  themeToggle.setAttribute('aria-label', isDark ? '라이트 모드 켜기' : '다크 모드 켜기');
};

themeToggle.addEventListener('click', () => {
  theme = theme === 'light' ? 'dark' : 'light';
  savedTheme = theme;
  try { localStorage.setItem('portfolio-theme', theme); }
  catch { /* 저장 불가 환경에서도 현재 페이지의 테마는 바뀐다. */ }
  renderTheme();
});
systemTheme.addEventListener('change', (event) => {
  if (savedTheme === 'light' || savedTheme === 'dark') return;
  theme = event.matches ? 'dark' : 'light';
  renderTheme();
});
renderTheme();

// 2. 메뉴 토글 및 앵커 이동(CSS scroll-behavior 사용)
const closeMenu = () => {
  navMenu.classList.remove('active');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', '메뉴 열기');
};

menuToggle.addEventListener('click', () => {
  const isOpen = navMenu.classList.toggle('active');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? '메뉴 닫기' : '메뉴 열기');
});
document.querySelectorAll('.nav-menu a').forEach((link) => {
  link.addEventListener('click', closeMenu);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && navMenu.classList.contains('active')) {
    closeMenu();
    menuToggle.focus();
  }
});
window.matchMedia('(min-width: 768px)').addEventListener('change', closeMenu);

// 3. 스크롤 상태 → 헤더 스타일 및 Top 버튼
const updateScrollUI = () => {
  const y = window.scrollY;
  header.classList.toggle('scrolled', y >= 60);
  scrollTopButton.hidden = y < 300;
};
window.addEventListener('scroll', updateScrollUI, { passive: true });
scrollTopButton.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
});
updateScrollUI();

// 4. 화면에 표시된 요소를 한 번만 애니메이션 처리한다.
// 큰 섹션(프로젝트 카드 다수)도 관찰할 수 있도록 섹션 제목을 관찰한다.
const sections = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const section = entry.target.closest('.reveal');
      section.classList.remove('pending');
      section.classList.add('visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.2 });
  sections.forEach((section) => {
    const title = section.querySelector('.section-heading .eyebrow');
    if (!title) return;
    section.classList.add('pending');
    observer.observe(title);
  });
}

// 5. GitHub API + 상태 관리
const GITHUB_USERNAME = 'bjw0922';
const API_URL = `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&direction=desc&per_page=100`;
const projectGrid = document.querySelector('#project-grid');
const projectStatus = document.querySelector('#project-status');
const filters = document.querySelector('#project-filters');

const projectState = {
  status: 'loading', // loading | success | error | empty
  repos: [],
  filter: 'all',
  error: ''
};

// 외부 API 데이터는 HTML에 삽입하기 전에 이스케이프한다.
const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));

const safeRepoURL = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname === 'github.com' ? url.href : '#projects';
  } catch { return '#projects'; }
};

const makeProjectCard = (repo) => {
  const { name, description, language, stargazers_count, forks_count, html_url } = repo;
  return `
    <article class="project-card">
      <h3><a href="${escapeHTML(safeRepoURL(html_url))}" target="_blank" rel="noopener noreferrer">${escapeHTML(name)} ↗</a></h3>
      <p>${escapeHTML(description || '등록된 프로젝트 설명이 없습니다.')}</p>
      <div class="project-meta">
        <span class="language">${escapeHTML(language || '기타')}</span>
        <span>★ ${escapeHTML(stargazers_count ?? 0)}</span>
        <span>⑂ ${escapeHTML(forks_count ?? 0)} forks</span>
      </div>
    </article>`;
};

// 언어별 필터 버튼: 실제 데이터에서 언어 목록을 자동으로 구성
const renderFilters = () => {
  const languages = [...new Set(projectState.repos.map((repo) => repo.language || '기타'))].sort();
  const choices = [{ value: 'all', label: '전체' }, ...languages.map((language) => ({ value: language, label: language }))];
  filters.innerHTML = choices.map(({ value, label }) => `
    <button type="button" class="filter-button ${projectState.filter === value ? 'active' : ''}"
      data-filter="${escapeHTML(value)}" aria-pressed="${projectState.filter === value}">
      ${escapeHTML(label)}
    </button>`).join('');
  filters.hidden = false;
};

// API 상태를 한 화면에서 일관되게 렌더링한다.
const renderProjects = () => {
  projectGrid.innerHTML = '';
  projectGrid.setAttribute('aria-busy', String(projectState.status === 'loading'));
  projectStatus.hidden = false;
  filters.hidden = true;

  if (projectState.status === 'loading') {
    projectStatus.innerHTML = '<span class="spinner" aria-hidden="true"></span> 프로젝트 로딩 중...';
  } else if (projectState.status === 'error') {
    projectStatus.innerHTML = `<strong>프로젝트를 불러올 수 없습니다.</strong>
      <p class="error-detail">${escapeHTML(projectState.error)}</p>
      <button type="button" class="button secondary" id="retry-button">다시 시도</button>`;
    document.querySelector('#retry-button').addEventListener('click', loadProjects);
  } else if (projectState.status === 'empty') {
    projectStatus.textContent = '표시할 프로젝트가 없습니다.';
  } else {
    renderFilters();
    const visibleRepos = projectState.repos.filter((repo) =>
      projectState.filter === 'all' || (repo.language || '기타') === projectState.filter);
    if (visibleRepos.length === 0) {
      projectStatus.textContent = '표시할 프로젝트가 없습니다.';
      return;
    }
    projectStatus.hidden = true;
    projectGrid.innerHTML = visibleRepos.map(makeProjectCard).join('');
  }
};

async function loadProjects() {
  projectState.status = 'loading';
  projectState.error = '';
  projectState.filter = 'all';
  renderProjects();
  // 오래 응답하지 않는 네트워크에서는 15초 후 에러 UI를 표시한다.
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(API_URL, { signal: controller.signal });
    if (response.status === 403 || response.status === 429) {
      throw new Error('GitHub 요청 제한에 도달했거나 접근이 제한되었습니다. 잠시 후 다시 시도하세요.');
    }
    if (!response.ok) throw new Error(`GitHub 응답 오류 (HTTP ${response.status})`);
    const repos = await response.json();
    if (!Array.isArray(repos)) throw new Error('저장소 데이터 형식이 올바르지 않습니다.');
    projectState.repos = repos;
    projectState.status = repos.length > 0 ? 'success' : 'empty';
  } catch (error) {
    projectState.repos = [];
    projectState.status = 'error';
    projectState.error = error.name === 'AbortError' ? '요청 시간이 초과되었습니다.' : error.message;
  } finally {
    clearTimeout(timeout);
    renderProjects();
  }
}

filters.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-filter]');
  if (!button) return;
  projectState.filter = button.dataset.filter;
  renderProjects();
  // 필터 버튼을 다시 렌더링한 후 키보드 포커스를 유지한다.
  [...filters.querySelectorAll('button')].find((item) => item.dataset.filter === projectState.filter)?.focus();
});
loadProjects();

// 6. Contact 폼: 입력 → 검사 결과 상태 → 오류 메시지 렌더링
const form = document.querySelector('#contact-form');
const successMessage = document.querySelector('#form-success');
const fields = [...form.querySelectorAll('input, textarea')];
const formState = { errors: {}, submitted: false };

const validateField = (field) => {
  const value = field.value.trim();
  if (!value) {
    const labels = { name: '이름을', email: '이메일을', message: '메시지를' };
    return `${labels[field.name]} 입력하세요.`;
  }
  if (field.name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return '올바른 이메일 형식을 입력하세요.';
  }
  return '';
};
const renderField = (field) => {
  const error = formState.errors[field.name] || '';
  document.querySelector(`#${field.id}-error`).textContent = error;
  field.setAttribute('aria-invalid', String(Boolean(error)));
};
fields.forEach((field) => {
  field.addEventListener('input', () => {
    successMessage.hidden = true;
    formState.errors[field.name] = validateField(field);
    renderField(field);
  });
});
form.addEventListener('submit', async (event) => {
  // 1. 브라우저 기본 폼 제출 방지
  event.preventDefault();
  // 필요한 HTML 요소 선택
  const errorMessage = document.querySelector('#form-error');
  const submitButton = form.querySelector('button[type="submit"]');
  // 이미 전송 중이라면 중복 요청 방지
  if (submitButton.disabled) return;
  // 2. 제출 상태 변경 및 기존 메시지 숨기기
  formState.submitted = true;
  successMessage.hidden = true;
  errorMessage.hidden = true;
  // 3. 기존 유효성 검사 실행
  fields.forEach((field) => {
    formState.errors[field.name] = validateField(field);
    renderField(field);
  });
  // 잘못된 입력값이 있는지 확인
  const firstInvalid = fields.find(
    (field) => formState.errors[field.name]
  );
  // 잘못된 입력값이 존재하면 전송하지 않음
  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }
  // 4. 전송 중 버튼 상태 변경
  submitButton.disabled = true;
  submitButton.textContent = '전송 중...';
  try {
    // 5. 입력 데이터를 FormData 객체로 변환
    const formData = new FormData(form);
    // 6. Formspree 서버에 비동기 요청
    const response = await fetch(form.action, {
      method: 'POST',
      body: formData,
      headers: {
        'Accept': 'application/json'
      }
    });
    // 서버에서 정상 응답이 오지 않은 경우
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    // 7. 정상 접수 시 입력값 초기화
    form.reset();
    formState.errors = {};
    formState.submitted = false;
    fields.forEach(renderField);
    // 접수 완료 메시지 표시
    successMessage.hidden = false;
  } catch (error) {
    // 8. 전송 실패 메시지 표시
    errorMessage.hidden = false;
    console.error('문의 전송 오류:', error);
  } finally {
    // 9. 성공 여부와 관계없이 버튼 복구
    submitButton.disabled = false;
    submitButton.textContent = '문의 제출 →';
  }
});

// 7. 선택 기능: 타이핑 효과(사용자가 동작 줄이기를 선택했으면 생략)


// 7. Home 섹션 타이핑 효과

// 타이핑할 HTML 요소 선택
const typingElements = [
  document.querySelector('#typing-greeting'),
  document.querySelector('#typing-name'),
  document.querySelector('#typing-ending')
];

// 시스템의 애니메이션 감소 설정 확인
if (!reducedMotion.matches) {

  // 각 요소의 기존 문자열 저장
  const texts = typingElements.map(element => element.textContent);

  // 기존 화면의 문자열 지우기
  typingElements.forEach(element => {
    element.textContent = '';
  });

  // 현재 문장과 글자의 위치를 저장
  let partIndex = 0;
  let charIndex = 0;

  // 타이핑 함수
  const typeNext = () => {

    // 모든 문장을 출력했다면 종료
    if (partIndex >= texts.length) return;

    // 현재 문장의 글자를 하나씩 출력
    typingElements[partIndex].textContent =
      texts[partIndex].slice(0, ++charIndex);

    // 현재 문장의 출력이 끝났다면
    if (charIndex >= texts[partIndex].length) {

      // 다음 문장으로 이동
      partIndex++;

      // 글자 위치 초기화
      charIndex = 0;
    }

    // 120ms 후 반복 실행
    setTimeout(typeNext, 120);
  };

  // 타이핑 효과 시작
  typeNext();
}
