import type { RawClass } from './raw.ts';
export const rogue: RawClass[] = [
{ n:'암살자',id:'assassin',w:'dagger',a:'light',p:'luk',s:'dex',role:'은신 암살',res:['energy','살의'],el:'dark',stages:'그림자암살자,무영살수,명부의집행자',lore:'의뢰서에 적힌 이름은 새벽이 오기 전에 지워진다.',look:'mask,light,#2a2a34,#8c1f2f,#18181c',kit:`
급소찌르기 thrust.back, 그림자베기 dash.back.bleed, 은신 buff.stealth.haste, 암습 +back
목긋기 slash.silence.bleed, 독칼날 thrust.poison.x2, 치명일격 +critdmg
그림자뒤밟기 blink.back.stun, 연막살 field.silence, 무음보 +first
명부집행 slash.back.exec.x6, 죽음의그림자 +reset` },
{ n:'도적',id:'thief',w:'dagger',a:'light',p:'luk',s:'dex',role:'약탈 기동',res:['combo','손재주'],el:'wind',stages:'의적,신투,천하대도',lore:'부자의 금고에서 가난한 이의 문간까지, 하룻밤이면 족하다.',look:'headband,light,#4a4030,#d8a830,#5a4030',kit:`
빠른손 thrust.x4, 모래뿌리기 fan.weak, 담넘기 leap.stealth, 행운 +crit
동전던지기 shot.x4.fin, 뒤통수치기 slam.back.stun, 잽싼몸 +evade
비검회수 pierce.x2.bleed, 바꿔치기 counter.stealth, 약탈 +gain
금은보화난사 fan.x10.fin.knock, 대도의발자취 +speed` },
{ n:'그림자무희',id:'shadowdancer',w:'fan',a:'cloth',p:'luk',s:'int',role:'무용 딜러',res:['rhythm','춤사위'],el:'dark',stages:'야무희,흑접무희,월하무신',lore:'달빛 아래 춤이 끝날 때 관객은 아무도 남지 않는다.',look:'ribbon,hanbok,#5a2a5a,#e07ab0,#201828',kit:`
부채가르기 slash.x2.weak, 그림자나비 homing.x2.dark, 회무 dash.x2.evade, 유혹 +status
흑접난무 chain.silence, 장막 field.weak.slow, 여운 +echo
독무 spin.x5.life, 군무 buff.party.haste.crit, 관객 +aura
월하독무 spin.x12.big.weak, 앵콜 +reset` },
{ n:'단검사',id:'knifer',w:'dagger',a:'light',p:'dex',s:'luk',role:'투척 연타',res:['ammo','비도'],el:'steel',stages:'비도수,천수비도,만천화우주',lore:'소매 속 서른여섯 자루, 던진 수만큼 별이 진다.',look:'cap,hanbok,#6a7a8a,#d0e0e8,#302820',kit:`
비도투척 shot.x2.bleed, 비도부채 fan.x2.bleed, 측면구르기 dash.gain, 손목기술 +echo
회전비도 spin.x3.bleed, 벽력비도 chain.x3.bleed, 칼날갈기 +status
귀환비도 pierce.back.x3, 비도장막 shield.thorns, 소매속비기 +gain
만천화우 rain.x12.bleed, 천개의손 +range` },
{ n:'독술사',id:'poisoner',w:'dagger',a:'cloth',p:'luk',s:'int',role:'중독 특화',res:['sigil','독침'],el:'poison',stages:'독인,만독공자,천독지존',lore:'해독제는 있다. 다만 그가 기억하지 못할 뿐.',look:'mask,robe,#3a6a2a,#b06ad0,#2a3a20',kit:`
독침 shot.poison, 독안개 field.poison.slow, 독사걸음 dash.poison, 맹독 +duration
독폭발 nova.fin.poison, 마비독 thrust.stun.poison, 내성 +guard
만독곡 mark.poison.big, 독기흡수 heal.atk, 부식 +exec
천독만개 field.big.fin.x5.poison, 독의화신 +status` },
{ n:'인술사',id:'ninjutsu',w:'kunai',a:'light',p:'luk',s:'int',role:'인법 만능',res:['charge','인'],el:'fire',stages:'중급인술사,상급인술사,영인군주',lore:'바다 건너온 비전서를 이 땅의 도술과 엮은 별난 술사.',look:'mask,light,#26304a,#d85030,#28242c',kit:`
수리검 shot.x3.steel, 화둔 beam.burn, 바꿔치기술 blink.trap, 인결 +cooldown
분신술 summon.x2.dark, 수둔격류 pierce.knock@ice, 은밀 +evade
뇌둔일섬 dash.stun.x2@volt, 토둔벽 shield.root@earth, 다섯인법 +mp
구천화룡술 beam.big.x7.burn, 영인경지 +echo` },
{ n:'환영술사',id:'illusionist',w:'fan',a:'cloth',p:'int',s:'luk',role:'분신 교란',res:['mana','환기'],el:'arcane',stages:'환술사,미혹사,만화경의주인',lore:'그대가 벤 것은 그림자, 그대를 벤 것이 나.',look:'veil,robe,#8a4a9a,#70e0d0,#d8b0e0',kit:`
환영검 fan.arcane.weak, 거울분신 summon.evade, 신기루 blink.summon, 현혹 +evade
착란 nova.silence.weak, 환영폭발 trap.stun.arcane, 허상 +summon
만화경 chain.x6.weak, 거울방 counter.stealth.stun, 이중현실 +echo
꿈속의꿈 summon.x5.evade, 실체없는자 +revive` },
{ n:'야행자',id:'nightwalker',w:'kunai',a:'light',p:'luk',s:'str',role:'흡혈 기동',res:['blood','밤의피'],el:'dark',stages:'밤사냥꾼,흑야행자,무월야의왕',lore:'해가 지면 지붕 위로 발소리 없는 그림자가 걷는다.',look:'hood,coat,#1f2438,#7a8ae0,#c8c8e0',kit:`
흡혈표창 shot.life, 야습 dash.life, 박쥐변신 leap.stealth.life, 밤눈 +crit
박쥐떼 homing.x6.life, 어둠의장막 buff.stealth.lifesteal, 피의회복 +killheal
흑야참 slash.x4.life.back, 공포 nova.root.weak, 야행성 +speed
무월야 field.big.life.silence, 밤의군림 +lowhp` },
{ n:'기만술사',id:'trickster',w:'wand',a:'light',p:'luk',s:'dex',role:'변칙 제어',res:['balance','거짓과참'],el:'time',stages:'재담꾼,대기만술사,천의얼굴',lore:'세 번 거짓을 말하면 한 번의 진실이 칼이 된다.',look:'jester,coat,#b03a4a,#3a8a7a,#e0a040',kit:`
장난감폭탄 shot.big.knock@fire, 주사위 chain.crit, 자리바꾸기 blink.stun.pull, 허세 +first
깜짝상자 trap.launch, 거짓죽음 counter.stealth.heal, 속임수 +evade
환불 buff.gain.crit.reflect, 카드비 rain.x6.weak, 행운의편 +reset
최후의농담 trap.big.exec.x2, 천개의가면 +status` },
{ n:'혼령수확자',id:'soulreaper',w:'scythe',a:'cloth',p:'luk',s:'int',role:'처치 연쇄',res:['soul','혼령'],el:'spirit',stages:'낫의인도자,명계수확자,사자왕',lore:'갓을 쓰고 낫을 든 저승의 일꾼. 명부의 순서를 지킨다.',look:'gat,robe,#1c1c22,#8ad0c0,#d8d8d8',kit:`
수확의낫 slash.big.exec, 영혼끌기 thrust.pull.far, 저승걸음 dash.silence, 영혼포식 +killheal
혼령투척 homing.weak, 원혼의장 field.exec, 수확본능 +exec
생사부 mark.exec.silence, 혼령갑주 shield.life, 연쇄수확 +reset
대수확 spin.big.exec.x5, 명계의권리 +gain` },
];
