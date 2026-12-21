import type { RawClass } from './raw.ts';
/** secret = [조건종류, 대상, 수치, 힌트] : 서버가 누적 기록으로 판정한다 */
export const hidden: (RawClass & { secret: [string, string, number, string]; trial: string })[] = [
{ n:'용살자',id:'dragonslayer',w:'greatsword',a:'heavy',p:'str',s:'vit',role:'대보스 딜러',res:['rage','용혈'],el:'fire',stages:'용혈전사,용혼군주,멸룡성왕',lore:'용의 심장을 삼킨 자만이 용을 죽일 수 있다.',look:'horn,armor,#5a1f1f,#e0a040,#d8d0c8',secret:['killPlan','dragon',300,'용의 피를 이은 것들을 수없이 쓰러뜨린 자에게만 들리는 심장 소리가 있다.'],trial:'용의 심장을 견디는 시험',kit:`
용참 slash.big.burn, 역린찌르기 thrust.weak.exec, 용익도약 leap.burn.launch, 용살의피 +boss
용비늘 buff.def.reflect.atk, 화룡참파 pierce.burn.big, 용의분노 +lowhp
비늘가르기 slash.weak.x3, 용혈폭주 form.atk.regen, 용심장 +lifesteal
멸룡일섬 dash.big.exec.x5, 마지막용사냥꾼 +critdmg` },
{ n:'용제',id:'dragonemperor',w:'orb',a:'cloth',p:'int',s:'str',role:'용화 마법',res:['heat','용염'],el:'fire',stages:'용언술사,용혈황자,만룡의황제',lore:'잠든 용황제의 옥새를 쥔 마지막 후손.',look:'horncrown,robe,#8a2a1a,#f0d060,#f0e0c0',secret:['boss','b03_1',5,'적염의 지배자를 거듭 꺾으면 옥새가 뜨거워진다.'],trial:'용언의 시험',kit:`
용언 beam.burn.weak, 새끼용 summon.burn.far, 용오름 leap.x2.launch.wind, 용의혈통 +status
용숨결 beam.x6.burn.big, 용의위압 nova.root.atk, 용비늘피부 +guard
진룡화 form.atk.def.haste, 유성룡 homing.big.x3.burn, 용언증폭 +area
만룡강림 summon.big.x5.burn, 황제의위엄 +aura` },
{ n:'마수사냥꾼',id:'demonhunter',w:'crossbow',a:'light',p:'dex',s:'luk',role:'정예 추적',res:['soul','현상금'],el:'dark',stages:'마수추살자,흑철사냥꾼,백마의천적',lore:'현상금 장부의 마지막 장에는 자기 이름이 적혀 있다.',look:'widehat,coat,#2a2420,#a02a2a,#686060',secret:['elite','',150,'정예 마수의 뿔 백쉰 개를 세어 본 사람은 드물다.'],trial:'백 마리 마수의 밤',kit:`
은볼트 pierce.light.exec, 쇠사슬 thrust.far.pull.bleed, 사냥활보 dash.crit, 현상수배 +boss
성수폭탄 trap.light.weak, 이중석궁 shot.x4.bleed, 사냥기록 +killheal
마수표적 mark.crit.big, 피의추적 buff.haste.lifesteal, 집요함 +exec
백마참회 fan.x9.light.exec, 장부마감 +reset` },
{ n:'심연기사',id:'abyssknight',w:'greatsword',a:'heavy',p:'str',s:'int',role:'자해 탱커',res:['blood','심연잠식'],el:'void',stages:'잠식기사,심연군주,나락의왕좌',lore:'심연을 막던 기사는 스스로 심연의 갑옷이 되었다.',look:'fullhelm,armor,#1a1a2a,#7a40d0,#1a1a2a',secret:['visit','m100',1,'지하계 가장 깊은 곳, 바닥 없는 바닥에 서 보라.'],trial:'심연과의 응시',kit:`
심연베기 slash.life.big, 잠식 field.life.weak, 나락돌진 dash.pull.void, 고통내성 +lowhp
공허갑주 shield.life.thorns, 심연의손 rain.root.void, 어둠의껍질 +thorns
생명역류 nova.life.big, 심연동화 form.def.lifesteal, 잠식가속 +gain
나락의심판 slam.life.x5.big, 왕좌의무게 +guard` },
{ n:'천검성',id:'heavensword',w:'sword',a:'cloth',p:'dex',s:'int',role:'어검술',res:['focus','검의'],el:'star',stages:'어검사,검선,만검귀종',lore:'손을 떠난 검이 비로소 자유로워졌다.',look:'topknot,hanbok,#e8eef8,#7aa0e0,#f0f0f0',secret:['classlevel','swordsman',100,'검의 길 백 층을 오른 검객에게 하늘이 묻는다.'],trial:'만 자루 검의 언덕',kit:`
어검 homing.x2.steel, 검기방출 pierce.star.x2, 어검비행 leap.haste.star, 검의통찰 +range
검우 rain.x6.steel, 심검합일 buff.crit.gain.atk, 검선의걸음 +air
검진 field.x6.bleed, 호신검 shield.thorns.reflect, 무검 +echo
만검귀종 homing.x15.big, 검의하늘 +crit` },
{ n:'공허행자',id:'voidwalker',w:'dagger',a:'cloth',p:'luk',s:'int',role:'공간 도약',res:['charge','틈새'],el:'void',stages:'틈새걷는자,공허사도,무의산책자',lore:'세상과 세상 사이 한 뼘 틈에서 산다.',look:'hood,coat,#20183a,#b070ff,#e0e0ff',secret:['blink','',500,'오백 번의 순간이동 끝에 틈새가 말을 건다.'],trial:'틈새 미궁',kit:`
틈새베기 blink.x2.back, 공허찌르기 thrust.void.silence, 이중도약 leap.x2.void, 위상변이 +evade
공허의문 trap.pull.void, 차원잠복 buff.stealth.evade.gain, 틈새감각 +back
소멸 mark.exec.void, 공허난도 spin.x7.void, 비존재 +reset
무로돌아가라 nova.big.exec.silence, 틈새의주인 +cooldown` },
{ n:'시공술사',id:'spacetime',w:'orb',a:'cloth',p:'int',s:'luk',role:'시공 복합',res:['balance','시공축'],el:'time',stages:'시공학자,시공항해사,시공의닻',lore:'내일의 자신에게서 온 편지로 마법을 배웠다.',look:'tophat,robe,#2a4a6a,#f0c0ff,#d0e0f0',secret:['playtime','',36000,'오래 머문 자에게 시간은 뒷면을 보여준다.'],trial:'어제의 나와의 결투',kit:`
시간화살 pierce.time.root, 공간절단 slash.far.void.x2, 과거로 blink.heal.gain, 인과 +cooldown
시공균열 field.pull.exec, 미래분신 summon.time.atk, 엔트로피 +duration
정지세계 nova.root.big, 역설 counter.heal.reflect, 평행세계 +echo
시공붕괴 rain.x8.pull.time, 닻내리기 +first` },
{ n:'사령술사',id:'necromancer',w:'scythe',a:'cloth',p:'int',s:'vit',role:'망자 군단',res:['soul','유골'],el:'dark',stages:'망령술사,사자의군주,불사군단장',lore:'묘비를 닦아주던 아이는 어느 날 대답을 들었다.',look:'skull,robe,#2a2a22,#90d060,#d0d0c0',secret:['killPlan','ghost',400,'원혼 사백을 위로한 자에게 망자가 고개를 숙인다.'],trial:'침묵하는 묘지',kit:`
해골소환 summon.dark.x2, 뼈창 pierce.dark.bleed, 유골보행 dash.weak.dark, 망자지배 +summon
시체폭발 nova.poison.big, 부패지대 field.poison.exec, 사자의힘 +gain
사령기사 summon.big.taunt.dark, 생명흡수 beam.life.weak.x2, 망자의갑옷 +guard
불사군단 summon.x8.dark, 리치의길 +revive` },
{ n:'혼제',id:'soulemperor',w:'talisman',a:'cloth',p:'int',s:'luk',role:'혼백 폭발',res:['soul','제혼'],el:'spirit',stages:'제혼사,혼백왕,만혼의제왕',lore:'만 개의 혼이 한 사람의 이름을 황제라 불렀다.',look:'crown,hanbok,#3a2a5a,#80f0e0,#f0e8ff',secret:['deaths','',44,'죽음을 마흔네 번 건너온 자는 길을 외운다.'],trial:'만혼의 알현',kit:`
혼백탄 shot.x4.spirit, 혼사슬 chain.root, 혼백이탈 blink.stealth.regen, 제혼술 +killheal
혼불폭발 slam.far.x3.spirit, 혼의갑주 shield.big.gain, 혼공명 +area
만혼소환 homing.x7.spirit, 칙령 buff.party.atk.crit.haste, 혼의위계 +status
제왕의진혼 nova.big.x6.silence, 불멸의혼 +mp` },
{ n:'불사조계승자',id:'phoenixheir',w:'fan',a:'cloth',p:'int',s:'vit',role:'부활 화염',res:['faith','재'],el:'fire',stages:'불꽃깃,적조무녀,불멸의봉황',lore:'잿더미에서 울음을 터뜨린 아이의 등에 깃털이 돋았다.',look:'phoenix,hanbok,#e04a20,#ffd860,#f08040',secret:['revive','',10,'동료를 열 번 되살린 손에 깃털이 내린다.'],trial:'재에서 일어나기',kit:`
불꽃깃털 fan.x3.burn, 재생의불 heal.burn, 봉황비상 leap.big.burn, 재의기억 +revive
불새 homing.big.burn.knock, 정화염 field.heal.burn, 온기 +aura
봉황의춤 spin.x6.burn, 불꽃고치 shield.regen.reflect, 깃털갈이 +killheal
봉황열반 form.regen.atk.reflect, 영원한순환 +cooldown` },
{ n:'월광군주',id:'moonlord',w:'scythe',a:'light',p:'dex',s:'int',role:'월광 처형',res:['balance','삭망'],el:'star',stages:'은월기사,월식공,만월의군주',lore:'달의 뒷면에는 성이 있고, 그 성에는 주인이 없었다.',look:'moon,armor,#d8dcf0,#6a5ac0,#e8e8ff',secret:['secretmaps','',6,'숨은 땅 여섯 곳에 달빛 발자국을 남겨라.'],trial:'달의 뒷면',kit:`
월륜 pierce.x2.star, 은월참 slash.star.x3, 달빛걸음 dash.stealth.star, 월광흡수 +lifesteal
월식 field.silence.weak, 은빛처형 slam.exec.star, 만월심장 +critdmg
달의인력 pull.star.slow, 월광무장 form.crit.haste, 삭의침묵 +first
만월참극 spin.x9.exec.star, 달의왕관 +gain` },
{ n:'성운술사',id:'nebulist',w:'staff',a:'cloth',p:'int',s:'dex',role:'광역 별빛',res:['mana','성진'],el:'star',stages:'별지기,성운현자,은하의직조자',lore:'망원경 너머의 별 하나가 그를 마주 보았다.',look:'star,robe,#1f2a5a,#f0d8ff,#b0c0f0',secret:['visit','m089',1,'하늘섬 가장 높은 숨은 관측대에 올라라.'],trial:'별자리 잇기',kit:`
별똥별 rain.star.x2, 성진탄 homing.x3.star, 별빛도약 blink.star.shield, 별자리 +area
초신성 nova.star.big.burn, 은하팔 spin.far.x3.star, 별의지식 +mp
성운장막 field.slow.star.x4, 별의궤도 summon.star.x3, 광년 +range
은하직조 rain.x15.star, 별의수명 +duration` },
{ n:'신벌자',id:'divinepunisher',w:'hammer',a:'heavy',p:'str',s:'int',role:'심판 강타',res:['sigil','죄목'],el:'light',stages:'심문관,단죄자,신벌의대행자',lore:'신이 침묵하자 그가 대신 망치를 들었다.',look:'mitre,armor,#f0e8d8,#a02030,#c0b0a0',secret:['bosscount','',50,'쉰 명의 폭군을 심판한 자, 저울을 받으라.'],trial:'죄의 저울',kit:`
단죄 slam.light.stun, 죄목낭독 mark.weak.silence, 심판의낙하 leap.stun.light, 응보 +thorns
벌의낙인 slam.fin.x2.burn, 속죄의사슬 chain.root.light, 심문 +boss
신의저울 counter.exec, 성전선포 buff.party.atk.def, 불관용 +exec
신벌 rain.fin.big.light.x4, 최후의판결 +echo` },
{ n:'그림자군주',id:'shadowlord',w:'dualsword',a:'light',p:'luk',s:'str',role:'그림자 군세',res:['energy','그림자력'],el:'dark',stages:'그림자공작,흑영왕,영원한밤의군주',lore:'그림자가 먼저 일어나 왕관을 썼다.',look:'crown,coat,#16161e,#5a5ad0,#16161e',secret:['kills','',5000,'오천의 그림자가 발밑에 쌓이면 스스로 일어선다.'],trial:'제 그림자 베기',kit:`
영참 slash.x3.dark, 그림자병사 summon.dark.haste, 영보 blink.dark.weak, 그림자추출 +summon
흑영난무 dash.x5.dark, 그림자늪 field.root.dark, 군주의권능 +status
영혼착취 slash.life.exec, 그림자갑주 form.def.crit, 흑의기사단 +aura
그림자군세 summon.x7.crit, 밤의왕좌 +reset` },
{ n:'고대룬술사',id:'ancientrune',w:'tome',a:'cloth',p:'int',s:'str',role:'룬 조합',res:['sigil','고대룬'],el:'earth',stages:'룬해독자,룬현왕,첫문자의수호자',lore:'돌에 새긴 첫 글자는 "시작"이 아니라 "멈춤"이었다.',look:'circlet,robe,#5a5040,#50e0a0,#a89878',secret:['visit','m079',1,'황도의 지워진 서고에서 첫 글자를 읽어라.'],trial:'첫 문자의 해독',kit:`
룬석투척 shot.earth.stun, 룬문자진 trap.arcane.x2, 룬문 blink.root, 문자의힘 +status
연쇄룬 chain.fin.x3, 수호룬석 summon.earth.shield, 고대지식 +cooldown
룬폭풍 pull.fin.earth, 불변의룬 shield.def.regen, 룬겹치기 +area
첫글자 beam.fin.root.x5, 문자의기원 +echo` },
{ n:'정령왕',id:'spiritking',w:'staff',a:'cloth',p:'int',s:'vit',role:'정령 융합',res:['balance','사계'],el:'nature',stages:'정령기사,사계의왕자,정령계의왕',lore:'네 계절의 정령이 차례로 무릎을 꿇었다.',look:'leafcrown,robe,#2a7a5a,#f0b0c0,#f0f0c0',secret:['classlevel','spiritist',100,'정령의 벗이 백 번 자라면 정령계의 문이 열린다.'],trial:'사계의 알현',kit:`
봄의싹 field.heal.root, 여름불꽃 nova.burn.x2@fire, 가을바람 dash.wind.x2.weak, 사계순환 +gain
겨울숨결 beam.freeze@ice, 정령왕의부름 summon.x2.burn.slow, 왕의자비 +aura
정령융합 form.regen.atk.gain, 계절풍 pierce.x4.knock.wind, 정령의충성 +summon
사계의종언 rain.x4.burn.freeze.big, 정령계의문 +duration` },
{ n:'환영검성',id:'phantomblade',w:'sword',a:'light',p:'luk',s:'dex',role:'환영 검술',res:['rhythm','잔영'],el:'arcane',stages:'잔영검객,환영검호,무상검성',lore:'천 개의 잔상 가운데 진짜 검은 하나도 없었다.',look:'widehat,hanbok,#5a6a9a,#e0a0f0,#c0c0d0',secret:['evades','',1000,'천 번을 피한 몸은 잔상만 남는다.'],trial:'거울 속 검객',kit:`
잔영검 slash.x2.arcane, 환검투영 fan.x3.arcane, 잔상보 dash.summon, 허초 +evade
환영분검 summon.evade.bleed, 역환 counter.x3, 잔상축적 +combo
무상검 pierce.x5.silence, 환몽태세 buff.evade.crit.stealth, 실초 +critdmg
천잔만영 dash.x9.arcane.big, 무상 +echo` },
{ n:'혈연금술사',id:'bloodalchemist',w:'gauntlet',a:'cloth',p:'int',s:'vit',role:'혈액 변환',res:['blood','혈정'],el:'blood',stages:'혈약사,홍련연금사,진홍의현자',lore:'피 한 방울의 값을 정확히 아는 유일한 연금술사.',look:'glasses,coat,#7a1a2a,#e8e0e0,#a02030',secret:['crafts','',100,'백 번의 제작, 백 방울의 피.'],trial:'붉은 솥',kit:`
혈침 shot.x3.bleed.life, 혈류폭발 slam.bleed.x2, 혈무이동 blink.bleed, 혈액순환 +lifesteal
혈액골렘 summon.taunt.life, 수혈 heal.party.atk, 응고 +guard
혈창 thrust.x4.bleed.far, 혈정폭주 buff.atk.lifesteal.gain, 진한피 +lowhp
진홍의비 rain.x8.bleed.life, 현자의피 +duration` },
{ n:'천창성',id:'heavenspear',w:'spear',a:'light',p:'str',s:'dex',role:'공중 창술',res:['combo','비상'],el:'volt',stages:'비천창사,뇌창군,천외창성',lore:'하늘에서 떨어진 창을 따라 하늘로 올라간 이.',look:'crownfeather,light,#3a6ab0,#f0f060,#e0e0e0',secret:['airkills','',300,'발이 땅에 닿지 않은 채 삼백을 꿰뚫어라.'],trial:'떨어지지 않는 창',kit:`
비천찌르기 thrust.launch.x2, 뇌창 pierce.stun.volt, 승룡 leap.x3.volt, 천공술 +air
낙뢰창 slam.volt.fin, 공중제비 spin.x4.launch, 비상 +speed
창기폭풍 rain.volt.x5, 뇌신태세 buff.haste.crit.atk, 하늘의눈 +range
천외비창 beam.fin.big.volt.x4, 무중력 +evade` },
{ n:'세계수수호자',id:'worldtree',w:'shield',a:'heavy',p:'str',s:'vit',role:'재생 탱커',res:['mana','수액'],el:'nature',stages:'세계수의싹,신목기사,세계수의화신',lore:'세계수의 마지막 씨앗이 그의 방패에 뿌리내렸다.',look:'leafcrown,armor,#5a7a30,#c0f080,#6a5030',secret:['visit','m019',1,'월영의 숲이 숨긴 뿌리 밑을 걸어라.'],trial:'뿌리의 기억',kit:`
가지채찍 thrust.far.root, 씨앗폭발 trap.nature.heal, 덩굴갈고리 dash.pull.root, 광합성 +still
수액갑옷 shield.regen.thorns, 뿌리속박 rain.root.x2, 나이테 +guard
숲의포옹 heal.party.shield.big, 나무정령 summon.x2.taunt.nature, 생명순환 +killheal
세계수현현 field.big.heal.root.x4, 신목의심장 +revive` },
{ n:'몽환술사',id:'dreamweaver',w:'lute',a:'cloth',p:'luk',s:'int',role:'수면 제어',res:['mana','꿈'],el:'arcane',stages:'몽상가,악몽술사,꿈의군주',lore:'깨어나지 못한 마을에서 홀로 눈을 뜬 아이.',look:'nightcap,robe,#8a8ae0,#f0c0f0,#e0c0e0',secret:['quests','',120,'백스무 가지 부탁을 들어준 이는 남의 꿈에 산다.'],trial:'깨지 않는 꿈',kit:`
졸음가루 fan.root.slow, 악몽 mark.root.big, 꿈결 blink.heal.evade, 몽중 +status
꿈먹는맥 summon.life.far, 자각몽 buff.evade.crit.regen, 깊은잠 +duration
환몽세계 field.root.silence.big, 꿈의칼 homing.x4.exec, 몽유 +speed
영원한꿈 nova.big.root.x4.weak, 꿈의끝 +revive` },
{ n:'일식기사',id:'eclipseknight',w:'greatsword',a:'heavy',p:'str',s:'luk',role:'명암 전환',res:['balance','일식'],el:'dark',stages:'흑점기사,개기일식공,검은태양',lore:'태양과 달이 겹치는 일곱 순간에만 검을 뽑는다.',look:'horn,armor,#2a1a10,#ff9030,#f0f0f0',secret:['secretmaps','',12,'열두 땅의 숨은 그림자를 모두 밟으면 해가 가려진다.'],trial:'검은 태양 아래',kit:`
흑점베기 slash.dark.burn, 코로나 nova.light.burn, 일식돌진 dash.dark.big, 명암 +critdmg
광환 pierce.light.x2, 암영낙하 slam.dark.root, 이중성 +status
일식장 field.dark.burn.x3, 태양갑주 buff.def.atk.regen, 흑염 +lifesteal
개기일식 slam.big.burn.weak.x6, 일곱번째순간 +exec` },
{ n:'구미현자',id:'ninetails',w:'fan',a:'cloth',p:'int',s:'luk',role:'여우불 변신',res:['energy','여우구슬'],el:'fire',stages:'삼미현자,육미요선,구미천호',lore:'사람이 되기를 포기한 여우가 사람보다 많은 책을 읽었다.',look:'fox,hanbok,#f0e8e0,#e05060,#f0d0a0',secret:['killPlan','beast',900,'아홉 꼬리의 그림자는 짐승 구백의 발자국 끝에 있다.'],trial:'인간이 되는 백 일',kit:`
여우불 homing.x3.burn, 꼬리치기 spin.knock.burn, 둔갑 blink.stealth.stun, 매혹 +evade
여우구슬 mark.life, 홀리기 nova.root.burn, 구슬의지혜 +mp
구미화 form.haste.atk.evade, 여우비 rain.x6.burn.slow, 천년수행 +cooldown
구미천화 homing.x9.burn.big, 여우의변덕 +reset` },
{ n:'뇌제',id:'thunderemperor',w:'gauntlet',a:'heavy',p:'str',s:'dex',role:'돌진 뇌격',res:['heat','뇌압'],el:'volt',stages:'뇌권사,뇌룡장,뇌정의제왕',lore:'벼락을 맨손으로 붙잡아 허리띠로 삼은 자.',look:'spiky,armor,#2a2a5a,#ffe040,#fff0a0',secret:['classlevel','stormcaller',100,'벼락을 부리던 자가 벼락이 되고자 할 때.'],trial:'벼락 붙잡기',kit:`
뇌권 thrust.volt.x3, 벽력각 slam.volt.launch, 뇌전질주 dash.volt.x4, 방전체질 +thorns
뇌룡포 beam.volt.x2.big, 전자기장 shield.volt.stun, 뇌속 +speed
뇌정폭발 nova.stun.x3, 뇌신화 form.haste.atk.crit, 초전도 +critdmg
뇌제강권 slam.x7.stun.volt, 폭풍의왕 +gain` },
{ n:'빙설여제',id:'iceempress',w:'fan',a:'cloth',p:'int',s:'vit',role:'빙결 군림',res:['focus','설화'],el:'ice',stages:'설화무녀,빙설공주,만년설의여제',lore:'왕국을 얼려 지킨 여제는 천 년째 봄을 기다린다. 계승자는 누구든 그 겨울을 잇는다.',look:'crystal,hanbok,#b8dcf0,#ffffff,#e8f4ff',secret:['boss','b05_1',5,'설빙왕국의 옥좌 앞에 다섯 번 서라.'],trial:'천 년의 겨울',kit:`
설화 fan.x2.freeze, 얼음꽃 trap.freeze.big, 설보 dash.freeze, 여제의기품 +still
빙설기사 summon.freeze.taunt, 만년설 rain.x4.slow.ice, 서리왕관 +thorns
얼음궁전 field.freeze.def, 동결선고 mark.freeze.exec, 한파 +area
천년겨울 rain.x9.freeze.big, 봄을기다리며 +revive` },
{ n:'성계소환사',id:'astralcaller',w:'tome',a:'cloth',p:'int',s:'luk',role:'성좌 소환',res:['charge','성좌'],el:'star',stages:'성좌사,성계사제,열두성좌의주인',lore:'이십팔수의 별자리마다 이름을 불러 친구로 삼았다.',look:'star,coat,#3a2a6a,#80d0ff,#f0e0a0',secret:['regions','',6,'여섯 땅을 남김없이 걸은 자의 발자국이 별자리가 된다.'],trial:'별의 이름 부르기',kit:`
견우 summon.star.taunt, 직녀 beam.star.root, 은하수건너기 leap.star.regen, 별의벗 +summon
북두칠성 rain.x7.star, 청룡좌 summon.volt.big, 별자리지도 +range
백호좌 summon.steel.bleed.big, 주작좌 homing.star.burn.x2, 사신의가호 +aura
이십팔수 summon.star.x9.big, 별이된이름 +echo` },
{ n:'금서학자',id:'forbiddenscholar',w:'tome',a:'cloth',p:'int',s:'luk',role:'금기 주문',res:['heat','광기'],el:'void',stages:'금서관리인,이단학자,읽어선안될자',lore:'그 책은 읽는 이를 읽는다.',look:'eyepatch,robe,#3a2a2a,#d04080,#504040',secret:['quests','side',40,'마흔 개의 사소한 이야기가 하나의 금지된 문장을 이룬다.'],trial:'마지막 장',kit:`
금기의문장 beam.silence.void, 촉수소환 rain.pull.void, 책장넘기기 blink.weak, 금단지식 +lowhp
광기전염 chain.poison.x3, 살아있는책 summon.void.weak, 난독 +evade
읽는자의눈 mark.big.weak.silence, 금서개방 buff.atk.gain.crit, 주석 +echo
마지막페이지 pull.big.exec.x6, 저자의죽음 +exec` },
{ n:'차원파괴자',id:'dimensionbreaker',w:'axe',a:'heavy',p:'str',s:'luk',role:'공간 분쇄',res:['charge','균열'],el:'void',stages:'균열전사,차원분쇄자,경계를부순자',lore:'문이 보이지 않아 벽을, 벽이 보이지 않아 세계를 부쉈다.',look:'horn,bare,#4a2a5a,#50e0f0,#e0e0e0',secret:['dungeons','',60,'예순 번 던전의 벽을 두드려라. 금이 갈 때까지.'],trial:'부서지지 않는 문',kit:`
차원쪼개기 slash.void.weak, 균열타 slam.pull.void, 공간파쇄 leap.weak.big, 파괴충동 +area
균열투척 pierce.void.x3, 붕괴지대 field.pull.void.x2, 무너진경계 +critdmg
차원진동 nova.launch.void, 부서진몸 form.atk.reflect, 돌파 +boss
세계쪼개기 slash.big.x4.exec.void, 경계없음 +range` },
{ n:'불멸유랑자',id:'immortalwanderer',w:'spear',a:'light',p:'luk',s:'vit',role:'불사 생존',res:['rage','미련'],el:'spirit',stages:'떠도는불사,망각의검객,영원의나그네',lore:'천 년 전 전쟁에서 죽지 못한 병사. 누구를 기다렸는지도 잊었다.',look:'widehat,coat,#6a5a4a,#a0c0b0,#a0a0a0',secret:['deaths','',100,'백 번 쓰러지고도 백한 번 일어선 자.'],trial:'기억나지 않는 전장',kit:`
녹슨찌르기 thrust.bleed.weak, 유랑창무 spin.x3.life, 정처없는걸음 dash.regen, 불사 +revive
묵은원한 nova.bleed.life, 고통망각 shield.atk, 천년의경험 +guard
옛전우 summon.x3.spirit, 죽음의인내 counter.life, 끈질김 +lowhp
천년의귀향 dash.x7.life.big, 이름없는자 +killheal` },
{ n:'근원설계자',id:'originarchitect',w:'runeblade',a:'cloth',p:'int',s:'str',role:'규칙 변환',res:['sigil','설계도'],el:'arcane',stages:'구조해석자,법칙편집자,근원의설계자',lore:'세계를 만든 자의 연필이 아직 책상 위에 놓여 있었다.',look:'halo,coat,#e8e8f0,#40c0e0,#c0c0d0',secret:['mainstory','',24,'이야기의 끝에 닿은 자만이 첫 장을 고칠 수 있다.'],trial:'세계의 초안',kit:`
설계선 beam.arcane.weak, 구조물배치 summon.arcane.shield, 좌표이동 blink.arcane.gain, 해석 +cooldown
법칙삭제 mark.fin.silence, 중력편집 pull.fin.launch, 최적화 +gain
복제 summon.x2.arcane.atk, 규칙변경 buff.party.gain.haste.crit, 예외처리 +revive
세계재설계 nova.fin.x7.big.root, 근원접속 +echo` },
];
