# 이은희 | 배움에 사랑을 더하다

어린이 극단 활동과 AI를 향한 배움, 이웃에게 사랑을 나누고 싶은 마음을 소개하는 반응형 포트폴리오입니다.

- 저장소: https://github.com/mickey6339/my-portfolio
- 배포 주소: https://mickey6339.github.io/my-portfolio/ — 실제 배포 주소에서도 기능 재검사를 통과했습니다.
- GitHub API 사용자: `mickey6339`
- 기술: HTML5, CSS3, 순수 JavaScript. 프레임워크와 외부 실행 라이브러리를 사용하지 않습니다.

## 화면

각 화면은 Chrome에서 실제 GitHub API를 연결하고 촬영했습니다. 개인정보 대신 빈 문의 폼을 사용했습니다. 스크린샷은 `screenshots/`에 저장하며 페이지에서도 같은 파일로 확인할 수 있습니다.

[데스크톱 화면](screenshots/desktop.png) · [모바일 화면](screenshots/mobile.png) · [다크 모드 화면](screenshots/dark.png)

[VS Code 개발 화면](screenshots/vscode-development.png) — 실제 프로젝트 폴더, HTML 구조와 CSS/JS 연결, defer를 확인할 수 있습니다. 이 캡처는 코드 작성 환경의 증빙이며 Live Server 실행 증빙은 아닙니다.

![첫 화면 미리보기](screenshots/hero-preview.png)

전체 화면 3장은 위 링크를 눌러 확인할 수 있습니다. README에는 첫 화면만 표시해 긴 스크롤을 줄였습니다.

## 개발 환경과 실행

VS Code와 Live Server 확장 v5.7.10 설치를 확인했습니다. `.vscode/`에 추천 확장과 로컬 5500번 포트 설정을 준비했습니다. 실제 VS Code 창은 Restricted Mode이며 명령 팔레트에서 Live Server 명령이 나타나지 않았습니다. 따라서 VS Code 내부 Live Server 실행은 미확인으로 남깁니다. 사용자가 프로젝트 신뢰 여부를 직접 판단한 뒤 실행 가능한 상태에서 `index.html`의 **Open with Live Server**를 사용해 확인할 수 있습니다. 이번 자동 검증은 Python HTTP 서버와 실제 배포 주소를 Chrome에서 사용했습니다.

```powershell
python -m http.server 4174 --bind 127.0.0.1
# 브라우저에서 http://127.0.0.1:4174 접속
node --check js/main.js
node tests/browser-check.cjs
```

검증 스크립트는 이 작업 환경의 번들 Playwright 경로를 사용합니다. 다른 PC에서는 Playwright를 개발용으로 설치하고 require 경로를 수정해야 합니다. 웹사이트 자체에는 Playwright가 필요하지 않습니다.

```text
my-portfolio/
  index.html
  css/style.css
  js/main.js
  images/eunhee-portrait.png, favicon.svg
  screenshots/desktop.png, mobile.png, dark.png
  tests/browser-check.cjs, browser-results.json, CHECKLIST.md
  README.md
```

## 섹션과 시맨틱 구조

Hero는 인사말과 프로젝트 CTA, About은 확정한 자기소개, Skills는 현재 배우는 기술과 경험, Projects는 실제 GitHub 공개 저장소, Contact는 검증용 문의 폼입니다. Footer에는 저작권과 GitHub 링크를 배치했습니다. 실력 수준이나 경력 수치를 임의로 만들지 않고 학습 중이라는 표현을 사용했습니다. 프로필은 사용자가 제공한 실제 사진을 바탕으로 AI로 밝기와 구도를 다듬고 사용자가 선택한 보정 사진입니다. 상단 로고는 EUNHEE로 표시합니다.

