const SAVE_KEY = "neko-clicker-v1";

const UPGRADES = [
  {
    id: "teaser",
    name: "猫じゃらし",
    desc: "なでる +1匹",
    baseCost: 15,
    click: 1,
  },
  {
    id: "niboshi",
    name: "にぼし",
    desc: "においにつられて +0.5匹 / 秒",
    baseCost: 40,
    auto: 0.5,
  },
  {
    id: "box",
    name: "段ボール箱",
    desc: "なでる +8匹",
    baseCost: 250,
    click: 8,
  },
  {
    id: "kotatsu",
    name: "こたつ",
    desc: "ぬくぬく +4匹 / 秒",
    baseCost: 600,
    auto: 4,
  },
  {
    id: "cafe",
    name: "猫カフェ",
    desc: "にぎわって +25匹 / 秒",
    baseCost: 4000,
    auto: 25,
  },
  {
    id: "maneki",
    name: "招き猫",
    desc: "なでる +80匹",
    baseCost: 12000,
    click: 80,
  },
];

const state = {
  points: 0,
  clickPower: 1,
  autoPerSec: 0,
  owned: Object.fromEntries(UPGRADES.map((item) => [item.id, 0])),
};

const pointsEl = document.getElementById("points");
const clickPowerEl = document.getElementById("click-power");
const perSecondEl = document.getElementById("per-second");
const upgradesEl = document.getElementById("upgrades");
const cat = document.getElementById("cat");
const room = document.getElementById("room");
const floaters = document.getElementById("floaters");
const resetBtn = document.getElementById("reset");

function costOf(upgrade) {
  return Math.floor(upgrade.baseCost * Math.pow(1.15, state.owned[upgrade.id]));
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
  for (const upgrade of UPGRADES) {
    const count = state.owned[upgrade.id];
    click += (upgrade.click || 0) * count;
    auto += (upgrade.auto || 0) * count;
  }
  state.clickPower = click;
  state.autoPerSec = auto;
}

function render() {
  pointsEl.textContent = `${formatNumber(Math.floor(state.points))} 匹`;
  renderRoom();
  clickPowerEl.textContent = `+${formatNumber(state.clickPower)}`;
  perSecondEl.textContent = `${formatNumber(state.autoPerSec)} / 秒`;

  upgradesEl.innerHTML = "";
  for (const upgrade of UPGRADES) {
    const cost = costOf(upgrade);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "upgrade";
    button.disabled = state.points < cost;
    if (!button.disabled) button.classList.add("affordable");
    button.innerHTML = `
      <span class="upgrade-name">${upgrade.name}</span>
      <span class="upgrade-desc">${upgrade.desc}</span>
      <span class="upgrade-owned">所持 ${state.owned[upgrade.id]}</span>
      <span class="upgrade-cost">${formatNumber(cost)}</span>
    `;
    button.addEventListener("click", () => buy(upgrade));
    upgradesEl.appendChild(button);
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
  node.textContent = `+${formatNumber(amount)}匹`;
  const bounds = floaters.getBoundingClientRect();
  node.style.left = `${x - bounds.left}px`;
  node.style.top = `${y - bounds.top}px`;
  floaters.appendChild(node);
  node.addEventListener("animationend", () => node.remove());
}

function buy(upgrade) {
  const cost = costOf(upgrade);
  if (state.points < cost) return;
  state.points -= cost;
  state.owned[upgrade.id] += 1;
  recomputeRates();
  render();
  save();
}

function save() {
  localStorage.setItem(
    SAVE_KEY,
    JSON.stringify({
      points: state.points,
      owned: state.owned,
    })
  );
}

function load() {
  const raw = localStorage.getItem(SAVE_KEY);
  if (!raw) return;
  try {
    const data = JSON.parse(raw);
    if (typeof data.points === "number" && data.points >= 0) state.points = data.points;
    if (data.owned && typeof data.owned === "object") {
      for (const upgrade of UPGRADES) {
        const count = data.owned[upgrade.id];
        if (Number.isInteger(count) && count >= 0) state.owned[upgrade.id] = count;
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

resetBtn.addEventListener("click", () => {
  if (!confirm("猫たちとお別れして、最初から始めますか？")) return;
  state.points = 0;
  for (const upgrade of UPGRADES) state.owned[upgrade.id] = 0;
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
    pointsEl.textContent = `${formatNumber(Math.floor(state.points))} 匹`;
    renderRoom();
    [...upgradesEl.children].forEach((button, index) => {
      const cost = costOf(UPGRADES[index]);
      const affordable = state.points >= cost;
      button.disabled = !affordable;
      button.classList.toggle("affordable", affordable);
    });
  }
  requestAnimationFrame(tick);
}

setInterval(save, 2000);
load();
recomputeRates();
render();
requestAnimationFrame(tick);
