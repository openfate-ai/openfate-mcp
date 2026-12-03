'use strict';

const { readingFacts } = require('./reading-facts.cjs');
const signs = {
  Aries: ['牡羊', 0, '先用一次行動探路'],
  Taurus: ['金牛', 1, '給自己時間，等到手感穩了再往下做'],
  Gemini: ['雙子', 2, '把不同說法拿來比一比'],
  Cancer: ['巨蟹', 3, '先弄清楚什麼讓人安心'],
  Leo: ['獅子', 0, '讓別人看見你願意為什麼出力'],
  Virgo: ['處女', 1, '從一個可以修好的細節下手'],
  Libra: ['天秤', 2, '先聽雙方怎麼衡量同一件事'],
  Scorpio: ['天蠍', 3, '追問彼此真正捨不得的是什麼'],
  Sagittarius: ['射手', 0, '走遠一點，看看原本的想法還適不適用'],
  Capricorn: ['摩羯', 1, '先排清楚順序及能承擔的責任'],
  Aquarius: ['水瓶', 2, '暫時跳出大家習慣的分工來想'],
  Pisces: ['雙魚', 3, '留意話還沒說出口時現場的氣氛'],
};
const houses = [
  '',
  '自己如何出場、如何開始一件事',
  '自己的收入、物品和可支配的時間',
  '每天傳遞的消息、學習和短程往來',
  '住處、家人和私下的安排',
  '創作、遊戲與表達喜歡的方式',
  '每天重複的工作及照料細節',
  '一對一合作與親密關係的約定',
  '兩個人共同使用的錢或承諾',
  '進修、遠行和接觸陌生觀點',
  '職責、公開成果和別人對你的期待',
  '朋友、社群和一起做的事',
  '需要獨處、在幕後整理的事',
];
const planets = {
  Sun: [
    '太陽',
    '自己想成為什麼樣的人',
    '哪件事做成之後，你最想在上面署自己的名？',
    '做一件能公開示範的小事，看看你希望別人記住哪個選擇。',
    '找一項願意反覆練習的本領，替它留下固定時段。',
    '請一位熟悉你的人舉例，什麼時候你的主張最清楚。',
    '回頭看一件沒人稱讚也想做完的事，寫下自己在乎的理由。',
  ],
  Moon: [
    '月亮',
    '怎樣才覺得被照顧',
    '累了一天，你希望別人替你做什麼？',
    '找一次能自己決定節奏的短休息，比較前後的心情。',
    '留心回家後習慣先做哪件小事，試著把它提前準備好。',
    '把需要說成一句具體的請求，看看對方能不能直接照做。',
    '記下一個讓你放鬆的場景，分辨是陪伴、安靜還是熟悉的環境起了作用。',
  ],
  Mercury: [
    '水星',
    '說清楚一件事',
    '你腦中已經明白的事，別人第一次聽得懂嗎？',
    '先講結論，再讓對方指出還需要哪一個例子。',
    '拿一件實物或一組數字來解釋，把抽象的字換成兩人都能確認的細節。',
    '請對方用自己的話轉述，你會很快聽見哪一段還模糊。',
    '談難開口的事前先寫下一句重點，留下時間聽對方回應。',
  ],
  Venus: [
    '金星',
    '喜歡怎麼表達',
    '要讓人知道你欣賞他，你會選什麼方式？',
    '主動約一次自己真心期待的見面，再問對方想怎麼安排。',
    '想一件對方平常用得到的小事，把喜歡放進這個細節。',
    '各自說一件最近欣賞的作品，看看喜歡的是不是同一個地方。',
    '回想一次沒有說出口的感謝，找一個對方收得到的方式補上。',
  ],
  Mars: [
    '火星',
    '怎麼出手、怎麼說不',
    '事情拖著沒動時，哪一步由你來做最乾脆？',
    '設一個今天就做得完的小目標，做完再決定是否加碼。',
    '先清掉一個反覆卡住你的環節，看工作能不能順勢往下走。',
    '把爭議寫成一句可以回答的問題，約好什麼時候作決定。',
    '想起一次勉強答應的邀約，替下次準備一句說得出口的拒絕。',
  ],
  Jupiter: [
    '木星',
    '什麼值得再學一步',
    '最近哪一次嘗試，讓你的選擇變多了？',
    '挑一個能親身試做的場合，去過一次再決定是否深入。',
    '找一位能給你具體回饋的人，帶一份做過的東西去請教。',
    '比較兩個立場不同的說法，記下哪個問題讓你改變主意。',
    '回想一次被人耐心帶過的經驗，把同樣的耐心用在一個新手身上。',
  ],
  Saturn: [
    '土星',
    '責任要接到哪裡',
    '哪一件事因為你總是接手，大家已經忘了重新分工？',
    '接下責任前先談權限，尤其講清楚誰能改期限。',
    '算一次每週實際要花的時間，再決定可以承諾到哪一天。',
    '把彼此的責任各寫成一句話，確認中間有沒有人接不到的部分。',
    '選一件經常硬撐的事，先說出需要幫忙的具體時間。',
  ],
  Uranus: [
    '天王星',
    '什麼規矩值得試著改',
    '日常有哪個步驟只是一直沿用，卻沒人記得原因？',
    '找一個可以隨時還原的小改動，親自試一輪。',
    '留下原本的成果和工時，才看得出新方法是否真的省力。',
    '邀一個做法和你不同的人示範，看看哪個差異值得借用。',
    '先問最常受這條規矩影響的人，他希望哪部分鬆動。',
  ],
  Neptune: [
    '海王星',
    '想像如何落到紙上',
    '哪一個腦中很美的畫面，最需要一點具體形狀？',
    '先做出能讓人看到的草稿，暫時把規模縮到一天能完成。',
    '補上一項材料、時間或地點，看看想像從哪裡開始可行。',
    '請朋友描述他看到的草稿，比對你想傳達的部分有沒有被看見。',
    '記下一個打動你的畫面，再替它找到一個可觀察的細節。',
  ],
  Pluto: [
    '冥王星',
    '什麼習慣值得重新談',
    '有些做法早就不合用，為什麼還一直保留？',
    '先停下一個可逆的小步驟，留心誰最先感受到差別。',
    '盤點維持舊做法花掉的時間，挑成本最高的一項重新商量。',
    '問原本的決定是誰做的，也聽聽今天受影響的人怎麼想。',
    '分清自己想留下的是那件事，還是它原本帶給你的安全感。',
  ],
};
const relationships = {
  conjunction: ['合相', '適合把兩個題目放進同一個場景，看看什麼時候同時出現'],
  sextile: ['六合', '可以找一個小契機，試試一件事能否順手幫到另一件'],
  square: ['刑相', '可以回想一次兩件事彼此卡住的時候，辨認最需要取捨的是哪一步'],
  trine: ['拱相', '適合找一次不用刻意安排也配合得來的經驗，想想當時已經具備哪些條件'],
  opposition: ['對分相', '可以把兩端的需要各說一遍，再看看哪個時候適合把主導權換手'],
};
const bodyName = (b) => planets[b][0];
const degree = (x) => Number(x.toFixed(2)) + '°';
function planetChapter(chart, p, i) {
  const [name, title, question, ...exercises] = planets[p.body];
  const [sign, element, cue] = signs[p.sign];
  const path = '/positions/' + i;
  const text =
    question +
    name +
    '在' +
    sign +
    '座、第' +
    p.house +
    '宮。讀這個位置時，可以' +
    cue +
    '，再從「' +
    houses[p.house] +
    '」找例子。';
  let annotation = '';
  if (p.motion === 'retrograde') annotation = '盤上標為逆行，指當時地心所見的黃經正在減少。';
  if (p.motion === 'stationary') annotation = '盤上標為留，這段時間內黃經變動很小。';
  return {
    id: p.body.toLowerCase(),
    title: name + '｜' + title,
    rule: 'we.' + p.body + '.' + p.sign + '.h' + p.house + '.' + p.motion,
    text: text + annotation + exercises[element],
    refs: [path + '/body', path + '/sign', path + '/house', path + '/motion'],
  };
}
function angleChapter(chart, key) {
  const asc = key === 'ascendant';
  const point = chart[key],
    [sign, , cue] = signs[point.sign];
  const title = asc ? '上升｜第一次見面' : '天頂｜別人怎麼記得你的工作';
  const lead = asc
    ? '走進一個沒人認識你的場合，旁人最先看見哪一面？當時東方地平線與黃道的交點'
    : '想想最近一次交付成果，別人怎麼描述你在其中的角色？當地子午線上的天頂';
  const prompt = asc
    ? '找一位後來熟悉你的朋友，問他初見時注意到哪個動作，再和自己的記憶比一比。'
    : '挑一個曾交到別人手上的成果，問使用它的人哪個環節最有幫助。';
  return {
    id: key,
    title,
    rule: 'we.' + key + '.' + point.sign,
    text:
      lead +
      '落在' +
      sign +
      '座，黃經為' +
      point.longitude +
      '°。用這個星座讀這一題，可以' +
      cue +
      '。' +
      prompt,
    refs: ['/' + key + '/sign', '/' + key + '/longitude'],
  };
}
function aspectChapter(chart) {
  const a = chart.aspects[0];
  if (!a)
    return {
      id: 'aspect',
      title: '相位｜從容許度開始',
      rule: 'we.aspect.none',
      text:
        '十個天體用這張盤設定的 ' +
        chart.orb +
        '° 容許度檢查後，沒有一對落進五種主要相位。可以先挑太陽、月亮兩章各寫一個例子，再放寬容許度重排，看看哪一對最先出現。',
      refs: ['/orb', '/aspects'],
    };
  const [left, right] = a.bodies;
  const [name, exercise] = relationships[a.type];
  return {
    id: 'aspect',
    title: '相位｜全盤最接近精確的一組',
    rule: 'we.aspect.' + left + '.' + a.type + '.' + right,
    text:
      bodyName(left) +
      '與' +
      bodyName(right) +
      '形成' +
      name +
      '，實際夾角約 ' +
      degree(a.separation) +
      '，距精確相位約 ' +
      degree(a.orb) +
      '。這是五種主要相位中偏差最小的一組。把「' +
      planets[left][1] +
      '」與「' +
      planets[right][1] +
      '」兩章放在一起，' +
      exercise +
      '。',
    refs: ['/aspects/0/bodies', '/aspects/0/type', '/aspects/0/separation', '/aspects/0/orb'],
  };
}
function renderChapters(chart) {
  return [
    ...chart.positions.map((p, i) => planetChapter(chart, p, i)),
    angleChapter(chart, 'ascendant'),
    angleChapter(chart, 'midheaven'),
    aspectChapter(chart),
  ];
}
function readWesternChart(chart) {
  const facts = readingFacts(chart);
  return { edition: 'western-readings/1', chart: facts, chapters: renderChapters(facts) };
}
module.exports = { renderChapters, readWesternChart };
