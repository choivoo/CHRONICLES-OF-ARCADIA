# CHRONICLES OF ARCADIA · 아르카디아 연대기

브라우저에서 바로 하는 2D 픽셀아트 온라인 역할수행게임입니다. PC와 휴대기기(가로·세로)에서 같은 서버에 접속해 함께 플레이합니다. 모든 이야기·그림·소리는 이 저장소의 코드에서 만들어지는 창작물입니다.

| PC | 휴대기기 |
|---|---|
| ![우두머리전](docs/screens/pc-boss.png) | ![휴대기기 우두머리전](docs/screens/mobile-boss.png) |
| ![세계 지도](docs/screens/map.png) | ![직업](docs/screens/classes.png) |

## 바로 실행하기

Node.js 22가 필요합니다.

```bash
npm ci
npm run build
ARCADIA_DEV=1 npm start      # http://localhost:8787  (임시 저장: 끄면 사라짐)
```

실제로 운영할 때는 PostgreSQL이 있어야 하며 `ARCADIA_DEV`를 쓰지 않습니다. 방법은 [SERVER_DEPLOYMENT.md](SERVER_DEPLOYMENT.md)에 있습니다.

## 조작

| 동작 | PC | 휴대기기 |
|---|---|---|
| 이동·사다리 | 방향키 | 왼쪽 원판 |
| 점프 | 스페이스, C | 점프 단추 |
| 기본 공격 | X, Z | 큰 무기 단추 |
| 기술 | A S D F Q W E R 또는 1~8 | 기술 단추 |
| 대화·포털 | ↑ | 화면 가운데 단추 |
| 물약 | 9, 0 | 물약 단추 |
| 창 | I K U L M P G T Y H O | 메뉴 |

## 구조

| 폴더 | 내용 |
|---|---|
| `shared/` | 서버와 클라이언트가 함께 쓰는 자료·물리·공식·규칙 |
| `server/` | 모든 판정을 맡는 권위 서버 (30Hz 계산, 15Hz 전송), PostgreSQL 저장 |
| `client/` | Phaser 3 장면과 한국어 DOM 화면 |
| `tools/` | 픽셀아트 생성기, 콘텐츠 검증기, 부하 측정, 자료 내보내기 |
| `tests/`, `e2e/` | 단위·통합 시험, 실제 브라우저 시험 |

## 명령

| 명령 | 하는 일 |
|---|---|
| `npm run art` | 픽셀아트 생성 (약 10초, `client/public/assets/`) |
| `npm run dev:server` / `npm run dev:client` | 개발 서버 / 화면 (두 창에서 함께) |
| `npm run typecheck` · `npm run validate` · `npm test` | 자료형 · 콘텐츠 · 시험 |
| `npm run e2e` | 빌드한 게임을 브라우저로 시험 (Playwright 필요) |
| `npm run load -- 100 12` | 100명 접속 부하를 12초 측정 (자동 생성 계정이 저장소에 남으므로 시험용 DB에서만) |
| `npm run data` | 자료를 `data/`에 JSON으로 내보내기 |

## 문서

[개발 현황](DEVELOPMENT_STATUS.md) · [콘텐츠 현황](CONTENT_STATUS.md) · [시험 결과](TEST_RESULTS.md) · [계획](ROADMAP.md) · [이어서 개발하기](CONTINUATION.md) · [그림·소리 목록](ASSET_MANIFEST.md) · [서버 배포](SERVER_DEPLOYMENT.md)
