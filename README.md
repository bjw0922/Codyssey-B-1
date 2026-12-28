# 배지원 개발 포트폴리오

컴퓨터공학 전공자로서 AI, 컴퓨터 비전 및 소프트웨어 개발의 학습 과정과 GitHub 프로젝트를 소개하는 반응형 웹사이트입니다. Codyssey 웹 기초 미션을 위해 외부 UI 라이브러리 없이 제작했습니다.
링크: https://bjw0922.github.io/Codyssey-B-1/

## 사용 기술

| 기술 | 적용 내용 |
|---|---|
| HTML5 | 시맨틱 태그, 앵커 링크, 이미지 대체 텍스트, label 연결 |
| CSS3 | CSS 변수, Flexbox, Grid, 모바일 퍼스트, 미디어 쿼리, transition |
| JavaScript (ES6+) | DOM 이벤트, 상태 관리, 배열 메서드, 비동기 fetch |
| GitHub REST API | 공개 저장소 목록 조회 |
| Web Storage | 다크 모드 설정 저장 |
| Intersection Observer | 스크롤 등장 애니메이션 |
| VS Code + Live Server | 로컬 개발 서버 |

사이트 실행에는 npm, Python, 외부 라이브러리 또는 API 토큰이 필요하지 않습니다. 인터넷 연결은 GitHub 저장소 조회에 필요합니다.

## 실행 방법

1. ZIP을 압축 해제한 뒤 VS Code에서 `Codyssey-Portfolio` 폴더를 엽니다.
2. 확장 탭에서 **Live Server**(Ritwick Dey)를 검색해 설치합니다.
3. `index.html` 파일을 열고 마우스 오른쪽 버튼 → **Open with Live Server**를 선택합니다.
4. 브라우저에 열린 페이지에서 각 기능을 확인합니다.

대체 방법으로 폴더의 터미널에서 `python -m http.server 5500`을 실행하고 브라우저에서 `http://localhost:5500`으로 접속해도 됩니다.

## 파일 구조

```text
Codyssey-Portfolio/
├── index.html               # 시맨틱 페이지 구조
├── css/
│   └── style.css            # 레이아웃, 반응형, 테마
├── js/
│   └── main.js              # DOM 이벤트, API, 폼, 상태 관리
├── images/
│   └── profile.png          # GitHub 공개 프로필 이미지
├── docs/
│   ├── screenshots/         # 화면 검증 사진
│   └── verification.md      # 시연 및 검증 절차
├── tests/
│   └── smoke.cjs            # 선택적 브라우저 자동 테스트
├── .vscode/extensions.json  # Live Server 확장 추천
├── .nojekyll                # GitHub Pages 정적 파일 제공
├── .gitignore
└── README.md
```

## 주요 기능

- Home / About / Skills / Projects / Contact / Footer 섹션 및 메뉴 이동
- 모바일 햄버거 메뉴, 부드러운 앵커 이동, 맨 위로 이동 버튼
- 다크 모드 전환 및 localStorage 저장 (키: `portfolio-theme`)
- 시스템 다크 모드 감지 (사용자가 직접 설정한 값 우선)
- IntersectionObserver를 이용한 섹션 등장 효과
- GitHub API의 로딩·성공·오류·빈 데이터 UI 및 재시도
- 언어별 프로젝트 필터링
- Home 타이핑 효과
- 문의 폼 필수 입력 및 이메일 형식 검증, 필드별 오류·성공 표시

문의 폼은 프런트엔드 학습용입니다. 실제 이메일 전송은 구현하지 않았으며, 성공 메시지는 입력 검증 완료를 뜻합니다. 별도 Formspree/EmailJS 계정이나 개인정보를 가정하지 않았습니다.

## 인터랙션 설정값

| 기능 | 설정값 |
|---|---|
| 모바일 | 768px 미만 |
| 태블릿 | 768px 이상 |
| 데스크톱 | 1024px 이상 |
| 네비게이션 배경 변경 | 스크롤 60px 이상 |
| 스크롤 Top 표시 | 스크롤 300px 이상 |
| Observer threshold | 0.2 (섹션의 제목 요소 관찰) |
| API 요청 타임아웃 | 15초 |
| 타이핑 간격 | 120ms |

