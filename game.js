const SAVE_KEY = "neko-clicker-v2";

// 仲間にできる猫の種類。レベルを上げるほど効果が大きくなる
// auto: レベル1あたりの、1秒ごとに増えるなでP（なでる力はお世話道具で上げる）
const CATS = [
  {
    id: "chatora",
    name: "茶トラ",
    trait: "そばで丸くなってくれる",
    coat: ["#f3a85c", "#d9823a"],
    baseCost: 15,
    auto: 0.2,
  },
  {
    id: "mike",
    name: "三毛猫",
    trait: "自分からすり寄ってくる",
    coat: ["#ffffff", "#e08a3c", "#3b2a20"],
    baseCost: 40,
    auto: 0.5,
  },
  {
    id: "kuro",
    name: "黒猫",
    trait: "幸運を招く",
    coat: ["#2f2a2e", "#4a4248"],
    baseCost: 250,
    auto: 2,
  },
  {
    id: "sabatora",
    name: "サバトラ",
    trait: "人なつっこい",
    coat: ["#9aa1a8", "#5e666e"],
    baseCost: 600,
    auto: 4,
  },
  {
    id: "persian",
    name: "ペルシャ",
    trait: "見ているだけで癒やされる",
    coat: ["#f4ece0", "#d8c8b0"],
    baseCost: 4000,
    auto: 25,
  },
  {
    id: "mainecoon",
    name: "メインクーン",
    trait: "大きな体でどっしり甘える",
    coat: ["#a0714a", "#6e4a2e"],
    baseCost: 12000,
    auto: 60,
  },
  {
    id: "kijitora",
    name: "キジトラ",
    trait: "野性味あふれる",
    coat: ["#8a6a48", "#3f3024"],
    pattern: "stripes",
    baseCost: 40000,
    auto: 160,
  },
  {
    id: "hachiware",
    name: "ハチワレ",
    trait: "八の字模様がチャームポイント",
    coat: ["#2f2a2e", "#ffffff"],
    pattern: "hachiware",
    baseCost: 130000,
    auto: 450,
  },
  {
    id: "shiro",
    name: "白猫",
    trait: "日なたでまぶしく光る",
    coat: ["#ffffff", "#e6e2dc"],
    baseCost: 400000,
    auto: 1200,
  },
  {
    id: "siamese",
    name: "シャム",
    trait: "おしゃべり好き",
    coat: ["#f3e6cf", "#5a4032"],
    pattern: "point",
    baseCost: 1200000,
    auto: 3200,
  },
  {
    id: "russianblue",
    name: "ロシアンブルー",
    trait: "控えめなほほえみ",
    coat: ["#8e9cad", "#5d6b7c"],
    baseCost: 4000000,
    auto: 9000,
  },
  {
    id: "americanshorthair",
    name: "アメショ",
    trait: "好奇心いっぱい",
    coat: ["#c9ccd0", "#3d3f44"],
    pattern: "stripes",
    baseCost: 13000000,
    auto: 25000,
  },
  {
    id: "scottishfold",
    name: "スコティ",
    trait: "まるい顔で見つめてくる",
    coat: ["#d8c3a5", "#a88c6a"],
    baseCost: 40000000,
    auto: 65000,
  },
  {
    id: "bengal",
    name: "ベンガル",
    trait: "ヒョウ柄で元気いっぱい",
    coat: ["#e2a654", "#4a3020"],
    pattern: "spots",
    baseCost: 130000000,
    auto: 180000,
  },
  {
    id: "ragdoll",
    name: "ラグドール",
    trait: "抱っこされるのが好き",
    coat: ["#f6efe4", "#7a6a60"],
    pattern: "point",
    baseCost: 400000000,
    auto: 480000,
  },
];

// なでる力を上げるお世話道具。何回でも買えて、買うたびに値段が上がる
// click: 1個あたりの「なでる」で増えるなでP
const TOOLS = [
  { id: "teaser", name: "猫じゃらし", icon: "🌾", note: "ふりふりすると大よろこび", baseCost: 20, click: 1 },
  { id: "brush", name: "ブラシ", icon: "🖌️", note: "毛づやがよくなる", baseCost: 300, click: 5 },
  { id: "scratcher", name: "爪とぎ", icon: "🪵", note: "ごきげんでなでさせてくれる", baseCost: 3000, click: 20 },
  { id: "tower", name: "キャットタワー", icon: "🏠", note: "高いところから甘えにくる", baseCost: 25000, click: 100 },
];

// 転生（猫たちと旅に出る）
// またたびの数 = floor(√(このプレイでたまったなでPの累計 ÷ PRESTIGE_UNIT))
// またたび1個につき、なでPの獲得量（なでる・自動の両方）が BONUS_PER_MATATABI 増える
const PRESTIGE_UNIT = 1e6;
const BONUS_PER_MATATABI = 0.02;

