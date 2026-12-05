"use strict";

const statDefinitions = {
  energy: ["Energy", "#e7bb67"],
  fitness: ["Fitness", "#b9d778"],
  nutrition: ["Nutrition", "#82c5a1"],
  happiness: ["Happiness", "#edab79"],
  satisfaction: ["Girlfriend satisfaction", "#db90a3"],
};

const locations = [
  {
    id: "home", name: "Home", x: 52, y: 49, width: 82, height: 54,
    actions: [
      { name: "Game", changes: { happiness: 20, energy: -10 } },
      { name: "Call girlfriend", changes: { happiness: 20, satisfaction: 20, energy: -10 } },
    ],
  },
  {
    id: "gym", name: "Gym", x: 244, y: 46, width: 92, height: 57,
    actions: [{ name: "Workout", changes: { fitness: 20, energy: -20 } }],
  },
  {
    id: "work", name: "Work", x: 48, y: 173, width: 93, height: 58,
    actions: [{ name: "Work", changes: { energy: -30, happiness: -10 } }],
  },
  {
    id: "grocery", name: "Grocery Store", x: 245, y: 172, width: 88, height: 59,
    actions: [
      { name: "Buy something healthy", changes: { fitness: 10, nutrition: 20 } },
      { name: "Buy something unhealthy", changes: { happiness: 10, fitness: -10 } },
    ],
  },
];

const labels = document.querySelector("#map-labels");
for (const location of locations) {
  location.door = { x: Math.floor(location.x + location.width / 2), y: location.y + location.height };
  const label = document.createElement("span");
  label.className = "map-label";
  label.textContent = location.name;
  label.style.left = `${location.door.x / mapCanvas.width * 100}%`;
  label.style.top = `${(location.y + 13) / mapCanvas.height * 100}%`;
  labels.append(label);
  location.label = label;
}
paintNeighborhood(locations);

const stats = {};
const statsPanel = document.querySelector("#stats");
for (const [id, [name, color]] of Object.entries(statDefinitions)) {
  const stat = document.createElement("div");
  stat.innerHTML = `
    <div class="stat-label"><span id="label-${id}">${name}</span><output id="${id}"></output></div>
    <progress aria-labelledby="label-${id}" max="100"></progress>
  `;
  statsPanel.append(stat);
  const meter = stat.querySelector("progress");
  meter.style.setProperty("--stat", color);
  stats[id] = { value: 50, output: stat.querySelector("output"), meter };
}

const actionsPanel = document.querySelector("#actions");
const title = document.querySelector("#activity-title");
const hint = document.querySelector("#activity-hint");
const feedback = document.querySelector("#feedback");
const spawn = { x: 93, y: 119, back: false, facing: 1 };
const player = { ...spawn };
let activeLocation;

function renderStats() {
  for (const stat of Object.values(stats)) {
    stat.output.value = stat.value;
    stat.meter.value = stat.value;
  }
}

function updateActivities() {
  const nearby = locations.find(({ door }) =>
    Math.hypot(player.x - door.x, player.y - door.y - 6) <= 23);
  if (nearby === activeLocation) return;

  activeLocation = nearby;
  title.textContent = nearby?.name ?? "Explore the map";
  hint.textContent = nearby ? "Choose an activity." : "Walk up to a building entrance to see what you can do.";
  actionsPanel.replaceChildren();
  feedback.textContent = "";
  for (const location of locations) location.label.classList.toggle("active", location === nearby);
  for (const action of nearby?.actions ?? []) {
    const button = document.createElement("button");
    button.className = "action";
    button.type = "button";
    button.textContent = action.name;
    const effects = document.createElement("span");
    effects.className = "effects";
    effects.textContent = Object.entries(action.changes).map(([id, amount]) =>
      `${amount > 0 ? "+" : "−"}${Math.abs(amount)} ${statDefinitions[id][0].toLowerCase()}`).join(" · ");
    button.append(effects);
    button.addEventListener("click", () => {
      if (nearby !== activeLocation) return;
      for (const [id, amount] of Object.entries(action.changes)) {
        stats[id].value = Math.max(0, Math.min(100, stats[id].value + amount));
      }
      renderStats();
      feedback.textContent = `${action.name} completed.`;
    });
    actionsPanel.append(button);
  }
}

const directions = {
  w: "ArrowUp", a: "ArrowLeft", s: "ArrowDown", d: "ArrowRight",
  ArrowUp: "ArrowUp", ArrowLeft: "ArrowLeft", ArrowDown: "ArrowDown", ArrowRight: "ArrowRight",
};
const heldKeys = new Set();
const heldPointers = new Map();

function validPosition(x, y) {
  return x >= 9 && x <= mapCanvas.width - 9 && y >= 27 && y <= 264 &&
    !locations.some((building) => x > building.x - 6 && x < building.x + building.width + 6 &&
      y > building.y && y < building.y + building.height + 2);
}

function move(dx, dy) {
  if (dx) player.facing = Math.sign(dx);
  if (dy) player.back = dy < 0;
  if (validPosition(player.x + dx, player.y)) player.x += dx;
  if (validPosition(player.x, player.y + dy)) player.y += dy;
  updateActivities();
}

window.addEventListener("keydown", (event) => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  if (!Object.hasOwn(directions, key) || event.altKey || event.ctrlKey || event.metaKey) return;
  event.preventDefault();
  heldKeys.add(key);
});
window.addEventListener("keyup", (event) => {
  heldKeys.delete(event.key.length === 1 ? event.key.toLowerCase() : event.key);
});
window.addEventListener("blur", () => {
  heldKeys.clear();
  heldPointers.clear();
});
for (const button of document.querySelectorAll("[data-key]")) {
  const direction = button.dataset.key;
  const [dx, dy] = movementVector(new Set([direction]));
  button.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    button.setPointerCapture(event.pointerId);
    heldPointers.set(event.pointerId, direction);
    move(dx * 4, dy * 4);
  });
  button.addEventListener("lostpointercapture", (event) => heldPointers.delete(event.pointerId));
  button.addEventListener("click", (event) => {
    if (event.detail === 0) move(dx * 6, dy * 6);
  });
}

function movementVector(pressed) {
  return [
    Number(pressed.has("ArrowRight")) - Number(pressed.has("ArrowLeft")),
    Number(pressed.has("ArrowDown")) - Number(pressed.has("ArrowUp")),
  ];
}

document.querySelector("#restart").addEventListener("click", () => {
  heldKeys.clear();
  heldPointers.clear();
  Object.assign(player, spawn);
  for (const stat of Object.values(stats)) stat.value = 50;
  feedback.textContent = "";
  renderStats();
  updateActivities();
});

let lastFrame;
function frame(time) {
  const elapsed = Math.min(time - (lastFrame ?? time), 40);
  lastFrame = time;
  const pressed = new Set([...Array.from(heldKeys, (key) => directions[key]), ...heldPointers.values()]);
  const [dx, dy] = movementVector(pressed);
  const distance = Math.hypot(dx, dy);
  const { x, y } = player;
  if (distance) move(dx * elapsed * 0.095 / distance, dy * elapsed * 0.095 / distance);
  paintPlayer(player, x !== player.x || y !== player.y, time);
  requestAnimationFrame(frame);
}

renderStats();
updateActivities();
requestAnimationFrame(frame);
