/**
 * 직업 원본 표기법
 *  kit 의 각 줄 = 전직 단계(1~4차), 쉼표로 기술 구분.
 *  "이름 방식.수식.수식@속성"  = 액티브 / "이름 +특성" = 패시브
 *  look = "머리장식,의복,주색,보조색,머리색"
 */
export interface RawClass {
  n: string; id: string; w: string; a: 'heavy' | 'light' | 'cloth'; p: 'str' | 'dex' | 'int' | 'luk'; s: 'str' | 'dex' | 'int' | 'luk' | 'vit';
  role: string; res: [string, string]; el: string; stages: string; lore: string; look: string; kit: string;
}
