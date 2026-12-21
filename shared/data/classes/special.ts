import type { RawClass } from './raw.ts';
export const special: RawClass[] = [
{ n:'소환사',id:'summoner',w:'tome',a:'cloth',p:'int',s:'luk',role:'소환 군단',res:['mana','계약력'],el:'arcane',stages:'계약소환사,환수소환사,만계의왕',lore:'계약서 뭉치를 허리에 찬, 차원 너머 존재들의 대리인.',look:'hood,coat,#4a3a7a,#e0b050,#8a6ab0',kit:`
임프소환 summon.burn, 계약탄 shot.arcane.weak, 위치교환 blink.shield.summon, 계약자 +summon
골렘소환 summon.taunt.def@earth, 소환수격려 buff.party.atk.gain, 유대 +duration
와이번소환 summon.wind.far.big, 희생폭발 nova.big.life, 추가계약 +echo
군단소환 summon.x6.atk, 만계의열쇠 +cooldown` },
{ n:'연금술사',id:'alchemist',w:'wand',a:'light',p:'int',s:'dex',role:'물약 투척',res:['ammo','플라스크'],el:'poison',stages:'숙련연금사,대연금술사,현자의돌주인',lore:'납을 금으로 바꾸려다 솥을 폭발시키는 법을 먼저 익혔다.',look:'goggles,coat,#8a7a30,#5ad08a,#c06a3a',kit:`
산성플라스크 shot.weak.poison, 폭발플라스크 shot.big.launch@fire, 부스터도약 leap.haste.regen, 조제법 +area
치유물약 heal.party.gain, 냉각플라스크 field.freeze@ice, 촉매 +status
호문쿨루스 summon.poison.heal, 변환 mark.heal, 절약 +gain
현자의폭발 rain.x5.poison.burn.big, 생명의영약 +killheal` },
{ n:'기공기술자',id:'engineer',w:'hammer',a:'heavy',p:'int',s:'str',role:'포탑 설치',res:['heat','증기압'],el:'volt',stages:'증기기사,기관명장,강철도시의아버지',lore:'톱니와 기공을 결합해 스스로 움직이는 쇠붙이를 만든다.',look:'goggles,armor,#9a6a3a,#60b0c0,#4a3828',kit:`
렌치강타 slam.volt, 포탑설치 summon.far.volt, 증기추진 leap.burn.haste, 정비 +summon
감전울타리 trap.stun.x2, 증기분사 beam.burn.knock@fire, 냉각핀 +cooldown
수리드론 summon.heal, 과부하 buff.atk.haste.gain, 합금 +guard
강철거신 summon.big.taunt.x3, 무한동력 +gain` },
{ n:'인형술사',id:'puppeteer',w:'doll',a:'cloth',p:'dex',s:'int',role:'인형 조종',res:['energy','실'],el:'dark',stages:'꼭두장인,인형공작,천실의주인',lore:'꼭두각시의 표정이 바뀌는 순간을 아무도 보지 못했다.',look:'ribbon,coat,#7a2a3a,#e8d8c0,#d8c8b0',kit:`
꼭두각시 summon.bleed.dark, 실베기 slash.far.bleed, 인형교체 blink.summon.evade, 섬세한실 +range
실감옥 field.root.bleed, 폭발인형 trap.big.dark, 인형수선 +summon
조종술 mark.silence.pull, 거대인형 summon.big.knock, 실의장막 +thorns
꼭두극장 summon.x4.bleed.weak, 마지막실 +revive` },
{ n:'음유시인',id:'bard',w:'lute',a:'light',p:'luk',s:'int',role:'파티 지원',res:['rhythm','가락'],el:'wind',stages:'풍류객,명창,천상의가인',lore:'술 한 잔에 노래 한 곡, 노래 한 곡에 전쟁이 멈췄다.',look:'feather,hanbok,#3a8a9a,#f0a0a0,#8a4a2a',kit:`
음파 pierce.knock.wind, 용기의노래 buff.party.atk, 발걸음가락 dash.haste.gain, 흥 +aura
자장가 nova.root.slow, 치유의노래 heal.party.wind, 절대음감 +echo
불협화음 chain.weak.silence, 행진곡 buff.party.haste.regen, 앙상블 +duration
천상의합주 buff.party.atk.def.crit, 불후의명곡 +cooldown` },
{ n:'전투의관',id:'battlemedic',w:'dagger',a:'light',p:'int',s:'dex',role:'전투 치유',res:['faith','의술'],el:'nature',stages:'종군의관,신의,생사명의',lore:'침 하나로 사람을 살리고, 같은 침으로 적을 멈춘다.',look:'cap,coat,#f0f0f0,#c04040,#4a3a30',kit:`
침술 thrust.stun.x2, 응급처치 heal.big, 구급질주 dash.heal, 해부학 +crit
약침투척 fan.slow.poison, 재생탕 heal.regen.party, 맥짚기 +exec
혈맥차단 slash.root.silence, 활력환 buff.party.regen.def, 의술정통 +killheal
기사회생 heal.party.big.revive, 히포크라의맹세 +aura` },
{ n:'야수조련사',id:'beasttamer',w:'whip',a:'light',p:'luk',s:'str',role:'야수 동행',res:['rage','야수유대'],el:'nature',stages:'맹수조련사,신수조련사,만수군주',lore:'채찍은 장식일 뿐, 짐승들은 그의 눈빛을 따른다.',look:'fur,light,#a04a2a,#e0c070,#d08040',kit:`
채찍질 thrust.far.weak, 늑대소환 summon.bleed.haste, 야수돌진 dash.knock.stun, 조련 +summon
곰소환 summon.taunt.stun, 간식주기 heal.atk.regen, 야수의피 +lifesteal
독수리소환 summon.far.wind, 채찍폭풍 spin.x3.weak.far, 무리의힘 +aura
신수백호 summon.big.x2.crit, 만수의유대 +duration` },
{ n:'총포사',id:'gunner',w:'gun',a:'light',p:'dex',s:'str',role:'화약 딜러',res:['ammo','탄약'],el:'fire',stages:'화승총사,신기전장,화포대장군',lore:'화약 냄새를 향수처럼 두른 신기전의 명수.',look:'gat,coat,#50382a,#e0a030,#302420',kit:`
화승총 pierce.fire, 산탄 fan.x2.knock, 폭발도약 leap.burn.knock, 화약배합 +critdmg
수류탄 shot.burn.launch, 연발사격 beam.x5, 빠른장전 +gain
신기전 homing.x8.burn, 지뢰매설 trap.burn.launch, 화력집중 +boss
천자총통 beam.big.burn.stun.knock, 포연속으로 +reset` },
{ n:'수정기사',id:'crystalknight',w:'spear',a:'heavy',p:'str',s:'int',role:'반사 기사',res:['charge','수정'],el:'ice',stages:'수정창기사,금강수정장,영롱성주',lore:'심장에 박힌 수정 조각이 갑옷처럼 자라났다.',look:'crystal,armor,#6ab0d8,#f0e0ff,#a0d8f0',kit:`
수정창 thrust.arcane.far, 파편난사 fan.x3.bleed@ice, 수정돌격 dash.shield.knock, 결정화 +thorns
수정갑옷 shield.reflect.def, 결정폭발 nova.bleed, 투명한의지 +guard
수정감옥 mark.freeze, 분광 chain.x4.light, 굴절 +evade
영롱한파멸 rain.x7.bleed.big, 깨지지않는심장 +status` },
{ n:'성직공술사',id:'artificerpriest',w:'hammer',a:'cloth',p:'int',s:'vit',role:'성물 제작',res:['sigil','성흔'],el:'light',stages:'성물장인,성기공사,신전의건축가',lore:'망치 소리로 기도하는 사제. 그의 성물은 스스로 빛난다.',look:'mitre,robe,#e0d0a0,#5a7ab0,#6a5030',kit:`
성흔각인 slam.light.weak, 성수탄 shot.heal.light, 신전보행 leap.shield.party, 신앙공학 +summon
성소건축 field.party.heal.def, 성흔폭발 rain.fin.light, 봉헌 +mp
수호석상 summon.shield.reflect, 축성 buff.party.def.crit, 거룩한설계 +area
대성당강림 field.big.fin.heal.stun, 영원의성소 +aura` },
];