// またたびで買える永続効果。どれも1回だけ買えて、旅に出ても消えない
// （またたびを使っても、ボーナスは「これまでにもらった合計」で決まるので下がらない）
const PERKS = [
  { id: "memories", name: "旅の思い出", icon: "🧳", desc: "旅のあと、なでP 1,000 を持った状態で始まる", cost: 1 },
  { id: "stamp", name: "肉球スタンプ", icon: "🐾", desc: "なでたときのなでPが +25%", cost: 3 },
  { id: "bed", name: "ふかふかベッド", icon: "🛏️", desc: "自動でたまるなでPが +25%", cost: 3 },
  { id: "maneki", name: "まねき上手", icon: "🔔", desc: "猫のレベルアップの値段の伸びが 1.15倍 → 1.14倍", cost: 10 },
  { id: "toolbox", name: "道具箱", icon: "🧰", desc: "旅に出ても、お世話道具が半分残る", cost: 15 },
  { id: "daisuki", name: "大好きのしるし", icon: "💗", desc: "10レベルごとの効果が 2倍 → 2.5倍", cost: 25 },
];
const MEMORIES_START_POINTS = 1000;
// 削除した永続効果「猫の手紙」の値段。買っていたセーブには返す
const REMOVED_LETTER_COST = 2;

// ルーム猫（画面の真ん中でなでる猫）。またたびで迎えると、いつでも切り替えられる
// pet: なでたときのなでP（お世話道具の分は別に足す） / cost: 迎える値段（またたび）
// face: 真ん中の猫の描き方。fur 地の色 / mark 模様の色 / mark2 2つめの模様の色 / pattern 模様
//       ear 耳の外側 / eye 目 / line 口とひげ / inner 耳の内側
const ROOM_CATS = {
  chatora: { pet: 1, cost: 0, face: { fur: "#f3a85c", mark: "#d9823a", pattern: "tabby" } },
  mike: { pet: 2, cost: 2, face: { fur: "#fffaf3", mark: "#e8913f", mark2: "#3b2a20", pattern: "mike" } },
  kuro: { pet: 4, cost: 3, face: { fur: "#2f2a2e", pattern: "solid", eye: "#e8c547", line: "#e9e2da", inner: "#6b5560" } },
  sabatora: { pet: 6, cost: 4, face: { fur: "#a8afb6", mark: "#5e666e", pattern: "tabby" } },
  persian: { pet: 10, cost: 6, face: { fur: "#f4ece0", pattern: "solid", eye: "#c8892e" } },
  mainecoon: { pet: 15, cost: 8, face: { fur: "#a0714a", mark: "#5e3f26", pattern: "tabby" } },
  kijitora: { pet: 25, cost: 10, face: { fur: "#8a6a48", mark: "#3f3024", pattern: "tabby", eye: "#4a3a1a" } },
  hachiware: { pet: 40, cost: 13, face: { fur: "#ffffff", mark: "#2f2a2e", pattern: "hachiware", ear: "#2f2a2e", inner: "#6b5560", eye: "#d9a441" } },
  shiro: { pet: 60, cost: 16, face: { fur: "#ffffff", pattern: "solid", eye: "#5b9bd5" } },
  siamese: { pet: 100, cost: 20, face: { fur: "#f3e6cf", mark: "#5a4032", pattern: "point", ear: "#5a4032", eye: "#4a90d9", inner: "#8a6a5a" } },
  russianblue: { pet: 150, cost: 25, face: { fur: "#8e9cad", pattern: "solid", eye: "#5fae62", line: "#2f3640", inner: "#c9a7b0" } },
  americanshorthair: { pet: 250, cost: 30, face: { fur: "#c9ccd0", mark: "#3d3f44", pattern: "tabby" } },
  scottishfold: { pet: 400, cost: 40, face: { fur: "#d8c3a5", pattern: "solid", eye: "#c8892e" } },
  bengal: { pet: 600, cost: 50, face: { fur: "#e2a654", mark: "#4a3020", pattern: "spots" } },
  ragdoll: { pet: 1000, cost: 60, face: { fur: "#f6efe4", mark: "#7a6a60", pattern: "point", ear: "#7a6a60", eye: "#4a90d9", inner: "#a8928a" } },
};
const FIRST_ROOM_CAT = "chatora";
const PERK_BOOST = 1.25;
const MANEKI_COST_GROWTH = 1.14;
const DAISUKI_MILESTONE = 2.5;

// 10レベルごとに効果が2倍になる
const MILESTONE_STEP = 10;
const COST_GROWTH = 1.15;

const state = {
  points: 0,
  clickPower: 1,
  autoPerSec: 0,
  levels: Object.fromEntries(CATS.map((item) => [item.id, 0])),
  tools: Object.fromEntries(TOOLS.map((item) => [item.id, 0])),
  runEarned: 0, // このプレイ（前回の転生から）でたまったなでPの累計
  totalEarned: 0, // これまでにたまったなでPの累計（転生しても残る）
  matatabi: 0, // 今持っている（使える）またたび
  matatabiEarned: 0, // これまでにもらったまたたびの合計。ボーナスはこちらで決まる
  prestigeCount: 0,
  perks: Object.fromEntries(PERKS.map((item) => [item.id, false])),
  roomCat: FIRST_ROOM_CAT, // 今のルーム猫
  roomCatsOwned: Object.fromEntries(CATS.map((item) => [item.id, item.id === FIRST_ROOM_CAT])), // 迎えた猫
};

