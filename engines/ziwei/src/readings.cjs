'use strict';

const { readingFacts } = require('./reading-facts.cjs');

// Each pair gives a traditional reading cue and an observable way to try it.
const stars = {
  紫微: ['lead', '看誰能把分散的人聚在一起', '召集相關的人，先確認誰有最後決定權'],
  天機: ['think', '留意事情改變時還有哪些走法', '把眼前的兩種做法各試一小步，再決定要走哪條路'],
  太陽: ['lead', '留意誰願意把自己的做法示範給別人看', '親手示範一次，再請對方用自己的方式重做'],
  武曲: ['keep', '先盤點手上的時間、錢與工具', '把能動用的資源寫成一張短清單，留一份備用'],
  天同: ['relate', '從相處起來舒服的條件入手', '問一句怎樣安排比較舒服，留意對方是否也有機會開口'],
  廉貞: ['think', '從規矩與人情碰在一起的地方讀起', '把願意通融的事和必須守住的約定分開談'],
  天府: ['keep', '看手上有哪些東西可以慢慢累積', '找出一項值得留下的安排，也記下維持它要花的心力'],
  太陰: ['keep', '留意那些有人默默照顧、卻很少被提起的細節', '把一件平常沒人看見的準備工作說出來'],
  貪狼: [
    'relate',
    '看興趣和交情怎麼把人帶進新場合',
    '選一個真正好奇的對象深入聊，看看話題能走多遠',
  ],
  巨門: [
    'think',
    '從雙方對同一句話的不同理解讀起',
    '用自己的話重說一次約定，請對方指出兩人理解不同的地方',
  ],
  天相: ['relate', '看各方的條件是否有人照應', '先把雙方各自答應的事寫清楚，再看誰還需要支援'],
  天梁: ['keep', '看看出了岔子時誰會出面照應', '先商量哪件事需要幫忙，以及做到哪裡就交回去'],
  七殺: [
    'lead',
    '看局面還不明朗時，誰願意先承擔決定',
    '挑出今天非決定不可的一件事，也交代決定錯了如何收拾',
  ],
  破軍: ['lead', '留意舊做法在哪個環節已經行不通', '挑一個可以回頭的小環節試改，保留原做法當對照'],
};