`header`는 페이지 머리말, `nav`는 메뉴, `main`은 주요 내용, `section`은 주제별 구역, `article`은 독립적인 기술·프로젝트 카드, `footer`는 페이지 끝의 정보입니다. 의미에 맞는 태그를 사용하면 구조를 이해하고 보조 기기로 탐색하기 쉽습니다. 이미지의 alt는 정원에서 촬영한 인물 사진을 설명하며, 폼은 label의 for와 입력 요소의 id를 연결했습니다.

## CSS와 반응형

`:root`에 아이보리·갈색·골드·연두색, 글꼴, 간격, 모서리 변수를 정의하고 `[data-theme="dark"]`에서 색상 변수를 덮어씁니다. 버튼과 카드에는 hover, transition, 카드에는 box-shadow를 적용했습니다.

네비게이션은 한 줄 정렬에 알맞은 Flexbox, Projects는 가로·세로 카드 배치에 알맞은 Grid를 사용합니다. `repeat(auto-fit, minmax(min(100%, 290px), 1fr))`로 작은 화면에서도 카드 폭이 화면을 넘지 않게 했습니다. 기본은 모바일 한 열이며 768px에서 태블릿 배치, 1024px에서 데스크톱 메뉴로 확장합니다. 1024px 미만에서는 햄버거 메뉴를 사용합니다.

## JavaScript DOM과 이벤트

`js/main.js`는 defer로 HTML 파싱 이후 실행됩니다. `$()`는 querySelector를 감싼 함수이며, 앵커와 애니메이션 요소는 querySelectorAll 및 forEach로 순회합니다. const와 let만 사용합니다. textContent는 오류·상태 메시지, innerHTML은 이스케이프한 저장소 카드와 고정된 로딩 UI에 사용합니다. 외부 API 문자열은 escapeHTML, 링크는 safeRepoURL로 확인합니다.

`addEventListener`는 이벤트 코드를 JavaScript에 모아 HTML 구조와 동작을 분리하고 유지보수하기 쉽게 하려고 사용했습니다. HTML에 onclick이나 인라인 style 속성을 쓰지 않았습니다. click, input, submit, scroll 이벤트를 연결하고, 앵커 이동과 폼 제출은 preventDefault로 기본 동작을 막은 뒤 직접 처리합니다. classList의 add/remove/toggle로 애니메이션·오류·메뉴·헤더 클래스를 관리합니다.

## 테마와 스크롤

테마 버튼 클릭 시 state.theme을 바꾸고 renderTheme이 data-theme, 버튼 설명과 아이콘을 갱신합니다. `portfolio-theme` LocalStorage 키로 새로고침 후 유지합니다. 저장 접근이 제한되어도 현재 화면은 동작합니다. 시스템 테마 감지는 선택 과제이므로 아직 구현하지 않았습니다.

메뉴 클릭은 scrollIntoView의 smooth 동작을 사용합니다. 60px 이상에서 헤더 배경을 변경하고, 300px 이상에서 맨 위로 버튼을 표시합니다. Intersection Observer의 threshold는 **0.2**이며 관찰 영역에 들어오면 visible 클래스를 추가하고 관찰을 종료합니다. 움직임 줄이기 설정에서는 애니메이션을 생략합니다. JS를 쓰지 못해도 본문은 기본적으로 보입니다.

## 폼 검증

이름·이메일·메시지는 공백만 입력해도 필수값 오류입니다. 이름은 문자 2개 이상, 전체 80자 이하로 제한하고 숫자·불필요한 기호·한글 자모만 있는 입력을 거부합니다. 한글·영문 등 각 언어의 문자와 이름 사이 공백·하이픈·작은따옴표를 허용합니다. 예를 들어 `이은희`, `Eunhee Lee`, `Anne-Marie`, `O’Neil`은 허용하고 `123`, `은희123`, `@@`, `ㄱㄴ`은 오류입니다. 실제 본명이나 이름의 철자가 맞는지 확인하는 기능은 아닙니다. 이메일은 정규식과 type=email의 typeMismatch를 함께 확인합니다. input 이벤트는 state.form.values와 errors를 바꾸고 해당 필드 아래 오류와 aria-invalid를 갱신합니다. submit에서는 모든 필드를 다시 검사하고 첫 오류에 포커스를 이동합니다. 정상 입력은 성공 안내를 보여줍니다. **실제 이메일을 전송하지 않는 실습용 폼**임을 화면과 성공 메시지에 명시했습니다. 입력값은 LocalStorage나 서버에 저장하지 않습니다.

