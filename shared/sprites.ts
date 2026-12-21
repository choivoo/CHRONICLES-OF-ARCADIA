/** 그림 생성기와 클라이언트가 함께 쓰는 동작별 [시작 칸, 칸 수] */
export const FRAMES = { idle: [0, 4], walk: [4, 4], run: [8, 6], jump: [14, 1], fall: [15, 1], land: [16, 1], attack: [17, 4], cast: [21, 3], hit: [24, 1], death: [25, 3], victory: [28, 2], climb: [30, 2] } as const;
export const MOB_FRAMES = { idle: [0, 2], move: [2, 4], attack: [6, 3], hit: [9, 1], death: [10, 2] } as const;
/** 캐릭터 한 칸 88x80, 중심 x 36, 발 y 74 */
export const CHAR = { w: 88, h: 80, cx: 36, foot: 74 } as const;
export const FX_SIZE = 96, FX_COUNT = 6;
