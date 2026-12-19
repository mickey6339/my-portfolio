# 기본과제 제출 전 체크리스트

확인 환경: 2026-12-18, 실제 Chrome 159.0.8154.110, Playwright로 브라우저 조작. 체크는 정적 코드 검사와 실제 브라우저 검사 근거가 있는 항목에만 표시합니다. `browser-results.json`은 로컬, `deployed-results.json`은 배포 후 검사입니다. 테스트용 GitHub 응답과 실제 API 결과를 구분합니다.

## HTML 및 파일 연결

- [x] index.html 정상 실행 — HTTP 응답 및 Chrome 로드
- [x] CSS와 JavaScript 연결 — 계산된 Flex/Grid 스타일과 실제 이벤트 동작
- [x] defer 적용 — 브라우저 DOM 검사
- [x] 시맨틱 태그 사용 — header/nav/main/section/article/footer 검사
- [x] Hero/About/Skills/Projects/Contact/Footer 존재 — DOM 검사
- [x] 이미지의 의미 있는 alt — 인물 사진 설명과 실제 이미지 로드 검사
- [x] 모든 폼 입력과 label 연결 — for/id 매칭 검사

## CSS 및 반응형

- [x] :root CSS 변수 — css/style.css 코드 검사
- [x] data-theme=dark 변수 — 코드 및 브라우저 테마 전환 검사
- [x] 네비게이션 Flexbox — 계산된 display 검사
- [x] 프로젝트 Grid, auto-fit, minmax — 코드 및 계산된 display 검사
- [x] 모바일 퍼스트 — 기본 1열 및 min-width 확장 코드 검사
- [x] 768px, 1024px 반응형 — 375/768/1024/1440px 브라우저 검사
- [x] 모바일 메뉴 숨김, 햄버거 표시 — 모바일 DOM 표시 상태와 클릭 검사
- [x] 버튼·카드 hover/transition — CSS 정의 검사 및 스크린샷 시각 검토
- [x] 카드 box-shadow — CSS 정의 검사
- [x] 가로 넘침 — 각 검사 폭에서 scrollWidth<=innerWidth. 전체 스크린샷에서 겹침 검토

## JavaScript 및 인터랙션

- [x] var 대신 const/let — js/main.js 코드 검사
- [x] HTML onclick 없음 — index.html 코드 검사
- [x] querySelector/querySelectorAll — 코드 검사 및 실제 요소 선택
- [x] textContent/innerHTML — 코드와 상태별 렌더링 검사
- [x] classList.add/remove/toggle — 코드 및 Observer·메뉴·오류 검사
- [x] click/submit/scroll/input 이벤트 — 각 브라우저 동작 검사
- [x] preventDefault — 메뉴 이동·폼 제출 후 페이지 유지 검사
- [x] 햄버거 열기·닫기 — 클릭 및 aria-expanded 검사
- [x] 메뉴 부드러운 이동 — scrollBehavior, 이동 위치 및 메뉴 닫힘 검사
- [x] 300px 이상 맨 위로 버튼 표시·복귀 — 400px 이동 후 클릭 검사
- [x] 60px 이상 헤더 변경 — 100px 이동 후 scrolled 클래스 검사
- [x] 다크 모드 및 새로고침 유지 — 실제 reload 후 data-theme 검사
- [x] Intersection Observer — 스크롤 후 visible 클래스와 실제 화면 검사, threshold 0.2
- [x] 폼 빈 값·잘못된 이메일 검출 — submit/input 검사
- [x] 이름 형식 검사 — 숫자·특수기호·한글 자모·한 글자·잘못된 구분자 오류, 한글/영문/악센트/하이픈/작은따옴표 이름 허용 및 수정 후 오류 해제 확인. 본명 여부 판별은 제외
- [x] 필드 근처 오류 — 각 field-error 내용 검사
- [x] 성공 안내 — 유효한 테스트 입력 후 완료 문구 검사. 실제 이메일 전송은 제외

## GitHub API

