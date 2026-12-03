'use strict';
const cafe = 'https://cafeastrology.com/articles/aspectpatterns.html';
const huber =
  'https://astrologicalpsychology.org/wp-content/uploads/2023/12/33ea1-figures_2.3.40-43_aspect_figures.pdf';
const jones = 'https://www.astro.com/astrology/in_jonespatterns_e.htm';
const hammer = 'https://www.astro.com/astrowiki/en/Thor%27s_Hammer';
const rules = [];
function figure(id, name, english, points, reading, source = cafe, edges) {
  const requirements = [];
  if (edges) requirements.push(...edges);
  else
    for (let i = 1; i < points.length; i++)
      for (let j = 0; j < i; j++) {
        const delta = Math.abs(points[i] - points[j]);
        requirements.push([j, i, Math.min(delta, 360 - delta)]);
      }
  rules.push({
    id,
    name,
    english,
    group: '相位圖形',
    reading,
    source,
    size: points.length,
    edges: requirements,
    aliases: [],
  });
}
figure(
  'grand-trine',
  '大三角',
  'Grand Trine',
  [0, 120, 240],
  '三顆行星兩兩相距約 120°。點開三條邊，可以看到哪一條最接近正三分相。',
);
figure(
  't-square',
  'T 三角',
  'T-Square',
  [0, 90, 180],
  '兩顆行星對分，同時與第三顆形成四分相。兩條 90° 的交點就是頂點。',
);
figure(
  'minor-grand-trine',
  '小三角',
  'Minor Grand Trine',
  [0, 60, 120],
  '兩顆行星相距約 120°，第三顆分別與它們形成 60°。',
  huber,
);
figure(
  'wedge',
  '調停三角',
  'Wedge',
  [0, 60, 180],
  '先找到對分的兩端，第三顆行星要對其中一端成 60°、對另一端成 120°。',
  huber,
);
figure(
  'grand-cross',
  '大十字',
  'Grand Cross',
  [0, 90, 180, 270],
  '四顆行星組成兩條對分軸與四條四分相。六條邊全部列入驗算。',
);
figure(
  'kite',
  '風箏',
  'Kite',
  [0, 120, 180, 240],
  '先找大三角，再找第四顆行星。它須對分其中一個頂點，並與另外兩個頂點各成 60°。',
);
figure(
  'mystic-rectangle',
  '神祕矩形',
  'Mystic Rectangle',
  [0, 60, 180, 240],
  '兩條對分軸構成對角線，四條外邊由兩個 60° 與兩個 120° 組成。',
);
figure(
  'cradle',
  '搖籃',
  'Cradle',
  [0, 60, 120, 180],
  '四顆行星沿半圈排開。外側兩端對分，中間有三條 60° 邊與兩條 120° 邊。',
);
figure(
  'grand-sextile',
  '大六分相',
  'Grand Sextile',
  [0, 60, 120, 180, 240, 300],
  '六顆行星形成六角形。逐一檢查六條 60°、六條 120° 及三條 180° 的連線。',
);
figure('yod', '上帝之指', 'Yod', [0, 60, 210], '底邊是 60°，兩端各以 150° 接到同一顆頂點行星。');
figure(
  'boomerang',
  '迴力鏢',
  'Boomerang Yod',
  [0, 60, 210, 30],
  'Yod 的頂點再對分第四顆行星。只查這四條定義邊，第四顆與底邊端點的角度另可自行比較。',
  cafe,
  [
    [0, 1, 60],
    [0, 2, 150],
    [1, 2, 150],
    [2, 3, 180],
  ],
);
figure(
  'thors-hammer',
  '雷神之鎚',
  'Thor’s Hammer',
  [0, 90, 225],
  '兩顆行星互成 90°，第三顆與兩端各成 135°。',
  hammer,
);
figure(
  'golden-yod',
  '黃金指向',
  'Golden Yod',
  [0, 72, 216],
  '兩顆行星相距 72°，第三顆到兩端各為 144°。',
  null,
);
figure('eye', '眼形三角', 'Eye', [0, 30, 60], '一條 60° 底邊與兩條 30° 短邊形成窄三角。', huber);
figure(
  'irritation-triangle',
  '刺激三角',
  'Irritation Triangle',
  [0, 30, 180],
  '沿對分軸找第三顆行星，兩端與它形成 30°、150°。',
  huber,
);
figure(
  'small-learning',
  '小學習三角',
  'Small Learning Triangle',
  [0, 30, 90],
  '三條邊各為 30°、60°、90°。本版只辨幾何，不區分行星行進方向。',
  huber,
);
figure(
  'medium-learning',
  '中學習三角（30° 式）',
  'Medium Learning Triangle',
  [0, 30, 120],
  '三條邊各為 30°、90°、120°。兩條長邊之間夾著短短的 30°。',
  huber,
);
figure(
  'learning-60-90-150',
  '學習三角（60° 式）',
  '60–90–150 Learning Triangle',
  [0, 60, 150],
  '這個三角由 60°、90°、150° 組成，與 30° 的一式分開辨認。',
  huber,
);
figure(
  'search-triangle',
  '尋索三角',
  'Search Triangle',
  [0, 30, 150],
  '兩顆行星相距 30°，第三顆分別離它們 120° 和 150°。',
  huber,
);
figure(
  'trapeze',
  '梯形',
  'Trapeze',
  [0, 120, 210, 270],
  '四顆行星構成一條 60°、兩條 90°、一條 120° 與兩條 150°。',
  huber,
);
figure(
  'irritation-rectangle',
  '刺激矩形',
  'Irritation Rectangle',
  [0, 30, 180, 210],
  '兩條對分軸的端點彼此相隔約 30°，長邊為 150°。',
  huber,
);
figure(
  'striving',
  '奮進形',
  'Striving Figure',
  [0, 150, 180, 210],
  '一顆行星對分另一端的中央星，再以 150° 連到中央星兩側的行星。兩側及底邊也逐邊驗算。',
  huber,
);
figure(
  'double-ambivalence',
  '雙重調停形',
  'Double Ambivalence Figure',
  [0, 120, 180, 270],
  '以對分軸為中心，另外兩顆行星分別連成直角邊與三分、六分相邊。',
  huber,
);
figure(
  'large-learning',
  '大學習三角',
  'Large Learning Triangle',
  [0, 90, 210],
  '三條邊各為 90°、120°、150°。頂點互換後，仍以同一組行星計數。',
  huber,
);
figure(
  'quintile-triangle',
  '五分相三角',
  'Quintile Triangle',
  [0, 72, 144],
  '兩條 72° 邊與一條 144° 邊。五分相與倍五分相共用小相位容許度。',
  null,
);
figure(
  'pentagram',
  '五芒星',
  'Grand Quintile',
  [0, 72, 144, 216, 288],
  '五顆行星接近正五邊形，同時計入五條 72° 外邊與五條 144° 對角線。',
  null,
);
function other(id, name, english, group, reading, source) {
  rules.push({ id, name, english, group, reading, source, aliases: [] });
}
other(
  'sign-stellium',
  '同星座群星',
  'Sign Stellium',
  '群星',
  '同一星座至少有三顆行星，可同時出現兩組。這條只查星座歸屬。',
  null,
);
other(
  'house-stellium',
  '同宮群星',
  'House Stellium',
  '群星',
  '同一宮位至少有三顆行星。若出生地未提供，宮位留待補資料。',
  null,
);
other(
  'conjunction-cluster',
  '緊密合相群',
  'Conjunction Cluster',
  '群星',
  '至少三顆行星，任兩顆的角距都在合相容許度內。列出每個最大的合相群。',
  null,
);
other('bundle', '束狀', 'Bundle', '全盤分布', '十顆行星能放進不超過 120° 的連續圓弧。', jones);
other(
  'bowl',
  '碗狀',
  'Bowl',
  '全盤分布',
  '最短覆蓋弧為 150° 至 180°，其餘九段相鄰空隙各小於 60°。',
  jones,
);
other(
  'bucket',
  '桶狀',
  'Bucket',
  '全盤分布',
  '取出一顆作桶柄，餘下九顆落入 120° 至 180° 的弧，桶柄兩側各空出至少 60°。',
  jones,
);
other(
  'locomotive',
  '火車頭',
  'Locomotive',
  '全盤分布',
  '最大空隙介於 105° 與 135°，其餘每段均小於 60°。空隙的兩端可以由圓周次序查出。',
  jones,
);
other(
  'seesaw',
  '蹺蹺板',
  'Seesaw',
  '全盤分布',
  '恰有兩段至少 60° 的空隙，各群至少兩顆，且兩群之間至少有一組對分相。',
  jones,
);
other(
  'splay',
  '三足形',
  'Splay',
  '全盤分布',
  '以至少 50° 的空隙切出恰好三群，每群至少兩顆。這是本版辨認三個聚點的門檻。',
  jones,
);
other(
  'splash',
  '散點形',
  'Splash',
  '全盤分布',
  '十顆行星散在至少八個星座，最大相鄰空隙不超過 60°。',
  jones,
);
module.exports = { rules };
