/** "검을(를)", "하랑(으)로"처럼 적힌 조사를 앞 글자 받침에 맞춰 고른다 */
const PAIR: Record<string, [string, string]> = { '을(를)': ['을', '를'], '이(가)': ['이', '가'], '은(는)': ['은', '는'], '와(과)': ['과', '와'], '(이)라': ['이라', '라'], '(으)로': ['으로', '로'] };
const LAST: Record<string, number> = { 0: 21, 1: 8, 3: 16, 6: 1, 7: 8, 8: 8, l: 8, L: 8, m: 16, M: 16, n: 4, N: 4, r: 8, R: 8 };
export const josa = (s: string) => !s.includes('(') ? s : s.replace(/([^\s])([」』”"'’)\]>]*)(을\(를\)|이\(가\)|은\(는\)|와\(과\)|\(이\)라|\(으\)로)/g, (_, c: string, q: string, j: string) => { const k = c.charCodeAt(0) - 0xac00, f = k >= 0 && k < 11172 ? k % 28 : LAST[c] ?? 0; return c + q + PAIR[j][f && !(j === '(으)로' && f === 8) ? 0 : 1]; });