// question, followed by four different exercises tied to the palace's lead-star family.
const topics = {
  命宮: [
    'life',
    '命宮｜你習慣怎麼開局',
    '新任務沒人分工時，你通常先做哪件事？',
    '先約大家決定第一步，之後聽聽誰原本有不同打算。',
    '先畫兩條可能的路，指出哪個新消息會讓你改變主意。',
    '拿最近順利的一次當例子，找出當時手邊已經備妥的條件。',
    '回想上次加入新團隊，你是跟誰聊過才有了自己的想法？',
  ],
  兄弟: [
    'siblings',
    '兄弟宮｜同輩怎麼分擔',
    '同輩要一起照顧家裡或合辦一件事，誰先把話挑明？',
    '分工前先問誰願意主責，別讓第一個開口的人默默包辦。',
    '如果兩個人都說「我可以」，再問一句各自能做到什麼時候。',
    '把已經有人在做的事列出來，尤其留意採買、聯絡這些不起眼的工作。',
    '找一次容易合作的經驗，問對方最希望保留哪個習慣。',
  ],
  夫妻: [
    'partnership',
    '夫妻宮｜兩個人怎麼談約定',
    '關係走到要一起做決定時，彼此最需要先談清楚什麼？',
    '下次安排共同假日，可以各提一個堅持，再輪流決定一件事。',
    '從一次說好卻會錯意的小事談起，問對方當時以為你答應了什麼。',
    '把固定支出或相處時間攤開來，看看兩人對「夠用」有沒有相同的想像。',
    '讓兩個人各自選一次想過的週末，留意自己能不能自在說出偏好。',
  ],
  子女: [
    'mentoring',
    '子女宮｜怎麼把經驗交給晚輩',
    '帶晚輩或新手時，哪一步適合交給對方親手試？',
    '示範一次就把工具交出去，約好什麼情況下才由你接手。',
    '請對方說說自己的解法，你會聽見哪個指示還不夠清楚。',
    '把安全、時間和材料備好，給對方留一小塊能犯錯的空間。',
    '先問對方想學哪一小段，從他願意自己再試一次的地方往下教。',
  ],
  財帛: [
    'resources',
    '財帛宮｜手上的錢如何安排',
    '遇到原本沒排進預算的開銷，你會怎麼挪？',
    '拿一筆最近的額外支出，回看當時怎麼決定先付哪一項。',
    '用實際金額比對兩種付法，順手寫下原先漏算的條件。',
    '算算固定支出之後還有多少可調度，替最常超支的一項設提醒。',
    '回看一筆為了相聚而花的錢，分清當天最值得保留的是哪部分。',
  ],
  疾厄: [
    'rhythm',
    '疾厄宮｜忙起來怎麼留餘裕',
    '事情一趕，哪一段原本留給自己的時間最先被挪走？',
    '看下週行程，替最趕的兩件事排出先後，留一個空檔。',
    '記下三天最忙的時段，找出哪次只是因為同時答應太多事。',
    '挑出一個能照平常時間收工的晚上，提前準備隔天的第一件工作。',
    '找一個能自在說「今天先到這裡」的場合，試著把那句話用到別處。',
  ],
  遷移: [
    'away',
    '遷移宮｜換個環境會露出哪一面',
    '到陌生場合，你靠什麼找到自己的位置？',
    '進場前選一件能主動幫忙的小事，做完看看誰願意接著合作。',
    '把想知道的一個問題帶進現場，和兩個人聊過再比較答案。',
    '先查好交通、時間和要帶的東西，把注意力留給第一次見面的人。',
    '先從一個聊得來的人開始，請他介紹一個你原本不會認識的人。',
  ],
  僕役: [
    'allies',
    '交友宮｜誰適合一起做事',
    '從認識到合作，什麼細節最能看出彼此合不合拍？',
    '約做一件能在一週內完成的小事，看看兩人如何接下決定。',
    '請彼此各說一遍合作方式，趁事情還小時把模糊的部分講清楚。',
    '先約好工具、時間由誰準備，做一次就知道分工是否合用。',
    '留心誰既願意聽你說，也能直接拒絕不合適的邀請。',
  ],
  官祿: [
    'work',
    '官祿宮｜工作裡最常接下什麼責任',
    '回頭看最近完成的案子，哪個環節最需要你出手？',
    '把你拍板的那一步記下來，交代下次能由誰代為決定。',
    '留下當時用來判斷的兩個依據，讓下一位接手的人也能理解。',
    '列出讓案子順利交付的準備工作，爭取把它們排進下次工期。',
    '回想一次順利的交接，找出哪一句確認讓合作變得容易。',
  ],
  田宅: [
    'home',
    '田宅宮｜什麼安排讓人住得下來',
    '一個住處要怎麼安排，才合你每天的作息？',
    '挑家裡最常卡住動線的一處，先移動一件東西試用一週。',
    '和同住的人各畫一次使用空間的順序，找出兩人容易碰在一起的時段。',
    '先整理最常拿取的三樣東西，為它們留一個容易放回去的位置。',
    '各挑一個希望保留的角落，從這裡談公共空間怎麼使用。',
  ],
  福德: [
    'rest',
    '福德宮｜什麼休息真的讓你回過神',
    '空出一個下午，你怎麼知道自己有歇到？',
    '試一次自己選起點和終點的短活動，結束後看看還想不想繼續。',
    '把一件牽掛寫下下一步再放下，留意休息時是否還一直回頭想。',
    '留出一段不用打點任何人的固定時間，隔天回看哪個安排最省心。',
    '比較獨處和找人聊聊之後的感覺，替下次休假留下真正喜歡的一項。',
  ],
  父母: [
    'elders',
    '父母宮｜長輩的意見怎麼聽',
    '碰到長輩或前輩的建議，怎麼留下有用的部分？',
    '自己先作一個小決定，再請對方說說他最擔心哪一步。',
    '問一個具體例子，弄清楚那句提醒原本是在什麼情況下成立。',
    '把對方熟悉的做法試用一次，記下今天還適用的條件。',
    '找個雙方都從容的時間，互換一段各自第一次遇到這件事的經驗。',
  ],
};
const families = ['lead', 'think', 'keep', 'relate'];
const order = [
  '命宮',
  '兄弟',
  '夫妻',
  '子女',
  '財帛',
  '疾厄',
  '遷移',
  '僕役',
  '官祿',
  '田宅',
  '福德',
  '父母',
];
const join = (names) => names.join('、');

