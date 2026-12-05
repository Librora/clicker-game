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
  { id: "letter", name: "猫の手紙", icon: "✉️", desc: "旅のあと、茶トラがLv.1で仲間になった状態で始まる", cost: 2 },
  { id: "stamp", name: "肉球スタンプ", icon: "🐾", desc: "なでたときのなでPが +25%", cost: 3 },
  { id: "bed", name: "ふかふかベッド", icon: "🛏️", desc: "自動でたまるなでPが +25%", cost: 3 },
  { id: "maneki", name: "まねき上手", icon: "🔔", desc: "猫のレベルアップの値段の伸びが 1.15倍 → 1.14倍", cost: 10 },
  { id: "toolbox", name: "道具箱", icon: "🧰", desc: "旅に出ても、お世話道具が半分残る", cost: 15 },
  { id: "daisuki", name: "大好きのしるし", icon: "💗", desc: "10レベルごとの効果が 2倍 → 2.5倍", cost: 25 },
];
const MEMORIES_START_POINTS = 1000;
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

// ひとつ前の猫をまだ仲間にしていない猫は「？？？」で隠す
function isSecret(index) {
  if (index === 0) return false;
  return state.levels[CATS[index].id] === 0 && state.levels[CATS[index - 1].id] === 0;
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
  let click = 1;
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
  for (const [index, breed] of CATS.entries()) {
    if (isSecret(index)) {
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
  renderPerks();
  renderPrestige();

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
  if (hasPerk("letter")) kept.push("茶トラ Lv.1 から始まる（猫の手紙）");
  kept.push("買った永続効果", "旅に出た回数");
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
  if (hasPerk("letter")) state.levels.chatora = 1;
  for (const tool of TOOLS) {
    state.tools[tool.id] = hasPerk("toolbox") ? Math.floor(state.tools[tool.id] / 2) : 0;
  }
  lastPrestigeGain = gainNow;
  recomputeRates();
  render();
  save();
}

// 部屋に集まっている猫（最大 MAX_ROOM_CATS 匹まで表示）
const MAX_ROOM_CATS = 40;
const CAT_FACES = ["🐈", "🐱", "🐈‍⬛", "😺", "😸", "🐾"];
let roomCount = -1;

function seeded(n) {
  const x = Math.sin(n * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

function renderRoom() {
  const count = Math.min(MAX_ROOM_CATS, Math.floor(state.points));
  if (count === roomCount) return;
  while (room.children.length > count) room.lastChild.remove();
  for (let i = room.children.length; i < count; i += 1) {
    const node = document.createElement("span");
    node.className = "room-cat";
    node.textContent = CAT_FACES[Math.floor(seeded(i + 1) * CAT_FACES.length)];
    const angle = seeded(i + 101) * Math.PI * 2;
    const radius = 0.62 + seeded(i + 201) * 0.36;
    node.style.left = `${50 + Math.cos(angle) * radius * 46}%`;
    node.style.top = `${48 + Math.sin(angle) * radius * 44}%`;
    node.style.fontSize = `${18 + seeded(i + 301) * 14}px`;
    node.style.animationDelay = `${seeded(i + 401) * -3}s`;
    if (seeded(i + 501) > 0.5) node.classList.add("flip");
    room.appendChild(node);
  }
  roomCount = count;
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
    }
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
