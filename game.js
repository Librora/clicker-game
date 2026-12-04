const SAVE_KEY = "stardust-clicker-v1";

const UPGRADES = [
  {
    id: "spark",
    name: "ひとひらの力",
    desc: "クリック +1",
    baseCost: 15,
    click: 1,
  },
  {
    id: "mote",
    name: "光の塵",
    desc: "自動 +0.5 / 秒",
    baseCost: 40,
    auto: 0.5,
  },
  {
    id: "wand",
    name: "星の杖",
    desc: "クリック +8",
    baseCost: 250,
    click: 8,
  },
  {
    id: "lantern",
    name: "ランタン",
    desc: "自動 +4 / 秒",
    baseCost: 600,
    auto: 4,
  },
  {
    id: "forge",
    name: "星雲の炉",
    desc: "自動 +25 / 秒",
    baseCost: 4000,
    auto: 25,
  },
  {
    id: "core",
    name: "銀河の核",
    desc: "クリック +80",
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
const orb = document.getElementById("orb");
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
  pointsEl.textContent = formatNumber(state.points);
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

function gain(amount, x, y) {
  state.points += amount;
  spawnFloater(amount, x, y);
  render();
  save();
}

function spawnFloater(amount, x, y) {
  const node = document.createElement("span");
  node.className = "floater";
  node.textContent = `+${formatNumber(amount)}`;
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

orb.addEventListener("click", (event) => {
  orb.classList.remove("pop");
  void orb.offsetWidth;
  orb.classList.add("pop");
  gain(state.clickPower, event.clientX, event.clientY);
});

resetBtn.addEventListener("click", () => {
  if (!confirm("進行状況を消して最初から始めますか？")) return;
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
    pointsEl.textContent = formatNumber(state.points);
    for (const button of upgradesEl.querySelectorAll(".upgrade")) {
      const index = [...upgradesEl.children].indexOf(button);
      const cost = costOf(UPGRADES[index]);
      const affordable = state.points >= cost;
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
