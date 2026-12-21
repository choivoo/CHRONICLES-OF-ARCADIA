import type { RawClass } from './raw.ts';
export const ranger: RawClass[] = [
{ n:'궁수',id:'archer',w:'bow',a:'light',p:'dex',s:'str',role:'원거리 딜러',res:['focus','집중'],el:'steel',stages:'정예궁수,궁성,천궁신',lore:'숨을 멈춘 한 호흡 사이에 세 발의 화살을 놓는다.',look:'feather,light,#4a7a3a,#d8c08a,#6a4426',kit:`
연속사격 shot.x3, 강궁 pierce.big, 뒤로뛰기 leap.evade, 매의눈 +crit
화살비 rain.x5, 족쇄화살 shot.root, 호흡고르기 +still
관통연사 pierce.x3, 명궁태세 buff.crit.atk, 장거리사격 +range
천궁일시 beam.big.x5, 백발백중 +boss` },
{ n:'석궁사',id:'crossbowman',w:'crossbow',a:'heavy',p:'dex',s:'vit',role:'중장 사수',res:['ammo','볼트'],el:'steel',stages:'중석궁사,철궁대장,공성명장',lore:'요새 위에서 쇠뇌를 당기던 병사. 한 발에 갑옷 셋을 꿰뚫는다.',look:'cap,armor,#5a5a50,#b0803a,#4a3a2a',kit:`
철볼트 pierce.weak, 산탄볼트 fan.knock, 반동도약 leap.knock, 속사장전 +gain
폭발볼트 shot.big.stun@fire, 말뚝덫 trap.root, 중장갑 +guard
연발쇠뇌 shot.x8, 방패전개 shield.guard, 관통촉 +critdmg
공성포격 rain.big.x4.knock@fire, 요새화 +still` },
{ n:'사냥꾼',id:'hunter',w:'bow',a:'light',p:'dex',s:'vit',role:'생존형 사수',res:['energy','사냥감각'],el:'nature',stages:'숙련사냥꾼,추적명인,대자연의사냥왕',lore:'산짐승의 발자국 하나로 사흘 뒤의 날씨까지 읽는다.',look:'fur,light,#6b5030,#8fae5a,#3c2a1a',kit:`
사냥화살 shot.bleed, 급소노리기 shot.exec, 구르기 dash.evade, 추적본능 +exec
올가미 trap.pull, 들개부르기 summon.bleed, 야영술 +killheal
독초화살 fan.poison, 사냥개시 buff.haste.crit, 약점파악 +status
대사냥 mark.big.exec, 사냥왕의긍지 +boss` },
{ n:'매사냥꾼',id:'falconer',w:'bow',a:'light',p:'dex',s:'luk',role:'매 조련',res:['charge','매의활강'],el:'wind',stages:'응사,창공응사,해동청주',lore:'해동청 한 마리와 나눈 약속으로 하늘 길을 안다.',look:'gat,hanbok,#a07a4a,#f0f0e8,#2a2420',kit:`
매날리기 homing.bleed.wind, 견제사격 shot.x2.slow, 매달리기 leap.haste, 매의친구 +summon
급강하 rain.stun.wind, 해동청 summon.haste, 높은시야 +range
발톱난무 homing.x5.bleed, 깃털방벽 shield.evade, 하늘사냥 +air
청매강림 homing.big.x8.stun, 창공의약속 +reset` },
{ n:'풍궁사',id:'windarcher',w:'bow',a:'light',p:'dex',s:'int',role:'기동 사수',res:['combo','바람결'],el:'wind',stages:'질풍궁사,폭풍궁사,천풍궁제',lore:'바람보다 먼저 닿는 화살을 쏘기 위해 바람이 되었다.',look:'ponytail,hanbok,#5ab0a0,#ffffff,#d8f0d0',kit:`
바람살 shot.x2.wind, 회오리살 pierce.launch, 바람타기 dash.haste, 순풍 +speed
돌풍 nova.knock.wind, 칼바람연사 fan.x3.fin, 활공 +air
태풍의눈 pull.wind.x3, 풍신보 buff.haste.evade.gain, 바람의노래 +evade
천풍난사 fan.x8.fin.big, 멈추지않는바람 +combo` },
{ n:'영궁사',id:'spiritarcher',w:'bow',a:'cloth',p:'dex',s:'int',role:'영혼 사수',res:['soul','영시'],el:'spirit',stages:'혼궁사,영시의주인,명계궁왕',lore:'시위에 거는 것은 화살이 아니라 떠나지 못한 이름들이다.',look:'veil,hanbok,#cfd8e8,#6a8ad8,#e8e8f0',kit:`
영혼살 homing.x3, 원혼화살 pierce.silence, 영체화 blink.evade, 혼수확 +gain
혼백분열 chain.x5, 위령의제단 field.heal.weak, 저승눈 +exec
백귀야행 summon.x3.weak, 혼불시위 buff.atk.lifesteal, 영계조준 +range
명계의일시 pierce.big.x4.exec, 떠도는자의길 +revive` },
{ n:'함정사',id:'trapper',w:'crossbow',a:'light',p:'dex',s:'int',role:'설치형',res:['ammo','부품'],el:'fire',stages:'기관사수,함정장인,천라지망주',lore:'그가 지나간 길에는 풀잎 하나도 함부로 밟을 수 없다.',look:'goggles,light,#7a5a2a,#e07a30,#5a3010',kit:`
폭약덫 trap.burn, 쇠못탄 fan.bleed, 와이어이동 leap.root, 정교한손 +area
독연막 field.poison, 연쇄지뢰 trap.x3.knock, 치밀함 +duration
자동쇠뇌 summon.steel.far, 미끼인형 summon.taunt.evade, 원격격발 +cooldown
천라지망 trap.big.x8.stun, 완벽한계획 +echo` },
{ n:'명사수',id:'marksman',w:'crossbow',a:'light',p:'dex',s:'luk',role:'저격수',res:['focus','조준'],el:'steel',stages:'저격수,심안사수,일발필중',lore:'평생 단 한 발만 빗나갔고, 그 한 발을 아직도 후회한다.',look:'cap,coat,#3a4a40,#c0a060,#8a5a30',kit:`
조준사격 beam.crit, 무릎쏴 pierce.slow, 후퇴사격 leap.stun, 급소이해 +critdmg
약점표시 mark.crit, 속임수연막 buff.stealth, 침묵의호흡 +first
철갑탄 beam.weak.big, 이중조준 shot.x2.exec, 냉정 +crit
필중의한발 beam.exec.big, 단한번의기회 +reset` },
{ n:'야수추적자',id:'beaststalker',w:'spear',a:'light',p:'dex',s:'str',role:'근원거리 혼합',res:['rage','야성'],el:'nature',stages:'야수전사,맹수추적자,백수의추적왕',lore:'짐승 가죽을 두르고 짐승의 분노로 창을 던진다.',look:'fur,bare,#8a5a30,#d0b080,#201810',kit:`
투척창 pierce.bleed, 할퀴기 slash.x3.bleed, 맹수도약 leap.bleed, 야성 +lifesteal
늑대형상 form.haste.crit, 포효 nova.weak.root, 피냄새 +status
사냥감고정 dash.root.x2, 창던지기연속 fan.x4.bleed, 무리사냥 +aura
백수왕의분노 slash.x9.bleed.life, 야생의법칙 +killheal` },
{ n:'월궁사',id:'moonarcher',w:'bow',a:'cloth',p:'dex',s:'int',role:'위상 사수',res:['balance','월상'],el:'star',stages:'달빛궁사,만월궁사,월궁항주',lore:'차고 기우는 달의 모양대로 활시위를 당기는 무녀 궁사.',look:'moon,hanbok,#3a3a6a,#f4ecc0,#d0d0f0',kit:`
초승살 slash.far, 보름살 shot.big.light, 달그림자 blink.stealth, 월광욕 +mp
월광비 rain.x4.slow, 월식표식 mark.silence, 차오름 +gain
달무리 shield.regen, 은하수 beam.x3.slow, 만월기운 +area
만월낙하 rain.big.x7.light, 영원한밤 +echo` },
];