동작 줄이기(prefers-reduced-motion)를 선택한 경우 부드러운 스크롤, 등장 및 타이핑 효과가 줄어듭니다. 키보드 탐색, ARIA 상태, 포커스 표시를 지원합니다.

## API 연동

```text
https://api.github.com/users/bjw0922/repos?sort=updated&direction=desc&per_page=100
```

최대 100개의 공개 저장소를 최근 업데이트 기준으로 조회합니다. 2026-12-28 확인한 공개 저장소 응답은 4개입니다. 사이트는 정적 샘플이 아니라 접속할 때 API를 호출합니다. 인증 없는 호출은 일반적으로 시간당 60회로 제한되므로 짧은 시간 내 반복 호출하지 않습니다. 403/429 응답, 네트워크 실패, 시간 초과, 기타 HTTP 오류를 화면에서 처리합니다. API 결과를 HTML로 만들 때 문자열 이스케이프와 링크 검증을 적용했습니다.

## 학습 핵심: 이벤트 → 상태 → 렌더링

| 이벤트 | 상태 변경 | 렌더링 |
|---|---|---|
| 테마 버튼 클릭 | `theme` 변경, localStorage 저장 | `renderTheme()` → data-theme, 버튼 아이콘·ARIA |
| 메뉴 버튼 클릭 | active 클래스 토글 | 메뉴 표시·숨김 |
| API 요청 및 응답 | `projectState.status`, repos, error | `renderProjects()` → 로딩/성공/오류/빈 상태 |
| 언어 버튼 클릭 | `projectState.filter` | `filter()` → `map()` → 카드 목록 갱신 |
| 문의 입력/제출 | `formState.errors` | `renderField()` → 필드별 오류 표시 |
| 스크롤 | scrollY 값을 읽음 | 헤더, Top 버튼 갱신 |

### 주요 코드 설명

- **시맨틱 HTML**: header, nav, main, section, article, footer로 문서의 각 영역에 의미를 부여했습니다. 접근성과 구조 파악에 도움이 됩니다.
- **Flexbox와 Grid**: Flexbox는 로고와 메뉴를 한 방향으로 배치하고, Grid는 열과 행을 기반으로 기술 및 저장소 카드를 배치합니다. `auto-fit`과 `minmax()`로 화면 크기에 따라 열 수가 바뀝니다.
- **DOM 조작**: `querySelector()`로 요소를 선택하고 `addEventListener()`로 클릭·입력 등의 이벤트에 함수를 연결합니다. `classList`, `textContent`, `innerHTML`로 화면을 변경합니다.
- **ES6+**: 화살표 함수는 간결한 콜백에 쓰고, 구조분해 할당은 API 객체에서 이름·언어 같은 필요한 속성을 추출합니다. `map()`은 카드 HTML을 만들고, `filter()`는 조건에 맞는 저장소만 선택하며, `forEach()`는 각 입력 요소에 이벤트를 등록합니다.
- **비동기 처리**: `async/await`는 네트워크 요청의 완료를 기다리는 코드를 자연스럽게 작성하게 합니다. `try/catch`로 실패를 처리하고 `finally`에서 화면을 다시 그립니다.
- **폼 검증**: `event.preventDefault()`로 기본 폼 제출을 막고, 필수값과 이메일 정규식을 검사한 뒤 메시지를 출력합니다.

### 이벤트 연결 방식: addEventListener와 onclick 비교 (#9)

HTML의 `onclick` 속성은 마크업 내부에 클릭 시 실행할 JavaScript를 직접 작성합니다. DOM 요소의 `onclick` 프로퍼티에 함수를 대입하는 방식도 있으며, 이 프로퍼티에는 한 번에 하나의 핸들러만 지정할 수 있어 다시 대입하면 기존 핸들러가 교체됩니다. 반면 `addEventListener('click', handler)`는 JavaScript 파일에서 이벤트 종류와 콜백 함수를 등록하며, 동일한 요소·이벤트에 서로 다른 여러 리스너를 등록할 수 있습니다.

```html
<!-- 비교용 예시: 실제 프로젝트에서는 사용하지 않음 -->
<button onclick="toggleMenu()">메뉴</button>
```