let lastPrestigeGain = 0;

let activeTab = "cats";

const pointsEl = document.getElementById("points");
const clickPowerEl = document.getElementById("click-power");
const perSecondEl = document.getElementById("per-second");
const upgradesEl = document.getElementById("upgrades");
const toolsEl = document.getElementById("tools");
const tabButtons = document.querySelectorAll(".tab");
const cat = document.getElementById("cat");
const room = document.getElementById("room");
const floaters = document.getElementById("floaters");
const resetBtn = document.getElementById("reset");
const matatabiEl = document.getElementById("matatabi");
const prestigeEl = document.getElementById("prestige");
const prestigeDialog = document.getElementById("prestige-dialog");
const prestigeGainEl = document.getElementById("prestige-gain");
const prestigeAfterEl = document.getElementById("prestige-after");
const prestigeLostEl = document.getElementById("prestige-lost");
const prestigeKeptEl = document.getElementById("prestige-kept");
const perksEl = document.getElementById("perks");
const roomCatsEl = document.getElementById("room-cats");
const hintEl = document.querySelector(".hint");
const prestigeConfirmBtn = document.getElementById("prestige-confirm");
const prestigeCancelBtn = document.getElementById("prestige-cancel");

function hasPerk(id) {
  return state.perks[id] === true;
}

function costOf(breed) {
  const growth = hasPerk("maneki") ? MANEKI_COST_GROWTH : COST_GROWTH;
  return Math.floor(breed.baseCost * Math.pow(growth, state.levels[breed.id]));
}

function toolCostOf(tool) {
  return Math.floor(tool.baseCost * Math.pow(COST_GROWTH, state.tools[tool.id]));
}

function milestoneFactor() {
  return hasPerk("daisuki") ? DAISUKI_MILESTONE : 2;
}

function multiplierAt(level) {
  return Math.pow(milestoneFactor(), Math.floor(level / MILESTONE_STEP));
}

function effectAt(breed, level) {
  return breed.auto * level * multiplierAt(level);
}

function effectText(breed, level) {
  return `+${formatNumber(effectAt(breed, level))} なでP / 秒`;
}

// カードの丸いアイコンの塗り方。coat の1色目が地の色、2色目が模様の色
function coatStyle(breed) {
  const [a, b, c] = breed.coat;
  switch (breed.pattern) {
    case "stripes":
      return `background: repeating-linear-gradient(60deg, ${a} 0 6px, ${b} 6px 9px)`;
    case "hachiware":
      return `background: conic-gradient(from 150deg at 50% 42%, ${b} 0 60deg, ${a} 60deg 360deg)`;
    case "point":
      return `background: radial-gradient(circle at 50% 40%, ${a} 0 38%, ${b} 85%)`;
    case "spots":
      return `background: radial-gradient(circle at 30% 30%, ${b} 0 4px, transparent 5px), radial-gradient(circle at 68% 40%, ${b} 0 4px, transparent 5px), radial-gradient(circle at 45% 70%, ${b} 0 4px, transparent 5px), radial-gradient(circle at 75% 75%, ${b} 0 3px, transparent 4px), ${a}`;
    default:
      return c
        ? `background: conic-gradient(${a} 0 40%, ${b} 40% 70%, ${c} 70% 100%)`
        : `background: radial-gradient(circle at 35% 30%, ${a} 0 55%, ${b} 100%)`;
  }
}

// 猫一覧に出す猫（ルーム猫は一覧に出さない）
function listedCats() {
  return CATS.filter((breed) => breed.id !== state.roomCat);
}

// 一覧でひとつ前の猫をまだ仲間にしていない猫は「？？？」で隠す
function isSecret(cats, index) {
  if (index === 0) return false;
  return state.levels[cats[index].id] === 0 && state.levels[cats[index - 1].id] === 0;
}

function breedById(id) {
  return CATS.find((breed) => breed.id === id);
}

function formatNumber(value) {
  const abs = Math.abs(value);
  const units = [
    [1e16, "京"],
    [1e12, "兆"],
    [1e8, "億"],
    [1e4, "万"],
  ];
  for (const [threshold, unit] of units) {
    if (abs >= threshold) {
      const scaled = value / threshold;
      const digits = scaled >= 100 ? 0 : scaled >= 10 ? 1 : 2;
      return `${trimZeros(scaled.toFixed(digits))}${unit}`;
    }
  }
  if (abs >= 100) return Math.floor(value).toLocaleString("ja-JP");
  return trimZeros(value.toFixed(abs >= 10 ? 1 : 2));
}

function trimZeros(text) {
  return text.replace(/\.0+$/, "").replace(/(\.\d*?)0+$/, "$1");
}

function bonusMultiplier(matatabi = state.matatabiEarned) {
  return 1 + matatabi * BONUS_PER_MATATABI;
}

