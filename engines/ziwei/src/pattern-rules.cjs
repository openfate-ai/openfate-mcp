'use strict';
// A zone is a palace name, optionally followed by a relationship to that palace.
// Star names can also anchor a zone. 化祿/權/科/忌 refer to the natal transformed star.
const at = (z, ...names) => ['all-stars', z, ...names];
const one = (z, ...names) => ['some-star', z, ...names];
const none = (z, ...names) => ['no-star', z, ...names];
const branch = (z, branches) => ['branch', z, branches];
const flanks = (z, a, b) => ['flanks', z, a, b];
const bright = (star, levels = '廟旺') => ['bright', star, levels];
const majorCount = (z, n) => ['major-count', z, n];
const same = (a, b) => ['same', a, b];
const both = (...c) => ['and', ...c];
const either = (...c) => ['or', ...c];
const enough = (z, n, ...stars) => ['at-least', z, n, ...stars];
const ji = ['左輔', '右弼', '文昌', '文曲', '天魁', '天鉞'];
const sha = ['擎羊', '陀羅', '火星', '鈴星', '地空', '地劫'];
const empty = ['地空', '地劫', '天空', '截空', '旬空'];
const classic = 'https://zh.wikisource.org/w/index.php?title=紫微斗數全書/卷一&oldid=13706661';
const source = (section) =>
  classic +
  '#' +
  { 富: '定富局', 貴: '定貴局', 貧: '定貧賤局', 雜: '定雜局', 延: '斗數骨髓賦' }[section];
