import type { RawClass } from './raw.ts';
export const magic: RawClass[] = [
{ n:'원소술사',id:'elementalist',w:'staff',a:'cloth',p:'int',s:'luk',role:'다속성 마법',res:['balance','원소조화'],el:'arcane',stages:'원소현자,대원소사,원소지배자',lore:'불과 얼음을 번갈아 엮어 조화 속에서 폭발을 끌어낸다.',look:'wizard,robe,#5a4a9c,#f2c14e,#d8d0e8',kit:`
불씨탄 shot.burn@fire, 얼음송곳 thrust.far.slow@ice, 바람길 blink.haste@wind, 원소친화 +status
연쇄번개 chain.x3@volt, 대지융기 rain.launch@earth, 조화의흐름 +gain
원소융합 nova.burn.slow, 사원소구 homing.x4, 원소증폭 +area
천지개벽 rain.x8.big.stun, 원소주권 +echo` },
{ n:'화염술사',id:'pyromancer',w:'staff',a:'cloth',p:'int',s:'str',role:'화력 마법',res:['heat','열기'],el:'fire',stages:'업화술사,염제,태양의군주',lore:'제 손이 타는 줄도 모르고 불꽃의 끝을 들여다본 자.',look:'flame,robe,#a3301f,#ffb347,#e0572a',kit:`
화염구 shot.big.burn, 불기둥 rain.burn, 불꽃도약 leap.burn, 잔불 +duration
폭염 nova.burn.knock, 화염방사 beam.x4.burn, 과열제어 +lowhp
용암지대 field.big.burn, 점화 mark.big, 업화 +status
작은태양 rain.big.x6.burn, 불멸의불씨 +killheal` },
{ n:'빙결술사',id:'cryomancer',w:'wand',a:'cloth',p:'int',s:'dex',role:'제어 마법',res:['mana','한기'],el:'ice',stages:'서리현자,빙왕,영구동토의주인',lore:'첫눈이 내리는 밤 태어나, 숨결에 서리가 맺히는 술사.',look:'hood,robe,#4a86b8,#e8f6ff,#cfe8f5',kit:`
서리화살 shot.slow, 빙결파 nova.freeze, 얼음미끄럼 dash.slow, 냉기피부 +thorns
고드름비 rain.x3.freeze, 얼음벽 shield.slow, 쇄빙 +critdmg
눈보라 field.big.freeze, 빙창 pierce.exec, 한랭지속 +duration
절대영도 nova.freeze.big.exec, 겨울의심장 +mp` },
{ n:'뇌전술사',id:'stormcaller',w:'orb',a:'cloth',p:'int',s:'dex',role:'연쇄 마법',res:['charge','전하'],el:'volt',stages:'벼락술사,뇌운현자,만뢰의지배자',lore:'벼락 맞은 대추나무 구슬을 쥐고 구름을 부리는 자.',look:'spiky,robe,#3a3f7a,#ffe14d,#f0e070',kit:`
전격 beam.stun, 연쇄방전 chain.x4, 전광이동 blink.stun, 정전기 +reset
뇌운소환 field.x3.stun, 구전 homing.big, 과충전 +crit
자기폭풍 pull.volt, 감전진 trap.stun.big, 전도체 +range
만뢰강림 rain.x10.stun, 영구기관 +gain` },
{ n:'비전학자',id:'arcanist',w:'tome',a:'cloth',p:'int',s:'luk',role:'정밀 마법',res:['sigil','비전표식'],el:'arcane',stages:'비전연구자,대비전학자,진리의탐구자',lore:'금지된 각주 한 줄을 쫓아 대륙의 도서관을 모두 읽었다.',look:'glasses,robe,#6a3f8c,#d8a8ff,#5a4636',kit:`
비전화살 homing.x2, 표식부여 mark.weak, 문장도약 blink.gain, 해석력 +boss
비전포격 beam.fin, 주석폭발 slam.far.x2, 지식축적 +mp
역산방벽 counter.reflect, 비전집중 buff.crit.gain, 논리회로 +cooldown
진리의광선 beam.fin.big.x6, 완전한이론 +first` },
{ n:'정령술사',id:'spiritist',w:'staff',a:'cloth',p:'int',s:'vit',role:'정령 소환',res:['faith','정령교감'],el:'nature',stages:'정령의벗,정령사제,정령대모',lore:'이름 없는 샘과 바위의 정령들이 그의 휘파람에 모여든다.',look:'leaf,robe,#3f8c5a,#ffe9a8,#7a5a30',kit:`
잎새정령 summon.nature, 물방울탄 shot.x2.slow@ice, 바람정령걸음 leap.evade@wind, 정령교감 +summon
불꽃정령 summon.burn@fire, 정령의샘 field.heal, 자연의축복 +aura
바위정령 summon.taunt.big@earth, 정령합창 buff.party.gain.regen, 공생 +killheal
정령대행진 summon.x4.big, 영원한벗 +duration` },
{ n:'암흑술사',id:'warlock',w:'tome',a:'cloth',p:'int',s:'luk',role:'저주 지속딜',res:['blood','생명계약'],el:'dark',stages:'저주술사,암흑사도,심야의대주교',lore:'제 피로 계약서를 쓰고 어둠에게서 힘을 빌린다.',look:'hood,robe,#2c2038,#a03a6a,#1c1420',kit:`
어둠탄 shot.weak, 부패의저주 mark.poison, 그림자이동 blink.life, 흡혼 +lifesteal
고통연결 chain.life, 저주받은땅 field.weak.poison, 피의대가 +lowhp
영혼강탈 beam.life.x3, 악마화 form.atk.lifesteal, 저주심화 +duration
종말의밤 nova.big.poison.weak.life, 계약갱신 +revive` },
{ n:'광휘술사',id:'luminary',w:'wand',a:'cloth',p:'int',s:'vit',role:'공격형 치유',res:['faith','광휘'],el:'light',stages:'광명사,성광현자,새벽의인도자',lore:'가장 어두운 골짜기에 새벽을 데려오는 빛의 술사.',look:'halo,robe,#f0e6c8,#f5b942,#f0d890',kit:`
빛의화살 pierce.light, 치유의빛 heal, 섬광이동 blink.heal, 따스함 +aura
눈부신폭발 nova.stun, 성스러운고리 field.heal.light, 정화의빛 +status
광휘세례 rain.x3.heal, 여명의방패 shield.regen.party, 희망 +mp
새벽강림 nova.heal.big.party, 꺼지지않는빛 +revive` },
{ n:'시간술사',id:'chronomancer',w:'orb',a:'cloth',p:'int',s:'dex',role:'시간 제어',res:['rhythm','시침'],el:'time',stages:'시계술사,시간현자,영겁의관리자',lore:'한번 놓친 순간을 되돌리려 시간의 태엽을 훔쳤다.',look:'tophat,coat,#8a6a3a,#7ae0d0,#a8a8b0',kit:`
초침탄 shot.x3.slow, 시간왜곡 field.slow.pull, 되감기 blink.regen, 가속 +cooldown
시간정지 nova.root.silence, 미래의일격 trap.exec, 시간흐름 +speed
시간가속 buff.haste.gain.party, 노화 mark.weak.slow, 반복 +echo
영겁회귀 rain.x5.root, 되돌린죽음 +revive` },
{ n:'중력술사',id:'gravitist',w:'orb',a:'cloth',p:'int',s:'str',role:'집결 마법',res:['heat','질량'],el:'void',stages:'중력학자,성하술사,붕괴의지배자',lore:'떨어지는 별을 손바닥 위에서 멈춰 세운 이단의 학자.',look:'glasses,coat,#2e3454,#b48cff,#383848',kit:`
중력구 homing.pull, 압착 slam.far.root, 무중력도약 leap.launch.evade, 질량증가 +area
중력우물 pull.x4, 척력파 nova.knock.big, 관성 +still
운석낙하 rain.big.stun, 왜곡장 shield.reflect.slow, 밀도 +critdmg
블랙홀 pull.big.x10.weak, 사건의지평 +exec` },
];
