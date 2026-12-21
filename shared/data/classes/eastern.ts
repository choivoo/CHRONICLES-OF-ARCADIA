import type { RawClass } from './raw.ts';
export const eastern: RawClass[] = [
{ n:'도사',id:'taoist',w:'talisman',a:'cloth',p:'int',s:'dex',role:'도술 만능',res:['charge','도력'],el:'spirit',stages:'영도사,천도사,태상도존',lore:'구름을 타고 장기를 두던 신선에게 한 수 이겨 도술을 얻었다.',look:'gat,hanbok,#e8e8e8,#3a5a9a,#28241f',kit:`
도술탄 shot.x2.spirit, 오뢰부 rain.volt.stun, 축지법 blink.x2, 도력수련 +gain
분신도술 summon.x2.spirit, 구름타기 buff.haste.regen, 천기누설 +cooldown
팔괘진 field.reflect.weak, 여의봉술 spin.x4.knock, 선골 +mp
태상노군령 rain.x9.big.weak, 우화등선 +revive` },
{ n:'퇴마사',id:'exorcist',w:'bell',a:'cloth',p:'int',s:'str',role:'봉인 딜러',res:['sigil','봉인'],el:'light',stages:'구마사,파사현자,천문퇴마존',lore:'방울 소리 세 번에 요괴는 제 이름을 잊는다.',look:'monkcap,robe,#6a2a2a,#f0c860,#1f1a18',kit:`
파사부 shot.silence.light, 방울울림 nova.weak.light, 결계보 dash.shield, 영안 +status
봉인술 mark.root, 퇴마검 slash.fin.light, 파사의기운 +boss
사방결계 field.silence.root, 정화의식 heal.party.light, 불굴 +guard
천문대봉인 slam.fin.big.root.x4, 악귀천적 +exec` },
{ n:'무당',id:'shaman',w:'bell',a:'cloth',p:'int',s:'luk',role:'신내림 지원',res:['rhythm','굿가락'],el:'spirit',stages:'큰무당,신모,천신만신',lore:'칼날 위에서 춤추며 산 자와 죽은 자의 말을 잇는다.',look:'flowerhat,hanbok,#c0304a,#f2d04a,#1c1618',kit:`
신칼 slash.x2.spirit, 방울굿 heal.gain.party, 작두타기 dash.x2.bleed, 신명 +echo
신내림 form.atk.regen, 액막이 shield.party.gain, 공수 +aura
조상신 summon.party.big, 살풀이 spin.x5.weak, 신기 +mp
만신대굿 field.big.heal.atk, 천신의가호 +revive` },
{ n:'부적술사',id:'talismanist',w:'talisman',a:'cloth',p:'int',s:'luk',role:'부적 설치',res:['ammo','부적'],el:'fire',stages:'부적장인,신부술사,천부진인',lore:'붉은 먹으로 쓴 글자 하나하나가 불이 되고 벼락이 된다.',look:'scholar,hanbok,#d8c070,#b02a20,#30241c',kit:`
화염부 homing.burn, 폭렬부 trap.burn.knock, 이동부 blink.burn, 필력 +area
뇌전부 chain.stun.x2@volt, 수호부 shield.def, 먹의농도 +critdmg
빙설부 rain.slow.x3@ice, 부적연환 fan.x5.burn, 부적비축 +gain
천부만장 homing.x12.burn, 살아있는글자 +echo` },
{ n:'창승',id:'spearmonk',w:'spear',a:'cloth',p:'str',s:'vit',role:'수행 전사',res:['faith','불심'],el:'light',stages:'무승,나한창,금강나한',lore:'살생을 금한 산사에서, 중생을 지키려 창을 든 승려.',look:'bald,robe,#c07a30,#8a2a1a,#c07a30',kit:`
나한찌르기 thrust.x2.light, 봉쓸기 spin.x2.stun, 연화보 leap.heal, 참선 +still
금강권 slam.light.big, 자비 heal.regen, 금강불괴 +guard
사자후 nova.silence.knock, 백팔창 thrust.x8, 고행 +lowhp
천수관음 form.def.atk.gain, 해탈 +revive` },
{ n:'무도가',id:'martialartist',w:'gauntlet',a:'light',p:'str',s:'dex',role:'격투가',res:['combo','기세'],el:'steel',stages:'권사,권왕,무신',lore:'천 번 바위를 쳤고, 천한 번째에 바위가 먼저 물러섰다.',look:'headband,bare,#e8e0d0,#c03020,#1c1814',kit:`
정권연타 thrust.x5, 올려차기 slash.launch, 용보 dash.launch.stun, 단련 +combo
붕권 thrust.fin.knock, 맹호격 slam.x2.weak, 투지 +critdmg
반격태세 counter.stun, 호랑이기세 buff.atk.crit.haste, 연무 +speed
무신난무 thrust.x12.fin.stun, 극의 +lowhp` },
{ n:'영매사',id:'medium',w:'lute',a:'cloth',p:'int',s:'vit',role:'영혼 지원',res:['soul','인연'],el:'spirit',stages:'영매,초혼사,생사의중개인',lore:'떠난 이의 목소리를 빌려 남은 이를 위로한다.',look:'veil,hanbok,#7a8aa8,#f0c0d0,#38303c',kit:`
속삭임 homing.silence, 초혼 summon.life, 유체이탈 blink.regen.evade, 교감력 +summon
영혼연결 heal.party.regen, 원한전이 chain.weak.x2, 혼의인도 +aura
수호령 summon.shield.big, 저편의문 pull.silence, 이별 +killheal
생사초월 heal.big.party.shield, 끊어지지않는실 +revive` },
{ n:'풍수술사',id:'geomancer',w:'staff',a:'cloth',p:'int',s:'vit',role:'지형 마법',res:['balance','음양'],el:'earth',stages:'지관,풍수대가,산천의주인',lore:'명당 한 자리로 왕조가 바뀌는 것을 본 땅의 점술가.',look:'scholar,robe,#7a6a40,#4a8a7a,#a8a098',kit:`
지맥격 rain.earth, 수맥파 pierce.slow@ice, 산길열기 leap.root, 지기감응 +still
명당 field.regen.atk, 흉지 field.weak.root, 배산임수 +guard
용맥폭발 slam.far.launch.x3, 석벽 shield.big.knock, 산천조화 +area
산천대격변 rain.x6.launch.big, 천하명당 +duration` },
{ n:'신무사',id:'divinewarrior',w:'sword',a:'heavy',p:'str',s:'int',role:'신력 검사',res:['heat','신력'],el:'light',stages:'신검무사,천명무사,개천무신',lore:'건국의 신이 내린 천부검을 찾는 사명을 짊어졌다.',look:'crownfeather,armor,#f0f0e0,#c0302a,#241c18',kit:`
신검베기 slash.light.big, 천벌 rain.light.stun, 신속강하 leap.light.x2, 천명 +boss
신의무장 buff.atk.def, 빛의돌격 dash.x3.light, 용맹 +lowhp
신단수 field.heal.reflect, 천부인 mark.light.stun, 신권 +crit
개천강림 form.atk.def.crit.haste, 하늘의뜻 +status` },
{ n:'천도수련자',id:'heavenseeker',w:'gauntlet',a:'cloth',p:'int',s:'str',role:'기공 수련',res:['focus','단전'],el:'star',stages:'연기사,금단수사,화신지존',lore:'하늘에 이르는 아홉 계단 중 여덟을 올랐다.',look:'topknot,robe,#a8c8e0,#f0f0ff,#e8e8f0',kit:`
기탄 shot.big.star, 장풍 beam.knock, 운보 blink.shield.gain, 단전호흡 +still
기폭 nova.x2.knock, 칠성보 dash.x4.star, 내단 +mp
호신강기 shield.gain.reflect, 천지합일 buff.gain.regen.atk, 깨달음 +cooldown
구천기공포 beam.big.x9.knock, 등천 +air` },
];