function palaceChapter(chart, name) {
  const index = chart.palaces.findIndex((p) => p.name === name);
  const local = chart.palaces[index];
  const opposite = chart.palaces[local.opposite];
  const borrowed = local.stars.length === 0;
  const basis = borrowed ? opposite : local;
  const root = '/palaces/' + index;
  const other = '/palaces/' + local.opposite;
  const [id, title, question, ...exercises] = topics[name];
  const refs = [
    root + '/name',
    root + '/branch',
    root + '/stars',
    root + '/opposite',
    other + '/name',
    other + '/stars',
  ];
  const placement = borrowed
    ? local.branch + '位本宮無主星，這裡借對宮' + opposite.name + '的' + join(basis.stars) + '來讀'
    : local.branch + '位坐' + join(local.stars);
  const [style, cue] = stars[basis.stars[0]];
  let link;
  if (local.changes.length) {
    link = '本宮還見' + join(local.changes) + '。';
    refs.push(root + '/changes');
  } else if (basis.stars[1]) {
    link = '同坐的' + basis.stars[1] + '則提醒你，' + stars[basis.stars[1]][2] + '。';
  } else {
    const tri = local.trines[0];
    link =
      '順著三方看到' +
      chart.palaces[tri].branch +
      '位的' +
      chart.palaces[tri].name +
      '，可以把兩宮對著讀。';
    refs.push(root + '/trines/0', '/palaces/' + tri + '/name', '/palaces/' + tri + '/branch');
  }
  return {
    id,
    title,
    rule:
      'zw.' +
      id +
      '.' +
      (borrowed ? 'borrow' : 'seat') +
      '.' +
      basis.stars.join('+') +
      (local.changes.length ? '.change' : ''),
    text:
      question +
      placement +
      '。按' +
      basis.stars[0] +
      '的取象，' +
      cue +
      '。' +
      link +
      exercises[families.indexOf(style)],
    refs,
  };
}

function renderChapters(chart) {
  const chapters = order.map((name) => palaceChapter(chart, name));
  const life = chart.palaces[chart.life],
    body = chart.palaces[chart.body];
  const same = chart.life === chart.body;
  const [first, last] = body.ages;
  const text = same
    ? '命宮、身宮都在' +
      life.branch +
      '。想知道自己說的和做的有多接近，可以翻回命宮那一章，挑一件你常說重視的事，再看這週實際花了多少時間在上面。'
    : '命宮在' +
      life.branch +
      '，身宮落' +
      body.branch +
      '位的' +
      body.name +
      '。命宮讀起手的習慣，身宮借' +
      body.name +
      '的題目看你把力氣花在哪裡。各找一件最近做過的事，看看兩處可不可以用同一個例子說明。';
  chapters.push({
    id: 'life-body',
    title: '命身合讀｜把想法放回生活',
    rule: 'zw.life-body.' + (same ? 'same' : 'apart') + '.' + body.name,
    text:
      text +
      '這張' +
      chart.bureau +
      '盤在身宮所列的大限是虛歲' +
      first +
      '到' +
      last +
      '歲；這是盤上的十年區段，用來定位宮位。',
    refs: [
      '/life',
      '/body',
      '/bureau',
      '/palaces/' + chart.life + '/branch',
      '/palaces/' + chart.body + '/branch',
      '/palaces/' + chart.body + '/name',
      '/palaces/' + chart.body + '/ages',
    ],
  });
  return chapters;
}

function readZiweiChart(chart) {
  const facts = readingFacts(chart);
  return { edition: 'ziwei-readings/1', chart: facts, chapters: renderChapters(facts) };
}
module.exports = { renderChapters, readZiweiChart };