```javascript
// 실제 프로젝트와 같은 이벤트 등록 방식
const menuToggle = document.querySelector('#menu-toggle');
const navMenu = document.querySelector('#nav-menu');
menuToggle.addEventListener('click', () => {
  navMenu.classList.toggle('active');
});
```

두 방식 모두 클릭 이벤트가 발생하면 연결된 함수가 실행됩니다. 이 프로젝트에서는 HTML이 구조만 담당하고 JavaScript가 동작을 담당하도록 `addEventListener()`를 선택했습니다. 이를 통해 유지보수가 쉬워지고, 클릭 외에도 input, submit, scroll 등 다양한 이벤트를 동일한 방식으로 등록할 수 있습니다. 필요하면 해당 함수 참조를 사용하여 `removeEventListener()`로 리스너를 제거할 수도 있습니다.

### STATE(상태) 객체와 개별 변수의 차이 (#14)

상태(STATE)는 현재 화면이나 프로그램의 동작을 결정하는 데이터입니다. 일반 변수도 상태를 저장할 수 있습니다. 예를 들어 테마처럼 하나의 값만 관리할 때는 `let theme` 하나로 충분합니다. 하지만 프로젝트 목록에는 요청 상태, 저장소 데이터, 필터 조건, 오류 메시지가 서로 연관되어 있습니다.

```javascript
// 개별 변수로 관리하는 방식 (비교 예시)
let status = 'loading';
let repos = [];
let filter = 'all';
let error = '';

// 실제 프로젝트의 상태 객체 방식
const projectState = {
  status: 'loading',
  repos: [],
  filter: 'all',
  error: ''
};
```

| 개별 변수 | 상태 객체 |
|---|---|
| 값이 적고 독립적인 경우 간단하다. | 관련 데이터를 한 객체에 묶어 관리하기 좋다. |
| 상태가 늘어나면 여러 변수를 각각 추적해야 한다. | `projectState.status`, `projectState.repos`처럼 소속이 명확하다. |
| 여러 값의 현재 상태를 따로 확인해야 한다. | 관련 값을 한 곳에서 확인하고 렌더링에 함께 사용할 수 있다. |

`const`는 객체 자체를 다른 객체로 재할당하는 것을 막지만 객체의 속성은 수정할 수 있습니다. `loadProjects()`는 요청 시작 시 `projectState.status = 'loading'`으로 바꾸고, 응답에 따라 success/empty/error로 변경합니다. `renderProjects()`는 이 객체의 상태를 읽어 로딩 메시지, 프로젝트 카드, 빈 메시지 또는 오류 및 재시도 버튼을 표시합니다. 필터 클릭 시에는 `projectState.filter`만 변경하고 같은 렌더링 함수를 실행합니다. 상태와 DOM 업데이트를 구분하여 기능별 UI를 일관되게 관리합니다. 향후 React의 상태 관리 개념을 이해하기 위한 기초입니다.

### 보너스 과제 구현 현황

- [x] 프로젝트 언어별 필터링
- [x] Hero 섹션 타이핑 효과
- [x] 시스템 다크 모드 감지
- [x] Formspree 기반 실제 이메일 전송

### Hero 타이핑 효과

- 홈페이지 접속 시 인사말이 한 글자씩 나타난다.
- setTimeout()을 활용하여 120ms 간격으로 글자를 출력한다.
- partIndex와 charIndex로 현재 출력 상태를 관리한다.
- textContent를 통해 DOM을 동적으로 변경한다.
- 모든 글자가 출력되면 함수를 종료한다.
- 시스템의 애니메이션 감소 설정을 지원한다.

### 실제 이메일 전송

- Formspree API를 이용하여 문의 내용을 전송한다.
- fetch()와 async/await로 비동기 POST 요청을 처리한다.
- 기존 필수값 및 이메일 형식 검증을 유지한다.
- 전송 중에는 제출 버튼을 비활성화한다.
- 전송 성공 및 실패 상태를 화면에 표시한다.
- 전송 실패 시 기존 입력값을 유지한다.
- 외부 JavaScript 라이브러리를 사용하지 않는다.

### 모바일 퍼스트 설계 이유 (#15)