function bonusText(matatabi = state.matatabiEarned) {
  return `+${trimZeros((matatabi * BONUS_PER_MATATABI * 100).toFixed(1))}%`;
}

// 今転生したらもらえるまたたびの数
function prestigeGain() {
  return Math.floor(Math.sqrt(state.runEarned / PRESTIGE_UNIT));
}

// 次の1個までに必要な、このプレイでの累計
function nextMatatabiAt() {
  return Math.pow(prestigeGain() + 1, 2) * PRESTIGE_UNIT;
}

function addPoints(amount) {
  state.points += amount;
  state.runEarned += amount;
  state.totalEarned += amount;
}

function recomputeRates() {
  let click = ROOM_CATS[state.roomCat].pet;
  let auto = 0;
  for (const breed of CATS) {
    auto += effectAt(breed, state.levels[breed.id]);
  }
  for (const tool of TOOLS) {
    click += tool.click * state.tools[tool.id];
  }
  const bonus = bonusMultiplier();
  state.clickPower = click * bonus * (hasPerk("stamp") ? PERK_BOOST : 1);
  state.autoPerSec = auto * bonus * (hasPerk("bed") ? PERK_BOOST : 1);
}

function render() {
  pointsEl.textContent = `${formatNumber(Math.floor(state.points))} なでP`;
  renderRoom();
  clickPowerEl.textContent = `+${formatNumber(state.clickPower)}`;
  perSecondEl.textContent = `${formatNumber(state.autoPerSec)} / 秒`;

  upgradesEl.innerHTML = "";
  let shownSecret = false;
  let hiddenCount = 0;
  const cats = listedCats();
  for (const [index, breed] of cats.entries()) {
    if (isSecret(cats, index)) {
      if (shownSecret) {
        hiddenCount += 1;
        continue;
      }
      shownSecret = true;
      upgradesEl.appendChild(secretCard(breed));
      continue;
    }
    const level = state.levels[breed.id];
    const cost = costOf(breed);
    const nextMilestone = (Math.floor(level / MILESTONE_STEP) + 1) * MILESTONE_STEP;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "upgrade";
    if (level === 0) button.classList.add("locked");
    button.dataset.cost = cost;
    button.disabled = state.points < cost;
    if (!button.disabled) button.classList.add("affordable");
    button.innerHTML = `
      <span class="breed-icon" style="${coatStyle(breed)}"></span>
      <span class="upgrade-name">${breed.name}<span class="upgrade-level">${level > 0 ? `Lv.${level}` : "まだいない"}</span></span>
      <span class="upgrade-desc">${breed.trait}：${level > 0 ? effectText(breed, level) : effectText(breed, 1)}</span>
      <span class="upgrade-owned">${level > 0 ? `次は ${effectText(breed, level + 1)}・Lv.${nextMilestone}で${milestoneFactor()}倍` : "仲間にするとLv.1"}</span>
      <span class="upgrade-cost"><span class="upgrade-action">${level > 0 ? "レベルアップ" : "仲間にする"}</span>${formatNumber(cost)} なでP</span>
    `;
    button.addEventListener("click", () => levelUp(breed));
    upgradesEl.appendChild(button);
  }
  if (hiddenCount > 0) {
    const note = document.createElement("li");
    note.className = "upgrade-note";
    note.textContent = `ほかにも ${hiddenCount} 種類の猫が待っているよ`;
    upgradesEl.appendChild(note);
  }

  toolsEl.innerHTML = "";
  for (const tool of TOOLS) {
    const owned = state.tools[tool.id];
    const cost = toolCostOf(tool);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "upgrade";
    if (owned === 0) button.classList.add("locked");
    button.dataset.cost = cost;
    button.disabled = state.points < cost;
    if (!button.disabled) button.classList.add("affordable");
    button.innerHTML = `
      <span class="tool-icon" aria-hidden="true">${tool.icon}</span>
      <span class="upgrade-name">${tool.name}<span class="upgrade-level">${owned > 0 ? `${owned}個` : "未所持"}</span></span>
      <span class="upgrade-desc">${tool.note}</span>
      <span class="upgrade-owned">1個で なでる +${formatNumber(tool.click)}${owned > 0 ? `・合計 +${formatNumber(tool.click * owned)}` : ""}</span>
      <span class="upgrade-cost"><span class="upgrade-action">買う</span>${formatNumber(cost)} なでP</span>
    `;
    button.addEventListener("click", () => buyTool(tool));
    toolsEl.appendChild(button);
  }

  renderMatatabi();
  renderRoomCat();
  renderRoomCats();
  renderPerks();
  renderPrestige();

  roomCatsEl.hidden = activeTab !== "room";
  upgradesEl.hidden = activeTab !== "cats";
  toolsEl.hidden = activeTab !== "tools";
  prestigeEl.hidden = activeTab !== "prestige";
  for (const tab of tabButtons) {
    const selected = tab.dataset.tab === activeTab;
    tab.classList.toggle("active", selected);
    tab.setAttribute("aria-selected", String(selected));
  }
}

