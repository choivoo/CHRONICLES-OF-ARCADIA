import type { RawClass } from './raw.ts';
export const warrior: RawClass[] = [
{ n:'검객',id:'swordsman',w:'sword',a:'light',p:'str',s:'dex',role:'근접 연계',res:['combo','검세'],el:'steel',stages:'검호,검성,천하검신',lore:'한 자루 검에 뜻을 싣고 강호를 떠도는 자. 이어지는 칼끝마다 검세가 쌓인다.',look:'topknot,hanbok,#3b5a8c,#e8e2d0,#2a2028',kit:`
연환베기 slash.x2, 일섬 dash.bleed, 회풍보 leap.haste, 검심 +combo
낙화검 slam.fin.stun, 반월참 pierce.wind, 예기 +crit
받아치기 counter.atk, 검막 shield.reflect, 발검의도 +first
천검귀일 slash.fin.x8.big, 무아지경 +echo` },
{ n:'창병',id:'lancer',w:'spear',a:'heavy',p:'str',s:'dex',role:'중거리 관통',res:['energy','투기'],el:'steel',stages:'창투사,창왕,천극창성',lore:'성벽 앞에서 가장 먼저 적을 맞는 긴 창의 병사.',look:'helm,armor,#6d3b3b,#c9b37a,#3a2a20',kit:`
삼연찌르기 thrust.x3, 쓸어치기 slash.knock, 돌격창 dash.launch, 장병기숙련 +range
용아창 thrust.far.bleed, 투창 pierce.far, 전열유지 +still
창벽 counter.guard.root, 회천창무 spin.x4.wind, 관통의도 +boss
천극낙창 rain.x6.big, 불퇴전 +guard` },
{ n:'대검사',id:'greatblade',w:'greatsword',a:'heavy',p:'str',s:'vit',role:'강타 딜러',res:['charge','기력석'],el:'earth',stages:'중검사,파산검왕,태산검제',lore:'산을 가르겠다는 맹세로 사람 키만 한 검을 짊어진 자.',look:'spiky,armor,#4a4a58,#b8863b,#7a3020',kit:`
내려찍기 slam.big, 가로베기 slash.big.knock, 대검도약 leap.stun, 거력 +critdmg
지반가르기 pierce.x2.stun, 참마격 slam.exec, 강철육신 +guard
검압 nova.pull, 기모으기 buff.atk.crit, 파괴본능 +area
태산붕괴 slam.big.stun.x3, 산의심장 +lowhp` },
{ n:'방패기사',id:'shieldknight',w:'shield',a:'heavy',p:'str',s:'vit',role:'탱커',res:['faith','수호의지'],el:'light',stages:'성벽기사,철벽수호장,불괴성주',lore:'쓰러지지 않는 것이 곧 승리라 믿는 왕국의 방벽.',look:'fullhelm,armor,#8a94a8,#3f6fb5,#caa060',kit:`
방패가격 thrust.stun, 심판의철퇴 slam.weak, 방패돌진 dash.knock, 굳건함 +guard
수호방벽 shield.party, 도발의함성 nova.weak.taunt, 가시방패 +thorns
철옹성 buff.def.reflect.party, 방패투척 chain.stun, 동료애 +aura
불괴의성채 shield.party.big.reflect, 불사의서약 +revive` },
{ n:'광전사',id:'berserker',w:'axe',a:'light',p:'str',s:'vit',role:'분노 딜러',res:['rage','분노'],el:'blood',stages:'혈투사,광폭왕,수라전신',lore:'피가 끓을수록 강해지는 북방의 전사. 상처가 곧 힘이다.',look:'spiky,bare,#7a2b22,#c9a27a,#b03020',kit:`
난폭한도끼질 slash.x3, 피의가르기 slash.bleed.big, 돌진포효 dash.weak, 피의갈증 +lifesteal
광란 buff.atk.haste, 분쇄격 slam.launch, 역전의용사 +lowhp
피바람 spin.x6.life, 도끼투척 homing.bleed, 고통분노 +gain
수라강림 form.atk.haste.lifesteal, 죽음거부 +revive` },
{ n:'쌍검사',id:'dualblade',w:'dualsword',a:'light',p:'dex',s:'str',role:'고속 근접',res:['combo','쌍영'],el:'wind',stages:'쌍검무사,질풍쌍검,무쌍검제',lore:'왼손은 베고 오른손은 노래한다. 멈추지 않는 칼춤의 계승자.',look:'ponytail,light,#2f7d6b,#e9e4c8,#40302a',kit:`
교차베기 slash.x4, 회전칼날 spin.x3, 바람걸음 dash.x2, 가벼운발 +speed
쌍룡난무 thrust.x6.fin, 칼날폭풍 field.bleed, 잔상 +evade
검풍쌍인 fan.x2, 질주태세 buff.haste.evade, 연격본능 +echo
무쌍난무 spin.x10.fin.big, 극한속도 +reset` },
{ n:'도끼전사',id:'axeman',w:'axe',a:'heavy',p:'str',s:'vit',role:'파쇄 근접',res:['rage','투혼'],el:'earth',stages:'파쇄전사,철부대장,개천부왕',lore:'나무꾼의 도끼가 요괴의 목을 친 날, 그의 이름은 전설이 되었다.',look:'beard,armor,#5b4a2f,#a8b0b0,#5a3a1c',kit:`
장작패기 slam.weak, 도끼회전 spin.x2.knock, 벌목도약 leap.launch, 파쇄 +status
회귀도끼 pierce.x2.slow, 대지찍기 rain.earth.stun, 두꺼운가죽 +guard
처형도끼 slash.exec.big, 전투포효 buff.atk.party, 거목의혼 +killheal
개천일부 slam.exec.big.weak, 개척자 +boss` },
{ n:'수호전사',id:'guardian',w:'hammer',a:'heavy',p:'str',s:'vit',role:'지원 탱커',res:['faith','가호'],el:'nature',stages:'수호무장,호국장군,호국신장',lore:'마을 어귀 장승 곁에서 나고 자란, 대지의 가호를 받은 무장.',look:'jangseung,armor,#4f7a3a,#d8b45a,#2b2b20',kit:`
나무망치 slam.slow, 뿌리내리기 field.root, 수호도약 leap.shield, 대지의숨 +killheal
생명의나무 heal.party, 가시갑주 buff.reflect.def, 굳센뿌리 +still
장승소환 summon.taunt, 대지진동 nova.stun.earth, 보호본능 +aura
호국신장강림 form.def.regen.reflect, 천년고목 +revive` },
{ n:'무예검사',id:'martialblade',w:'sword',a:'light',p:'dex',s:'str',role:'체술 검사',res:['rhythm','박자'],el:'spirit',stages:'무예달인,권검종사,무극검존',lore:'검과 주먹, 발차기를 한 박자에 녹여낸 무예의 구도자.',look:'headband,hanbok,#8c3a4a,#f0e6d8,#241c1c',kit:`
검권연타 thrust.x2.knock, 선풍각 spin.launch, 축지 blink.atk, 호흡법 +gain
발검횡단 dash.x3, 기공장 shot.knock.big, 공중무예 +air
흘려내기 counter.evade, 내공순환 heal.gain, 무예일체 +critdmg
무극칠연격 slash.x7.launch.stun, 심검 +status` },
{ n:'룬전사',id:'runewarrior',w:'runeblade',a:'heavy',p:'str',s:'int',role:'마법 근접',res:['sigil','룬각인'],el:'arcane',stages:'룬각성자,룬지배자,태초의룬왕',lore:'칼날에 새긴 고대 문자가 상처마다 타오른다.',look:'circlet,armor,#4b3f8a,#6fe0e8,#c8c8d8',kit:`
룬베기 slash.arcane, 폭발각인 mark.fire, 룬도약 blink.shield, 문자해독 +status
각인해방 slam.fin.volt, 서리룬 field.ice.slow, 룬갑옷 +thorns
룬검비 rain.x4, 삼중각인 buff.atk.def.gain, 공명 +area
태초의문장 nova.fin.big.x3, 불멸의룬 +boss` },
];