모바일 퍼스트(Mobile First)는 가장 작은 화면에 필요한 기본 CSS를 먼저 정의하고, 화면이 넓어질 때 `min-width` 미디어 쿼리로 배치를 확장하는 방식입니다. 좁은 화면에서도 내용과 주요 기능을 사용할 수 있도록 우선 설계하면 큰 화면에 맞춘 복잡한 배치를 작은 화면에서 제거하는 작업을 줄일 수 있고, 공통 스타일을 재사용하면서 필요한 변경만 추가할 수 있습니다.

| 화면 크기 | 실제 CSS의 적용 및 변화 |
|---|---|
| 768px 미만 (기본 모바일) | 햄버거 버튼 표시, 네비게이션 메뉴 기본 숨김, Home·About·Contact 세로 배치 |
| 768px 이상 (태블릿) | 햄버거 버튼 숨김, 가로 메뉴 표시, Home·About·Contact를 2열 배치로 확장 |
| 1024px 이상 (데스크톱) | 섹션 여백, 메뉴 간격, 프로필 폭 및 카드 간격 확대 |

기본 스타일에 `.nav-menu { display: none; }`를 설정한 뒤 `@media (min-width: 768px)`에서 `.nav-menu { display: flex; }`로 전환합니다. Projects 카드는 기본부터 Grid의 `auto-fit`과 `minmax()`를 사용하므로 사용 가능한 공간에 맞춰 열 개수가 자연스럽게 바뀝니다. 이렇게 모바일에서 필요한 기능부터 완성한 후 큰 화면에서 레이아웃을 단계적으로 확장했습니다.

## GitHub Pages 배포

현재 배포 상태: **미배포 (GitHub 새 저장소 생성 및 Pages 설정 필요)**.

- 예정 저장소: `https://github.com/bjw0922/Codyssey-Portfolio`
- 예정 페이지: `https://bjw0922.github.io/Codyssey-Portfolio/`

위 주소들은 동일한 이름으로 새 저장소 생성 및 배포 완료 후 사용할 주소입니다. 현재 접속 가능한 배포 URL이라는 의미는 아닙니다.

1. GitHub 로그인 후 New repository를 클릭하고 이름을 `Codyssey-Portfolio`, 공개 범위를 Public으로 설정합니다. README 초기 생성 옵션은 선택하지 않습니다.
2. 압축 해제한 프로젝트 폴더의 VS Code 터미널에서 다음을 실행합니다.

```bash
git init
git add .
git commit -m "feat: build responsive portfolio with vanilla JavaScript"
git branch -M main
git remote add origin https://github.com/bjw0922/Codyssey-Portfolio.git
git push -u origin main
```

3. 저장소의 **Settings → Pages → Build and deployment**에서 Source를 Deploy from a branch, 브랜치를 main, 폴더를 /(root)로 선택하고 Save합니다.
4. Pages에 표시되는 실제 URL을 열어 메뉴, 다크 모드, GitHub 프로젝트 및 문의 폼을 확인합니다.
5. 배포 완료 후 이 README의 배포 상태를 완료로 바꾸고 실제 확인한 URL을 기록한 뒤 커밋·푸시합니다.

## 스크린샷

2026-12-28 Chromium에서 청색 테마 적용 후 다시 촬영한 실행 화면입니다. 정상 상태는 당일 GitHub API에서 가져온 공개 저장소 4개의 응답을 테스트에 재사용했고, 로딩/403/빈 상태는 모의 응답으로 재현했습니다.

### 데스크톱

![데스크톱 전체 화면](docs/screenshots/desktop.png)

### 모바일

![모바일 전체 화면](docs/screenshots/mobile.png)

[햄버거 메뉴 펼친 화면](docs/screenshots/mobile-menu.png)

### 다크 모드

![다크 모드 전체 화면](docs/screenshots/dark-mode.png)

### API 상태

| 로딩 | 에러(403) | 빈 상태 |
|---|---|---|
| ![로딩 중](docs/screenshots/api-loading.png) | ![요청 제한 및 재시도](docs/screenshots/api-error.png) | ![빈 데이터](docs/screenshots/api-empty.png) |

자동 검증 로그: [test-results.txt](docs/test-results.txt). 실제 GitHub Pages 배포 URL은 생성 후 별도 확인해야 합니다.

## 직접 시연

[기능별 시연 및 검증 안내](docs/verification.md)를 참고하세요.