function secretCard(breed) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "upgrade locked secret";
  button.disabled = true;
  button.innerHTML = `
    <span class="breed-icon secret-icon" aria-hidden="true">？</span>
    <span class="upgrade-name">？？？<span class="upgrade-level">まだ会えない</span></span>
    <span class="upgrade-desc">ひとつ前の猫を仲間にすると会える</span>
    <span class="upgrade-owned">&nbsp;</span>
    <span class="upgrade-cost"><span class="upgrade-action">仲間にする</span>${formatNumber(breed.baseCost)} なでP</span>
  `;
  return button;
}

function renderMatatabi() {
  matatabiEl.textContent = `${formatNumber(state.matatabi)}個（${bonusText()}）`;
}

// 真ん中の猫の見た目と案内文を、今のルーム猫に合わせる
function renderRoomCat() {
  const breed = breedById(state.roomCat);
  const face = ROOM_CATS[state.roomCat].face;
  const vars = {
    "--fur": face.fur,
    "--mark": face.mark || face.fur,
    "--mark2": face.mark2 || face.mark || face.fur,
    "--ear": face.ear || face.fur,
    "--eye": face.eye || "#3b2a20",
    "--line": face.line || "#3b2a20",
    "--inner": face.inner || "#f8c9b0",
  };
  for (const [name, value] of Object.entries(vars)) cat.style.setProperty(name, value);
  cat.dataset.pattern = face.pattern;
  cat.setAttribute("aria-label", `${breed.name}をなでてなでPをためる`);
  hintEl.textContent = `ルーム猫の${breed.name}をなでて、なでPをためよう`;
}

function renderRoomCats() {
  roomCatsEl.innerHTML = "";
  const intro = document.createElement("p");
  intro.className = "prestige-lead";
  intro.innerHTML = "またたびで猫を<strong>ルーム猫</strong>として迎えると、真ん中でなでる猫をいつでも切り替えられます。なでたときのなでPは猫ごとに変わります。ルーム猫は猫一覧には出ません（レベルと効果はそのまま残ります）。";
  roomCatsEl.appendChild(intro);
  for (const breed of CATS) {
    const room = ROOM_CATS[breed.id];
    const owned = state.roomCatsOwned[breed.id];
    const current = state.roomCat === breed.id;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "upgrade perk room-cat-card";
    if (current) button.classList.add("owned", "current");
    else if (owned) button.classList.add("adopted");
    button.disabled = current || (!owned && state.matatabi < room.cost);
    if (!button.disabled) button.classList.add("affordable");
    const badge = current ? "ルーム中" : owned ? "迎え済み" : "";
    const action = current
      ? '<span class="upgrade-action">今のルーム猫</span>'
      : owned
        ? '<span class="upgrade-action">切り替え</span>ルーム猫にする'
        : `<span class="upgrade-action">迎える</span>またたび ${formatNumber(room.cost)}個`;
    button.innerHTML = `
      <span class="breed-icon" style="${coatStyle(breed)}"></span>
      <span class="upgrade-name">${breed.name}${badge ? `<span class="upgrade-level">${badge}</span>` : ""}</span>
      <span class="upgrade-desc">なでたとき +${formatNumber(room.pet)} なでP</span>
      <span class="upgrade-owned">${breed.trait}</span>
      <span class="upgrade-cost">${action}</span>
    `;
    if (!current) button.addEventListener("click", () => (owned ? switchRoomCat(breed) : adoptRoomCat(breed)));
    roomCatsEl.appendChild(button);
  }
}

function adoptRoomCat(breed) {
  const cost = ROOM_CATS[breed.id].cost;
  if (state.roomCatsOwned[breed.id] || state.matatabi < cost) return;
  state.matatabi -= cost;
  state.roomCatsOwned[breed.id] = true;
  lastPrestigeGain = 0;
  render();
  save();
}

function switchRoomCat(breed) {
  if (!state.roomCatsOwned[breed.id] || state.roomCat === breed.id) return;
  state.roomCat = breed.id;
  recomputeRates();
  render();
  save();
}

function renderPerks() {
  perksEl.innerHTML = "";
  for (const perk of PERKS) {
    const owned = hasPerk(perk.id);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "upgrade perk";
    if (owned) button.classList.add("owned");
    button.disabled = owned || state.matatabi < perk.cost;
    if (!button.disabled) button.classList.add("affordable");
    button.innerHTML = `
      <span class="tool-icon" aria-hidden="true">${perk.icon}</span>
      <span class="upgrade-name">${perk.name}${owned ? '<span class="upgrade-level">購入済み</span>' : ""}</span>
      <span class="upgrade-desc">${perk.desc}</span>
      <span class="upgrade-owned">&nbsp;</span>
      <span class="upgrade-cost">${owned ? '<span class="upgrade-action">効果あり</span>' : `<span class="upgrade-action">買う</span>またたび ${formatNumber(perk.cost)}個`}</span>
    `;
    if (!owned) button.addEventListener("click", () => buyPerk(perk));
    perksEl.appendChild(button);
  }
}

