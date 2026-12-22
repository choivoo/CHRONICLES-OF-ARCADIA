# 이어서 개발하기

## 시작

```bash
npm ci && npm run art
npm run typecheck && npm run validate && npm test
npm run build && npm run e2e
```

`DATABASE_URL`을 주면 시험이 PostgreSQL로, 없으면 메모리 저장소로 돕니다. 재시작 뒤 저장 시험은 PostgreSQL이 있을 때만 의미가 있습니다.

## 지켜야 할 규칙

- 판정은 서버에만 둡니다. 클라이언트는 `shared/physics.ts`의 같은 함수로 미리 움직일 뿐입니다.
- 화면의 글은 모두 한국어로 씁니다. 받침에 따라 달라지는 조사는 `을(를)`처럼 쓰면 `shared/ko.ts`가 고릅니다.
- 콘텐츠는 `shared/data/`에 더하고 `npm run validate`로 확인합니다. 수를 채우려는 반복 콘텐츠는 넣지 않습니다.
- 저장된 캐릭터가 있으므로 직업·물건·의뢰·지도의 id를 바꾸지 않습니다.

## 어디를 고치나

| 하고 싶은 일 | 파일 |
|---|---|
| 직업·기술 | `shared/data/classes/*.ts`, 동작은 `server/world.ts`의 `run` |
| 의뢰 | `shared/data/quests.ts` |
| 지도 | `shared/data/maps.ts`, `territories.ts` |
| 몬스터·우두머리 공격 | `shared/data/monsters.ts`, `server/world.ts`의 `stepMob`·`pattern` |
| 창 화면 | `client/src/ui/windows.ts`, `map.ts`, `style.css` |
| 전투 연출 | `client/src/game.ts` |
| 통신 명령 | `server/game.ts`의 `command`, `client/src/net.ts` |

## 다음 작업

[ROADMAP.md](ROADMAP.md) 1번부터입니다. 배포할 호스팅을 정하면 `SERVER_DEPLOYMENT.md`대로 올리고, 실제 휴대전화 플레이에서 나온 문제를 먼저 고칩니다.
