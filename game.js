const SAVE_KEY = "neko-clicker-v2";

// 仲間にできる猫の種類。レベルを上げるほど効果が大きくなる
// click: レベル1あたりの「なでる」で増える猫 / auto: レベル1あたりの毎秒増える猫
const CATS = [
  {
    id: "chatora",
    name: "茶トラ",
    trait: "なで上手",
    coat: ["#f3a85c", "#d9823a"],
    baseCost: 15,
    click: 1,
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
    trait: "なでると幸運を招く",
    coat: ["#2f2a2e", "#4a4248"],
    baseCost: 250,
    click: 8,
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
    trait: "大きな手でなでられ上手",
    coat: ["#a0714a", "#6e4a2e"],
    baseCost: 12000,
    click: 80,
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

// 10レベルごとに効果が2倍になる
const MILESTONE_STEP = 10;
const COST_GROWTH = 1.15;

const state = {
  points: 0,
  clickPower: 1,
  autoPerSec: 0,
  levels: Object.fromEntries(CATS.map((item) => [item.id, 0])),
  tools: Object.fromEntries(TOOLS.map((item) => [item.id, 0])),
};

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

function costOf(breed) {
  return Math.floor(breed.baseCost * Math.pow(COST_GROWTH, state.levels[breed.id]));
}

function toolCostOf(tool) {
  return Math.floor(tool.baseCost * Math.pow(COST_GROWTH, state.tools[tool.id]));
}

function multiplierAt(level) {
  return Math.pow(2, Math.floor(level / MILESTONE_STEP));
}

function effectAt(breed, level) {
  const scale = level * multiplierAt(level);
  return { click: (breed.click || 0) * scale, auto: (breed.auto || 0) * scale };
}

function effectText(breed, level) {
  const effect = effectAt(breed, level);
  return breed.click
    ? `なでる +${formatNumber(effect.click)} なでP`
    : `+${formatNumber(effect.auto)} なでP / 秒`;
}

function coatStyle(breed) {
  const [a, b, c] = breed.coat;
  return c
    ? `background: conic-gradient(${a} 0 40%, ${b} 40% 70%, ${c} 70% 100%)`
    : `background: radial-gradient(circle at 35% 30%, ${a} 0 55%, ${b} 100%)`;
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

function recomputeRates() {
  let click = 1;
  let auto = 0;
  for (const breed of CATS) {
    const effect = effectAt(breed, state.levels[breed.id]);
    click += effect.click;
    auto += effect.auto;
  }
  for (const tool of TOOLS) {
    click += tool.click * state.tools[tool.id];
  }
  state.clickPower = click;
  state.autoPerSec = auto;
}

function render() {
  pointsEl.textContent = `${formatNumber(Math.floor(state.points))} なでP`;
  renderRoom();
  clickPowerEl.textContent = `+${formatNumber(state.clickPower)}`;
  perSecondEl.textContent = `${formatNumber(state.autoPerSec)} / 秒`;

  upgradesEl.innerHTML = "";
  for (const breed of CATS) {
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
      <span class="upgrade-owned">${level > 0 ? `次は ${effectText(breed, level + 1)}・Lv.${nextMilestone}で2倍` : "仲間にするとLv.1"}</span>
      <span class="upgrade-cost"><span class="upgrade-action">${level > 0 ? "レベルアップ" : "仲間にする"}</span>${formatNumber(cost)} なでP</span>
    `;
    button.addEventListener("click", () => levelUp(breed));
    upgradesEl.appendChild(button);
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

  upgradesEl.hidden = activeTab !== "cats";
  toolsEl.hidden = activeTab !== "tools";
  for (const tab of tabButtons) {
    const selected = tab.dataset.tab === activeTab;
    tab.classList.toggle("active", selected);
    tab.setAttribute("aria-selected", String(selected));
  }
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
  state.points += amount;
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
    render();
  });
}

resetBtn.addEventListener("click", () => {
  if (!confirm("猫たちとお別れして、最初から始めますか？")) return;
  state.points = 0;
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
    state.points += state.autoPerSec * delta;
    pointsEl.textContent = `${formatNumber(Math.floor(state.points))} なでP`;
    renderRoom();
    for (const button of document.querySelectorAll(".upgrade")) {
      const affordable = state.points >= Number(button.dataset.cost);
      button.disabled = !affordable;
      button.classList.toggle("affordable", affordable);
    }
  }
  requestAnimationFrame(tick);
}

setInterval(save, 2000);
load();
recomputeRates();
render();
requestAnimationFrame(tick);