function buyPerk(perk) {
  if (hasPerk(perk.id) || state.matatabi < perk.cost) return;
  state.matatabi -= perk.cost;
  state.perks[perk.id] = true;
  lastPrestigeGain = 0;
  recomputeRates();
  render();
  save();
}

// 「旅立ち」タブの中身。数値だけを書き換えるので、毎フレーム呼んでも軽い
function renderPrestige() {
  if (activeTab !== "prestige") return;
  const gainNow = prestigeGain();
  const next = nextMatatabiAt();
  const progress = Math.min(1, state.runEarned / next);
  prestigeEl.querySelector("[data-field=matatabi]").textContent = `${formatNumber(state.matatabi)}個`;
  prestigeEl.querySelector("[data-field=bonus]").textContent =
    `${bonusText()}（もらった合計 ${formatNumber(state.matatabiEarned)}個）`;
  prestigeEl.querySelector("[data-field=count]").textContent = `${formatNumber(state.prestigeCount)}回`;
  prestigeEl.querySelector("[data-field=run]").textContent = `${formatNumber(Math.floor(state.runEarned))} なでP`;
  prestigeEl.querySelector("[data-field=gain]").textContent = `${formatNumber(gainNow)}個`;
  prestigeEl.querySelector("[data-field=next]").textContent =
    `あと ${formatNumber(Math.ceil(next - state.runEarned))} なでP で ${formatNumber(gainNow + 1)}個に`;
  prestigeEl.querySelector(".progress-bar").style.width = `${(progress * 100).toFixed(1)}%`;
  const button = prestigeEl.querySelector("#prestige-open");
  button.disabled = gainNow < 1;
  const message = prestigeEl.querySelector("[data-field=message]");
  message.textContent = lastPrestigeGain > 0
    ? `新しい町に引っ越しました！ またたびを ${formatNumber(lastPrestigeGain)}個 もらいました`
    : gainNow < 1
      ? `このプレイで ${formatNumber(PRESTIGE_UNIT)} なでP ためると、旅に出られます`
      : "";
}

function openPrestigeDialog() {
  const gainNow = prestigeGain();
  if (gainNow < 1) return;
  prestigeGainEl.textContent = `${formatNumber(gainNow)}個`;
  prestigeAfterEl.textContent =
    `${formatNumber(state.matatabi + gainNow)}個（ボーナス ${bonusText(state.matatabiEarned + gainNow)}）`;

  // 持っている永続効果に合わせて「なくなるもの・残るもの」を書き換える
  const lost = ["なでP", "猫の仲間とレベル"];
  const kept = [];
  if (hasPerk("toolbox")) kept.push("お世話道具の半分（道具箱）");
  else lost.push("お世話道具");
  if (hasPerk("memories")) kept.push(`なでP ${formatNumber(MEMORIES_START_POINTS)} から始まる（旅の思い出）`);
  kept.push(`ルーム猫（${breedById(state.roomCat).name}）と迎えた猫`, "買った永続効果", "旅に出た回数");
  prestigeLostEl.innerHTML = lost.map((item) => `<li>${item}</li>`).join("");
  prestigeKeptEl.querySelectorAll("li.dynamic").forEach((node) => node.remove());
  for (const item of kept) {
    const li = document.createElement("li");
    li.className = "dynamic";
    li.textContent = item;
    prestigeKeptEl.appendChild(li);
  }
  prestigeDialog.showModal();
}

function prestige() {
  const gainNow = prestigeGain();
  if (gainNow < 1) return;
  state.matatabi += gainNow;
  state.matatabiEarned += gainNow;
  state.prestigeCount += 1;
  state.points = hasPerk("memories") ? MEMORIES_START_POINTS : 0;
  state.runEarned = 0;
  for (const breed of CATS) state.levels[breed.id] = 0;
  for (const tool of TOOLS) {
    state.tools[tool.id] = hasPerk("toolbox") ? Math.floor(state.tools[tool.id] / 2) : 0;
  }
  lastPrestigeGain = gainNow;
  recomputeRates();
  render();
  save();
}

// 部屋に集まっている猫（最大 MAX_ROOM_CATS 匹まで表示）
// 仲間にした猫（ルーム猫を除く）の顔を、レベルの合計の数だけ並べる
const MAX_ROOM_CATS = 40;
let roomSignature = "";