const rules = [];
function rule(id, name, section, reading, tree, aliases = [], variant = false) {
  rules.push({
    id,
    name,
    section,
    reading,
    tree,
    aliases,
    variant,
    source: section === '延' ? null : source(section),
  });
}
// The four lists in volume one contain 6, 27, 8 and 8 entries, in this order.
rule(
  'wealth-shade-seal',
  '財蔭夾印',
  '富',
  '先找天相，再看武曲與天梁是否各佔它隔壁一宮。命宮與田宅宮兩種取法都驗算。',
  both(either(at('命', '天相'), at('田宅', '天相')), flanks('天相', '武曲', '天梁')),
);
rule(
  'lights-flank-wealth',
  '日月夾財',
  '富',
  '武曲落命或財帛，兩鄰宮分見太陽和太陰。隔一宮以上就不能稱夾。',
  both(either(at('命', '武曲'), at('財帛', '武曲')), flanks('武曲', '太陽', '太陰')),
);
rule(
  'wealth-lu-horse',
  '財祿夾馬',
  '富',
  '天馬在命，武曲與祿存在它的前後鄰宮各守一邊。',
  both(at('命', '天馬'), flanks('命', '武曲', '祿存')),
);
rule(
  'shade-seal-body',
  '蔭印拱身',
  '富',
  '身宮落田宅，天梁與天相從三方或對宮會身，身宮本位也要查空曜。',
  both(same('身', '田宅'), at('身:外會', '天梁', '天相'), none('身', ...empty)),
);
rule(
  'lights-at-home',
  '日月照璧',
  '富',
  '在田宅宮直接找太陽、太陰。兩星同度才成立。',
  both(at('田宅', '太陽'), at('田宅', '太陰')),
  ['日月照壁'],
);
rule(
  'sun-at-noon',
  '金燦光輝',
  '富',
  '命在午，太陽獨坐。獨坐只計十四主星，輔曜仍可同宮。',
  both(branch('命', '午'), at('命', '太陽'), majorCount('命', 1)),
);
rule(
  'lights-flank-life',
  '日月夾命',
  '貴',
  '日月分居命宮兩鄰，命宮本位有吉曜且避空曜。可展開看本版列入哪些星。',
  both(flanks('命', '太陽', '太陰'), one('命', ...ji, '祿存'), none('命', ...empty)),
);
rule(
  'sun-at-mao',
  '日出扶桑',
  '貴',
  '太陽在卯，守命宮或官祿宮。兩種宮名都照原條列入。',
  both(branch('太陽', '卯'), either(at('命', '太陽'), at('官祿', '太陽'))),
  ['日照雷門'],
);
rule(
  'moon-at-hai',
  '月落亥宮',
  '貴',
  '命在亥且由太陰坐守。先認地支，再認命宮，可以避開把別宮的亥月也算進來。',
  both(branch('命', '亥'), at('命', '太陰')),
  ['月朗天門'],
);
rule(
  'moon-at-zi-property',
  '月生滄海',
  '貴',
  '按〈定貴局〉本條取太陰在子守田宅。天同太陰在子坐命另可查主星組合。',
  both(branch('田宅', '子'), at('田宅', '太陰')),
);
rule(
  'assistants-emperor',
  '輔弼拱主',
  '貴',
  '紫微守命，左輔右弼分夾或由兩個三合宮拱照。',
  both(
    at('命', '紫微'),
    either(flanks('命', '左輔', '右弼'), ['across-trines', '命', '左輔', '右弼']),
  ),
);
rule(
  'court-assembly',
  '君臣慶會',
  '貴',
  '採原條的同守讀法。紫微、左輔、右弼要一起落命宮，可逐顆查位置。',
  both(at('命', '紫微'), at('命', '左輔'), at('命', '右弼')),
);
rule(
  'wealth-seal-lu',
  '財印夾祿',
  '貴',
  '本條將祿取祿存，另查注文所列的天梁和天相，看它們能否分夾命或財帛的祿存。',
  both(either(at('命', '祿存'), at('財帛', '祿存')), flanks('祿存', '天梁', '天相')),
);
rule(
  'lu-horse-seal',
  '祿馬佩印',
  '貴',
  '本版把「馬前」取地支順行下一宮。天馬與天相同宮，祿存須在該宮的下一支。',
  both(at('天馬', '天相'), at('天馬:後', '祿存')),
  [],
  true,
);
rule(
  'nobles-opposite',
  '坐貴向貴',
  '貴',
  '天魁、天鉞必須一顆坐命，另一顆在對宮。互換兩顆星的位置也成立。',
  either(both(at('命', '天魁'), at('命:對', '天鉞')), both(at('命', '天鉞'), at('命:對', '天魁'))),
  ['天乙拱命'],
);
rule(
  'horse-and-blade',
  '馬頭帶劍',
  '貴',
  '採〈定貴局〉「馬有刃」的同宮讀法，命宮同見天馬與擎羊。午宮擎羊獨列另一條。',
  both(at('命', '天馬'), at('命', '擎羊')),
  [],
  true,
);
rule(
  'seven-kill-north',
  '七殺朝斗',
  '貴',
  '本版用寅、申、子、午四地的七殺守命取格，並列對宮供對讀。',
  both(at('命', '七殺'), branch('命', '寅申子午')),
  [],
  true,
);
rule(
  'lights-both-bright',
  '日月並明',
  '貴',
  '本版取太陽在巳、太陰在酉，命居其一，從另一三合宮照入。',
  both(branch('太陽', '巳'), branch('太陰', '酉'), branch('命', '巳酉')),
  [],
  true,
);
rule(
  'pearl-at-sea',
  '明珠出海',
  '貴',
  '本版取未宮空命，太陽在卯、太陰在亥，由兩個三合宮會命。',
  both(branch('命', '未'), majorCount('命', 0), branch('太陽', '卯'), branch('太陰', '亥')),
  [],
  true,
);
rule(
  'lights-together',
  '日月同臨',
  '貴',
  '太陽與太陰同坐命宮，兩顆主星都必須出現在命宮清單。',
  both(at('命', '太陽'), at('命', '太陰')),
  ['日月同宮'],
);
rule(
  'punishment-prison',
  '刑囚夾印',
  '貴',
  '依本條注文，廉貞和天刑同臨命宮或身宮。格名保留原文，判準列出採用的同臨讀法。',
  either(both(at('命', '天刑'), at('命', '廉貞')), both(at('身', '天刑'), at('身', '廉貞'))),
  [],
  true,
);
rule(
  'three-transformations',
  '科權祿拱',
  '貴',
  '將生年化科、化權、化祿定位，三者都要進命宮三方四正。',
  both(at('命:四正', '化科'), at('命:四正', '化權'), at('命:四正', '化祿')),
  ['三奇嘉會', '三奇加會'],
  true,
);
rule(
  'fire-greedy',
  '貪火相逢',
  '貴',
  '取命宮貪狼與火星同坐，兩星在本版亮度表皆須達廟或旺。另列寬式同宮供對照。',
  both(at('命', '貪狼'), at('命', '火星'), bright('貪狼'), bright('火星')),
  ['火貪廟旺'],
);
rule(
  'martial-at-mao',
  '武曲守垣',
  '貴',
  '依本條只取卯宮武曲守命。同是武曲坐命，換到其他地支就歸對照。',
  both(at('命', '武曲'), branch('命', '卯')),
  ['將星得地'],
);
rule(
  'treasury-minister',
  '府相朝垣',
  '貴',
  '採天府、天相分居財帛與官祿，兩宮分別從三合會命的讀法。',
  either(
    both(at('財帛', '天府'), at('官祿', '天相')),
    both(at('財帛', '天相'), at('官祿', '天府')),
  ),
  [],
  true,
);
rule(
  'emperor-treasury-court',
  '紫府朝垣',
  '貴',
  '此版要求紫微天府均在命宮以外會照，與紫府兩星同坐命宮分開。',
  both(at('命:外會', '紫微'), at('命:外會', '天府')),
  [],
  true,
);
rule(
  'hidden-literary',
  '文星暗拱',
  '貴',
  '本版把暗拱解為昌曲分夾命宮。文昌在前或文曲在前都可。',
  flanks('命', '文昌', '文曲'),
  ['昌曲夾命'],
  true,
);
rule(
  'power-lu-in-life',
  '權祿生逢',
  '貴',
  '兩顆帶生年權、祿的星同在命宮，並檢查各自亮度達廟旺。',
  both(at('命', '化權'), at('命', '化祿'), bright('化權'), bright('化祿')),
);
rule(
  'blade-temple',
  '羊刃入廟',
  '貴',
  '命居四墓，擎羊守命，同時檢查命宮四正可會到吉曜。',
  both(branch('命', '辰戌丑未'), at('命', '擎羊'), one('命:四正', ...ji, '祿存')),
);
rule(
  'gate-machine-mao',
  '巨機居卯',
  '貴',
  '巨門、天機同守卯宮之命。二星同宮而地支不同，仍可在主星組合查到。',
  both(at('命', '巨門'), at('命', '天機'), branch('命', '卯')),
);
rule(
  'visible-hidden-lu',
  '明祿暗祿',
  '貴',
  '本版以命宮明見祿存或化祿，地支六合的暗合宮見另一祿。',
  either(
    both(at('命', '祿存'), at('命:六合', '化祿')),
    both(at('命', '化祿'), at('命:六合', '祿存')),
  ),
  [],
  true,
);
rule(
  'visible-ke-hidden-lu',
  '科明暗祿',
  '貴',
  '本版取化科居命，六合宮見祿存或化祿，列出暗合宮實際地支。',
  both(at('命', '化科'), one('命:六合', '祿存', '化祿')),
  [],
  true,
);
rule(
  'lights-emperor',
  '金輿扶駕',
  '貴',
  '紫微守命，太陽太陰各在一側鄰宮。照同一把尺檢查所有出生樣本。',
  both(at('命', '紫微'), flanks('命', '太陽', '太陰')),
);
rule(
  'lianzhen-void',
  '生不逢時',
  '貧',
  '只辨廉貞守命及空曜同宮的組合。古格名保留作檢索，盤面的辨認不涉及個人境遇。',
  both(at('命', '廉貞'), one('命', ...empty)),
);
rule(
  'lu-two-malefics',
  '祿逢兩殺',
  '貧',
  '祿存守命，空曜同宮，四正再至少見兩顆煞曜。本版逐項列出選用的空、煞名單。',
  both(at('命', '祿存'), one('命', ...empty), enough('命:四正', 2, ...sha)),
  [],
  true,
);
rule(
  'horse-void',
  '馬落空亡',
  '貧',
  '先定位天馬，再查同一宮的空曜。可由盤面核對哪一顆空曜使條件成立。',
  one('天馬', ...empty),
  [],
  true,
);
rule(
  'lights-obscured',
  '日月藏輝',
  '貧',
  '本版檢查日月都落陷，且巨門進入命宮四正。亮度採本 SDK 的中州派表。',
  both(bright('太陽', '陷'), bright('太陰', '陷'), at('命:四正', '巨門')),
  [],
  true,
);
rule(
  'wealth-prison',
  '財與囚仇',
  '貧',
  '逐宮找武曲、廉貞能否同守命或身。符合與否由安星實算。',
  either(both(at('命', '武曲'), at('命', '廉貞')), both(at('身', '武曲'), at('身', '廉貞'))),
);
rule(
  'broken-army-fallen',
  '一生孤貧',
  '貧',
  '依古名編目，只計破軍守命且亮度為陷的盤面條件。',
  both(at('命', '破軍'), bright('破軍', '陷')),
);
rule(
  'four-malefics',
  '君子在野',
  '貧',
  '本版採命或身的四正會齊羊陀火鈴，該本宮另有落陷主星。',
  either(
    both(at('命:四正', '擎羊', '陀羅', '火星', '鈴星'), ['weak-major', '命']),
    both(at('身:四正', '擎羊', '陀羅', '火星', '鈴星'), ['weak-major', '身']),
  ),
  [],
  true,
);
rule(
  'two-lu-void',
  '兩重華蓋',
  '貧',
  '依本條直接查祿存、化祿同守命，且命宮遇地空或地劫。',
  both(at('命', '祿存'), at('命', '化祿'), one('命', '地空', '地劫')),
);
const cycles = [
  ['wind-cloud', '風雲際會', '命、身底盤偏弱，大限與其中某一流年的命宮四正都能會到本命祿馬。'],
  ['brocade', '錦上添花', '同一大限見煞星守本位，也有廟旺主星與吉曜照會。'],
  ['horse-weary', '祿衰馬困', '大限四正見七殺，本命祿存、天馬所在的宮位各見空曜。'],
  [
    'return-in-glory',
    '衣錦還鄉',
    '先查四十歲後的大限是否走辰戌丑未。少年的實際經歷另從本人提供的資料判斷。',
  ],
  ['successive-limits', '步數無依', '本版把「接限」讀作連續兩個大限均落弱宮，列出相鄰的兩段虛歲。'],
  [
    'water-stars',
    '水上駕星',
    '此條寫相鄰年度生活起落。本版接受本人提供的逐年評記，以至少三個連續年份交替為明確門檻。',
  ],
  ['mixed-limits', '吉凶相伴', '本版檢查命有主星且連續兩個大限由強宮走入弱宮，列出涉及的宮位。'],
  ['spring-after-winter', '枯木逢春', '本命命宮偏弱，後來某步大限行至廟旺主星並會吉的宮位。'],
];
for (const [id, name, reading] of cycles) rule(id, name, '雜', reading, ['cycle', id], [], true);
// Additional commonly consulted configurations. These are explicit OpenFate geometric readings.
function extra(id, name, desc, tree, aliases = []) {
  rule(id, name, '延', desc, tree, aliases, true);
}
extra(
  'emperor-treasury',
  '紫府同宮',
  '命宮有紫微與天府同坐。',
  both(at('命', '紫微'), at('命', '天府')),
);
extra(
  'war-wolf',
  '殺破狼',
  '七殺、破軍、貪狼分布於命、財、官的三合結構。',
  both(at('命:三合', '七殺'), at('命:三合', '破軍'), at('命:三合', '貪狼')),
);
extra(
  'machine-moon',
  '機月同梁',
  '天機、太陰、天同、天梁四星都入命宮三方四正。',
  both(at('命:四正', '天機'), at('命:四正', '太陰'), at('命:四正', '天同'), at('命:四正', '天梁')),
);
extra(
  'sun-beam-literary-lu',
  '陽梁昌祿',
  '太陽、天梁、文昌、祿存四者都在命宮四正。',
  both(at('命:四正', '太陽'), at('命:四正', '天梁'), at('命:四正', '文昌'), at('命:四正', '祿存')),
);
extra('sun-gate', '巨日同宮', '太陽和巨門同守命宮。', both(at('命', '太陽'), at('命', '巨門')));
extra(
  'jade-in-stone',
  '石中隱玉',
  '採子午巨門獨坐命，再查四正有生年祿、權或科的讀法。',
  both(
    at('命', '巨門'),
    branch('命', '子午'),
    majorCount('命', 1),
    one('命:四正', '化祿', '化權', '化科'),
  ),
);
extra(
  'martial-greedy',
  '武貪同行',
  '武曲、貪狼在命宮同度。',
  both(at('命', '武曲'), at('命', '貪狼')),
  ['武貪格'],
);
extra(
  'martial-seven-kill',
  '武殺同宮',
  '武曲、七殺同居命宮。',
  both(at('命', '武曲'), at('命', '七殺')),
);
extra(
  'lian-minister',
  '廉相同宮',
  '廉貞與天相同守命宮。',
  both(at('命', '廉貞'), at('命', '天相')),
);
extra(
  'companion-beam',
  '同梁同宮',
  '天同與天梁同守命宮。',
  both(at('命', '天同'), at('命', '天梁')),
);
extra(
  'fire-greedy-seated',
  '火貪同宮',
  '以火星與貪狼同守命為條件，避開把未達廟旺的盤併入原條。',
  both(at('命', '貪狼'), at('命', '火星')),
  ['火貪格'],
);
extra(
  'bell-greedy',
  '鈴貪同宮',
  '鈴星、貪狼同守命宮，不以三方見鈴代替同宮。',
  both(at('命', '鈴星'), at('命', '貪狼')),
  ['鈴貪格'],
);
extra('flanking-assistants', '左右夾命', '左輔、右弼分居命宮兩鄰。', flanks('命', '左輔', '右弼'));
extra('flanking-nobles', '魁鉞夾命', '天魁、天鉞分居命宮兩鄰。', flanks('命', '天魁', '天鉞'));
extra('flanking-fire-bell', '火鈴夾命', '火星、鈴星分居命宮兩鄰。', flanks('命', '火星', '鈴星'));
extra('flanking-void', '空劫夾命', '地空、地劫分居命宮兩鄰。', flanks('命', '地空', '地劫'));
extra(
  'blade-flanks-ji',
  '羊陀夾忌',
  '化忌在命，擎羊陀羅分居兩鄰。',
  both(at('命', '化忌'), flanks('命', '擎羊', '陀羅')),
);
extra(
  'double-lu',
  '雙祿朝垣',
  '祿存與生年化祿都進命宮四正。',
  both(at('命:四正', '祿存'), at('命:四正', '化祿')),
);
extra(
  'lu-horse',
  '祿馬交馳',
  '祿與天馬分坐命遷，或兩者同坐命宮。本版的祿取祿存或生年化祿。',
  either(
    both(at('命', '天馬'), one('命:軸', '祿存', '化祿')),
    both(one('命', '祿存', '化祿'), at('命:對', '天馬')),
  ),
);
extra(
  'blade-at-noon',
  '馬頭帶箭（午宮式）',
  '另列後世午宮式，命居午而擎羊同守。',
  both(branch('命', '午'), at('命', '擎羊')),
  ['馬頭帶箭'],
);
extra(
  'lian-kill-blade',
  '廉殺羊',
  '廉貞、七殺、擎羊三者同守命宮。',
  both(at('命', '廉貞'), at('命', '七殺'), at('命', '擎羊')),
);
extra(
  'gate-fire-blade',
  '巨火羊',
  '巨門、火星、擎羊三者同守命宮。',
  both(at('命', '巨門'), at('命', '火星'), at('命', '擎羊')),
);
extra(
  'bell-chang-tuo-wu',
  '鈴昌陀武',
  '採命宮四正會齊鈴星、文昌、陀羅、武曲的讀法。',
  both(at('命:四正', '鈴星'), at('命:四正', '文昌'), at('命:四正', '陀羅'), at('命:四正', '武曲')),
);
extra(
  'literary-pair',
  '文桂文華',
  '文昌與文曲同守命宮。',
  both(at('命', '文昌'), at('命', '文曲')),
);
extra(
  'assisting-pair',
  '左右同宮',
  '左輔與右弼同守命宮。',
  both(at('命', '左輔'), at('命', '右弼')),
);
extra(
  'sun-beam-at-mao',
  '日梁同宮',
  '太陽與天梁同守命宮。',
  both(at('命', '太陽'), at('命', '天梁')),
);
extra(
  'emperor-noon',
  '極向離明',
  '命在午，紫微獨坐。',
  both(branch('命', '午'), at('命', '紫微'), majorCount('命', 1)),
);
extra('emperor-life', '紫微入命', '直接查命宮的主星清單是否列有紫微。', at('命', '紫微'));
extra('born-lu-wealth', '化祿入財', '帶生年化祿的星坐財帛宮。', at('財帛', '化祿'));
extra('born-power-career', '化權入官', '帶生年化權的星坐官祿宮。', at('官祿', '化權'));
extra(
  'machine-moon-three',
  '機月同梁三星會',
  '命宮四正恰有天機、太陰、天同、天梁其中三顆。四顆到齊另見機月同梁。',
  both(enough('命:四正', 3, '天機', '太陰', '天同', '天梁'), [
    'at-most',
    '命:四正',
    3,
    '天機',
    '太陰',
    '天同',
    '天梁',
  ]),
);
extra('assistants-meet', '輔弼同會', '左輔與右弼都在命宮四正。', at('命:四正', '左輔', '右弼'));
extra('nobles-meet', '魁鉞同會', '天魁與天鉞都在命宮四正。', at('命:四正', '天魁', '天鉞'));
extra(
  'ke-power',
  '科權雙會',
  '帶生年化科與化權的兩顆星均落命宮四正。',
  at('命:四正', '化科', '化權'),
);
module.exports = { rules, ji, sha, empty, classic };
