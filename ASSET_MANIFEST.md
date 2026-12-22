# 그림·소리 목록

그림은 모두 `tools/art/`의 코드가 그립니다. `npm run art`를 실행하면 `client/public/assets/`에 생기며 용량 때문에 저장소에는 넣지 않습니다. 외부 게임의 그림이나 소리를 쓰지 않았습니다.

| 종류 | 위치 | 만드는 코드 |
|---|---|---|
| 직업별·전직 단계별 캐릭터 | `char/` | `character.ts` |
| 주민 | `npc/` | `character.ts` |
| 몬스터·우두머리 | `mob/` | `monster.ts` |
| 배경 4겹, 지형 | `bg/`, `tile/` | `scene.ts` |
| 전투 효과, 아이콘, 화면 틀 | `fx/`, `icons.png`, `ui/` | `fx.ts` |
| 소품, 포털, 소환수 | `props.png`, `portal.png`, `pets.png` | `scene.ts`, `fx.ts` |

소리는 파일이 없고 `client/src/audio.ts`가 브라우저에서 직접 합성합니다.

글꼴은 Galmuri(SIL Open Font License 1.1)이며 라이선스는 [docs/licenses/Galmuri-OFL.md](docs/licenses/Galmuri-OFL.md)에 있습니다.