function seeded(n) {
  const x = Math.sin(n * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

// 部屋に出す猫の並び（猫の id の配列）を決める
// レベルの合計が上限以内なら、各猫をレベルと同じ数だけ出す
// 上限を超えたら、どの猫も最低1匹は出し、残りの枠をレベルの比率で割り振る
function roomCatSlots() {
  const joined = listedCats().filter((breed) => state.levels[breed.id] > 0);
  const totalLevels = joined.reduce((sum, breed) => sum + state.levels[breed.id], 0);
  if (totalLevels <= MAX_ROOM_CATS) {
    return joined.flatMap((breed) => Array(state.levels[breed.id]).fill(breed.id));
  }
  const count = MAX_ROOM_CATS;
  const extra = count - joined.length;
  const shares = joined.map((breed) => {
    const exact = (extra * state.levels[breed.id]) / totalLevels;
    return { breed, n: 1 + Math.floor(exact), rest: exact - Math.floor(exact) };
  });
  let left = count - shares.reduce((sum, share) => sum + share.n, 0);
  for (const share of [...shares].sort((a, b) => b.rest - a.rest)) {
    if (left <= 0) break;
    share.n += 1;
    left -= 1;
  }
  return shares.flatMap((share) => Array(share.n).fill(share.breed.id));
}

// 小さな顔のアイコン（真ん中の猫と同じ毛色・模様を、目と鼻だけで簡単に描く）
function miniFaceSvg(id) {
  const face = ROOM_CATS[id].face;
  const fur = face.fur;
  const mark = face.mark || fur;
  const mark2 = face.mark2 || mark;
  const ear = face.ear || fur;
  const eye = face.eye || "#3b2a20";
  const patterns = {
    tabby: `<g fill="${mark}"><path d="M100 50 L90 74 L110 74 Z"/><path d="M78 54 L72 74 L88 72 Z"/><path d="M122 54 L128 74 L112 72 Z"/></g>`,
    mike: `<g clip-path="url(#head-clip)"><ellipse cx="58" cy="76" rx="40" ry="34" fill="${mark}"/><ellipse cx="150" cy="70" rx="36" ry="30" fill="${mark2}"/></g>`,
    hachiware: `<g clip-path="url(#head-clip)"><path d="M20 40 L180 40 L180 132 L136 132 L100 74 L64 132 L20 132 Z" fill="${mark}"/></g>`,
    point: `<ellipse cx="100" cy="132" rx="34" ry="24" fill="${mark}" opacity="0.55"/>`,
    spots: `<g fill="${mark}"><ellipse cx="70" cy="68" rx="9" ry="7"/><ellipse cx="128" cy="66" rx="9" ry="7"/><ellipse cx="46" cy="110" rx="8" ry="9"/><ellipse cx="154" cy="110" rx="8" ry="9"/><ellipse cx="100" cy="160" rx="9" ry="6"/></g>`,
    solid: "",
  };
  return `<svg viewBox="0 0 200 200" aria-hidden="true">
    <path d="M38 92 L52 24 L96 66 Z M162 92 L148 24 L104 66 Z" fill="${ear}"/>
    <ellipse cx="100" cy="112" rx="74" ry="64" fill="${fur}"/>
    ${patterns[face.pattern] || ""}
    <g fill="${eye}"><ellipse cx="72" cy="110" rx="11" ry="14"/><ellipse cx="128" cy="110" rx="11" ry="14"/></g>
    <path d="M92 126 L108 126 L100 135 Z" fill="#e86a7a"/>
  </svg>`;
}

function renderRoom() {
  const slots = roomCatSlots();
  const signature = slots.join(",");
  if (signature === roomSignature) return;
  roomSignature = signature;
  while (room.children.length > slots.length) room.lastChild.remove();
  slots.forEach((id, i) => {
    let node = room.children[i];
    if (node && node.dataset.breed === id) return; // 同じ場所の同じ猫はそのまま
    const fresh = document.createElement("span");
    fresh.className = "room-cat";
    fresh.dataset.breed = id;
    fresh.title = breedById(id).name;
    fresh.innerHTML = miniFaceSvg(id);
    const angle = seeded(i + 101) * Math.PI * 2;
    const radius = 0.62 + seeded(i + 201) * 0.36;
    fresh.style.left = `${50 + Math.cos(angle) * radius * 46}%`;
    fresh.style.top = `${48 + Math.sin(angle) * radius * 44}%`;
    const size = 26 + seeded(i + 301) * 14;
    fresh.style.width = `${size}px`;
    fresh.style.height = `${size}px`;
    fresh.style.animationDelay = `${seeded(i + 401) * -3}s, 0s`;
    if (seeded(i + 501) > 0.5) fresh.classList.add("flip");
    if (node) room.replaceChild(fresh, node);
    else room.appendChild(fresh);
  });
}

function gain(amount, x, y) {
  addPoints(amount);
  spawnFloater(amount, x, y);
  render();
  save();
}

function spawnFloater(amount, x, y) {
  const node = document.createElement("span");
  node.className = "floater";
  node.textContent = `+${formatNumber(amount)} なでP`;
  const bounds = floaters.getBoundingClientRect();
  node.style.left = `${x - bounds.left}px`;
  node.style.top = `${y - bounds.top}px`;
  floaters.appendChild(node);
  node.addEventListener("animationend", () => node.remove());
}

function levelUp(breed) {
  const cost = costOf(breed);
  if (state.points < cost) return;
  state.points -= cost;
  state.levels[breed.id] += 1;
  recomputeRates();
  render();
  save();
}

function buyTool(tool) {
  const cost = toolCostOf(tool);
  if (state.points < cost) return;
  state.points -= cost;
  state.tools[tool.id] += 1;
  recomputeRates();
  render();
  save();
}

function save() {
  localStorage.setItem(
    SAVE_KEY,
    JSON.stringify({
      points: state.points,
      levels: state.levels,
      tools: state.tools,
      runEarned: state.runEarned,
      totalEarned: state.totalEarned,
      matatabi: state.matatabi,
      matatabiEarned: state.matatabiEarned,
      prestigeCount: state.prestigeCount,
      perks: state.perks,
      roomCat: state.roomCat,
      roomCatsOwned: state.roomCatsOwned,
    })
  );
}

function load() {
  const raw = localStorage.getItem(SAVE_KEY);
  if (!raw) return;
  try {
    const data = JSON.parse(raw);
    if (typeof data.points === "number" && data.points >= 0) state.points = data.points;
    if (data.levels && typeof data.levels === "object") {
      for (const breed of CATS) {
        const level = data.levels[breed.id];
        if (Number.isInteger(level) && level >= 0) state.levels[breed.id] = level;
      }
    }
    if (data.tools && typeof data.tools === "object") {
      for (const tool of TOOLS) {
        const count = data.tools[tool.id];
        if (Number.isInteger(count) && count >= 0) state.tools[tool.id] = count;
      }
    }
    // 転生の項目がない以前のセーブは、手持ちのなでPを累計の始まりとする
    const isCount = (value) => typeof value === "number" && value >= 0 && Number.isFinite(value);
    state.runEarned = isCount(data.runEarned) ? data.runEarned : state.points;
    state.totalEarned = isCount(data.totalEarned) ? data.totalEarned : state.points;
    if (Number.isInteger(data.matatabi) && data.matatabi >= 0) state.matatabi = data.matatabi;
    // 永続効果より前のセーブは、まだ1個も使っていないので「持っている数＝もらった合計」
    state.matatabiEarned =
      Number.isInteger(data.matatabiEarned) && data.matatabiEarned >= state.matatabi
        ? data.matatabiEarned
        : state.matatabi;
    if (data.perks && typeof data.perks === "object") {
      for (const perk of PERKS) state.perks[perk.id] = data.perks[perk.id] === true;
      // 削除した「猫の手紙」を買っていたら、またたびを返す（次のセーブからは消える）
      if (data.perks.letter === true) state.matatabi += REMOVED_LETTER_COST;
    }
    if (data.roomCatsOwned && typeof data.roomCatsOwned === "object") {
      for (const breed of CATS) state.roomCatsOwned[breed.id] = data.roomCatsOwned[breed.id] === true;
    }
    state.roomCatsOwned[FIRST_ROOM_CAT] = true;
    if (typeof data.roomCat === "string" && state.roomCatsOwned[data.roomCat]) state.roomCat = data.roomCat;
    if (Number.isInteger(data.prestigeCount) && data.prestigeCount >= 0) state.prestigeCount = data.prestigeCount;
  } catch {
    localStorage.removeItem(SAVE_KEY);
  }
}

cat.addEventListener("click", (event) => {
  cat.classList.remove("pop");
  void cat.offsetWidth;
  cat.classList.add("pop");
  clearTimeout(cat.popTimer);
  cat.popTimer = setTimeout(() => cat.classList.remove("pop"), 220);
  gain(state.clickPower, event.clientX, event.clientY);
});

for (const tab of tabButtons) {
  tab.addEventListener("click", () => {
    activeTab = tab.dataset.tab;
    lastPrestigeGain = 0;
    render();
  });
}

prestigeEl.querySelector("#prestige-open").addEventListener("click", openPrestigeDialog);
prestigeCancelBtn.addEventListener("click", () => prestigeDialog.close());
prestigeConfirmBtn.addEventListener("click", () => {
  prestigeDialog.close();
  prestige();
});

resetBtn.addEventListener("click", () => {
  if (!confirm("またたびも含めてすべて消して、最初から始めますか？")) return;
  state.points = 0;
  state.runEarned = 0;
  state.totalEarned = 0;
  state.matatabi = 0;
  state.matatabiEarned = 0;
  for (const perk of PERKS) state.perks[perk.id] = false;
  for (const breed of CATS) state.roomCatsOwned[breed.id] = breed.id === FIRST_ROOM_CAT;
  state.roomCat = FIRST_ROOM_CAT;
  state.prestigeCount = 0;
  lastPrestigeGain = 0;
  for (const breed of CATS) state.levels[breed.id] = 0;
  for (const tool of TOOLS) state.tools[tool.id] = 0;
  recomputeRates();
  render();
  save();
});

let last = performance.now();
function tick(now) {
  const delta = Math.min((now - last) / 1000, 0.25);
  last = now;
  if (state.autoPerSec > 0) {
    addPoints(state.autoPerSec * delta);
    pointsEl.textContent = `${formatNumber(Math.floor(state.points))} なでP`;
    renderRoom();
    for (const button of document.querySelectorAll(".upgrade")) {
      if (!button.dataset.cost) continue;
      const affordable = state.points >= Number(button.dataset.cost);
      button.disabled = !affordable;
      button.classList.toggle("affordable", affordable);
    }
    renderPrestige();
  }
  requestAnimationFrame(tick);
}

setInterval(save, 2000);
load();
recomputeRates();
render();
requestAnimationFrame(tick);