## GitHub API 상태

`loadProjects()`가 fetch와 async/await, try/catch/finally로 `/users/mickey6339/repos?sort=updated&per_page=100`을 요청합니다. 공개 저장소 최대 6개를 표시합니다. map, 구조분해 할당, 템플릿 리터럴로 카드를 만들고 filter로 비공개·잘못된 항목을 제외합니다.

| 상태 | 화면과 동작 |
| --- | --- |
| loading | 스피너와 로딩 문구, aria-busy=true |
| success | 실제 저장소 카드, 언어·별·업데이트 날짜 |
| error | 오류 메시지와 다시 시도 버튼. 403/429도 오류 처리 |
| empty | 표시할 프로젝트가 없습니다 |

15초 후 요청을 중단합니다. 성공 데이터는 LocalStorage에 10분 캐시해 반복 새로고침의 불필요한 호출을 줄입니다. 진행 중인 요청은 중복 실행하지 않으며 재시도는 캐시를 건너뜁니다. 캐시는 공개 저장소 정보만 포함합니다. 재시도를 짧은 시간에 반복하면 GitHub 제한에 걸릴 수 있습니다.

## 이벤트 → 상태 → 화면 업데이트

| 이벤트 | 상태 변경 | DOM 업데이트 |
| --- | --- | --- |
| 테마 클릭 | state.theme | renderTheme → 전체 색·아이콘·aria-pressed |
| 메뉴 클릭 | state.menuOpen | renderMenu → active 클래스·aria-expanded |
| API 시작·응답·실패 | state.projects.status/items/error | renderProjects → 로딩·카드·오류·빈 상태 |
| 폼 입력·제출 | state.form.values/errors/submitted | renderField와 상태 문구 → 오류·성공 표시 |

## 테스트와 문제 해결

실제 항목별 결과는 [제출 체크리스트](tests/CHECKLIST.md), 자동 실행 원시 결과는 [로컬 검사](tests/browser-results.json)와 [배포 검사](tests/deployed-results.json)에 기록합니다. 375/768/1024/1440px에서 가로 넘침, 메뉴, 테마 저장, 스크롤, Observer, 폼, API 로딩·성공·403·빈 상태·연결 실패를 검사했습니다. API 오류·빈 상태는 테스트용 응답을 주입했고, 실제 API 성공도 별도로 확인했습니다. 이 두 검증을 구분해 기록합니다.

전체 스크린샷을 찍을 때 아직 스크롤하지 않은 구역은 애니메이션 전이라 보이지 않는 문제가 있었습니다. 실제로 페이지를 끝까지 스크롤해 Observer를 실행한 뒤 맨 위로 돌아와 캡처하도록 수정했습니다. 로컬 서버는 실행 환경의 네트워크 제한으로 처음 연결되지 않아 접속 가능한 서버로 다시 실행했습니다.

## 선택 과제와 배운 점

현재 기본과제에 집중했습니다. 언어별 필터, 타이핑, 실제 이메일 전송, 시스템 테마 감지는 이후 선택할 수 있으며 완료로 표시하지 않았습니다.

이 프로젝트에서는 버튼 하나의 동작도 이벤트, 상태, DOM 업데이트로 나눌 수 있음을 코드로 확인할 수 있습니다. 비동기 요청은 성공뿐 아니라 기다림·실패·빈 결과도 설계해야 합니다. 아래 학습 소감은 제출 전에 직접 경험한 내용으로 검토해 주세요. AI 사전평가 통과를 보장하지 않으며 실제 구현과 검증 근거로 확인합니다.