- [x] 본인 사용자명 — mickey6339 요청 URL 및 실제 공개 저장소 응답 확인
- [x] fetch/async/await/try/catch — 코드 검사
- [x] 로딩 — 응답 지연을 주입해 로딩 UI 확인
- [x] 성공 카드 — 테스트 응답과 실제 API 각각 확인
- [x] 오류 안내·재시도 — 403 주입 후 버튼, 재시도 응답 전환 확인
- [x] 빈 목록 — 빈 배열을 주입해 empty 문구 확인
- [x] 403 레이트 리밋 — 요청 제한 안내 확인. 실제 제한을 소진하지 않음
- [x] 불필요한 요청 방지 — 캐시 상태에서 reload 후 API 요청 0회 확인

## 상태 관리

- [x] 3개 이상 상태→렌더링 — README의 테마·메뉴·API·폼 표와 코드 대조
- [x] 이벤트→상태→DOM 연결 — renderTheme/renderMenu/renderProjects/renderField 호출 흐름 확인

## 브라우저 및 배포

- [x] 설치된 Chrome 확인 — 159.0.8154.110에서 테스트. 설치 버전이 배포 채널의 최신인지 별도 업데이트 확인은 하지 않음
- [ ] Chrome 업데이트 화면에서 최신 버전 여부 확인 — 설치된 실제 Chrome에서 기능 검사는 완료했으나 업데이트 조회는 미실시
- [x] 데스크톱 화면 — screenshots/desktop.png
- [x] 모바일 화면 — screenshots/mobile.png
- [x] 라이트·다크 — screenshots/desktop.png, dark.png
- [x] GitHub Pages 배포 주소에서 기능 재검사 — deployed-results.json의 전체 브라우저 검사 PASS
- [x] 배포 이미지/CSS/JS 경로 확인 — 배포 DOM 이미지 로드, 계산된 스타일 및 이벤트 동작 PASS
- [x] 로컬 Console 치명적 JS 오류 없음 — pageerror 0개. 오류 주입 테스트의 의도적 네트워크 실패와 구분
- [x] 배포 Console 치명적 JS 오류 없음 — deployed-results.json의 pageerror 0개

## 별도 확인 및 제외

- [x] VS Code Live Server 확장 v5.7.10 설치 — CLI 설치 성공 확인, .vscode 설정 준비
- [ ] VS Code 내부 Live Server 실제 실행 — 실제 VS Code가 Restricted Mode이고 Live Server 명령이 나타나지 않음. Python HTTP 서버와 실제 배포 주소 검증으로 대체했으나 이 항목은 완료로 표시하지 않음
- [x] 실제 VS Code 개발 화면 캡처 — screenshots/vscode-development.png, 폴더·HTML·CSS/JS 연결·defer 확인. Live Server 실행 증빙과 구분
- [x] About 자기소개와 원형 프로필 이미지 함께 배치 — 실제 이미지 로드와 캡처 확인
- [x] 간격 CSS 변수 실제 활용 — About 사진 여백·필터 간격에 var(--space) 사용
- [x] 언어별 프로젝트 필터 — 전체/JavaScript/기타 전환 검사, bonus-results.json
- [x] 타이핑 효과 — 중간 문자열과 완성 문자열 검사, 움직임 줄이기 즉시 표시 검사
- [x] 시스템 테마 감지 — 저장값 없는 dark/light, 시스템 변경, 수동 선택 우선·reload 검사
- [x] 가입 없는 선택 범위 확정 — 언어별 필터와 타이핑, 추가 시스템 테마 유지
- 실제 이메일 전송·Formspree 가입: 사용자 선택으로 제외. 미완료 제출 항목으로 집계하지 않음
- [x] 언어 필터와 타이핑의 상태·타이머·DOM 동작 원리를 README에 코드와 함께 설명
- [x] 데스크톱·모바일·다크 스크린샷 파일 확보
- [x] README와 페이지에서 스크린샷 링크 사용
- [x] 개발자 도구 없는 모바일 미리보기 — 390px iframe, 바깥 창 폭 유지, 메뉴 동작, 해제 버튼·양쪽 Esc·포커스 복귀 검사. tests/preview-results.json 및 screenshots/mobile-preview.png
- [x] 스크린샷 입력 필드에 개인정보·토큰·비밀번호를 넣지 않음
