# 과제 시연 및 검증 가이드

## 발표 순서

1. VS Code 탐색기에서 index.html, css/, js/, images/ 구조를 보여줍니다.
2. Live Server로 실행한 데스크톱 화면에서 6개 섹션과 CTA 링크를 확인합니다.
3. 스크롤을 내려 등장 애니메이션, 헤더 배경 변경(60px) 및 Top 버튼(300px)을 보여줍니다.
4. 다크 모드 버튼을 누른 뒤 새로고침해 유지되는 것을 확인합니다.
5. Chrome 개발자 도구(F12)의 기기 도구 모음(Ctrl+Shift+M)을 활성화해 모바일 390px, 태블릿 768px, 데스크톱 1440px에서 레이아웃을 확인합니다. 모바일에서 메뉴를 두 번 클릭하고 각 앵커를 클릭해 메뉴가 닫히는 것도 보여줍니다.
6. Projects의 언어 필터로 목록을 바꾸고 GitHub 링크를 클릭합니다.
7. Contact 폼을 비운 상태로 제출해 필수 입력 오류를 확인합니다. 이메일에 `abc`를 입력해 형식 오류를 확인합니다. 이름(테스트), 이메일(test@example.com), 메시지(테스트 문의)를 채우고 제출 성공 메시지를 확인합니다.
8. GitHub Pages 배포 URL을 열어 동일하게 동작하는지 확인합니다.

## API 상태 시연

- 성공: 정상적인 온라인 상태에서 페이지를 열면 실제 저장소 목록이 표시됩니다.
- 로딩: 개발자 도구 Network 탭에서 속도 제한을 Slow 3G로 설정하고 새로고침합니다.
- 에러: Network 탭에서 Offline으로 바꾸고 새로고침합니다. 로컬 서버에 접속 자체가 안 되는 경우 Network request blocking에서 `*api.github.com/users/*/repos*`만 차단한 다음 새로고침합니다. 오류와 다시 시도 버튼이 표시됩니다. 차단 해제/온라인 전환 후 다시 시도를 누릅니다.
- 빈 상태: 학습용으로 js/main.js의 GITHUB_USERNAME을 공개 저장소가 없는 확인된 계정으로 바꿔 테스트하거나 아래 자동 테스트처럼 API 응답을 []로 모의합니다. 시연 후 반드시 bjw0922로 되돌립니다.
- 403: 의도적으로 GitHub 호출을 반복해 제한을 유발하지 않습니다. 자동 테스트에서 HTTP 403 응답을 모의합니다.

## 선택: 자동 테스트 실행

웹사이트 자체는 외부 라이브러리를 사용하지 않습니다. 테스트 도구는 개발 검증 전용입니다.

프로젝트 폴더에서 Live Server를 실행한 뒤, Node.js가 설치되어 있다면 별도 터미널에서:

```bash
npm install --no-save playwright
npx playwright install chromium
# Live Server 기본 URL을 테스트에 사용한다.
```

PowerShell:

```powershell
$env:TEST_URL="http://127.0.0.1:5500"
node tests/smoke.cjs
```

WSL 또는 Bash:

```bash
TEST_URL=http://127.0.0.1:5500 node tests/smoke.cjs
```

자동 테스트는 일관된 상태 확인을 위해 API 응답을 모의하며, 기본적으로 두 개의 예시 저장소를 사용합니다. 실제 API 응답 JSON 파일을 제공하려면 `REPOS_JSON` 환경변수에 경로를 지정할 수 있습니다. 브라우저 실행 경로를 직접 지정하려면 `CHROMIUM_PATH` 환경변수를 사용합니다.

## 최종 제출 체크리스트

- [ ] VS Code Live Server 실행 확인
- [ ] 데스크톱, 모바일, 다크 모드 스크린샷 확인
- [ ] GitHub 저장소 URL 기록
- [ ] GitHub Pages URL 접속 및 페이지 기능 확인
- [ ] README에 실제 배포 URL 추가 후 커밋
- [ ] 평가 페이지에 저장소 URL, 배포 URL, 스크린샷 제출
