"use strict";

const mapCanvas = document.querySelector("#map");
const mapContext = mapCanvas.getContext("2d");
const scenery = document.createElement("canvas");
scenery.width = mapCanvas.width;
scenery.height = mapCanvas.height;
const terrain = scenery.getContext("2d");

function rectangle(context, color, x, y, width, height) {
  context.fillStyle = color;
  context.fillRect(x, y, width, height);
}

function sprite(context, x, y, step = 0, back = false, facing = 1) {
  context.save();
  context.translate(Math.round(x), Math.round(y));
  context.scale(facing, 1);
  const draw = (color, dx, dy, width, height) =>
    rectangle(context, color, dx, dy, width, height);
  draw("#382e2b", -6, -7, 5, 6 + step);
  draw("#252629", 1, -7, 5, 6 - step);
  draw("#f4e3c9", -7, -2 + step, 6, 2);
  draw("#d8cbb7", 1, -2 - step, 6, 2);
  draw("#372b29", -10, -16, 20, 10);
  draw("#c98265", -9, -15, 5, 9);
  draw("#e3a281", 5, -15, 4, 9);
  draw("#f4bd97", -9, -14, 3, 5);
  draw("#f4bd97", 6, -14, 3, 5);
  draw("#395a4b", -5, -17, 10, 11);
  draw("#6e9375", -4, -15, 8, 2);
  draw("#282421", -7, -27, 14, 10);
  draw("#292421", -5, -29, 11, 3);
  draw("#594238", -5, -28, 8, 2);
  draw("#b9755e", -6, -23, 12, 6);
  draw(back ? "#352b27" : "#f2bc97", -5, -24, 10, 7);
  if (!back) {
    draw("#392b28", -4, -23, 3, 1);
    draw("#392b28", 2, -23, 3, 1);
    draw("#392b28", -3, -21, 1, 1);
    draw("#392b28", 3, -21, 1, 1);
    draw("#ac6150", -1, -19, 3, 1);
  }
  context.restore();
}

function paintNeighborhood(locations) {
  const draw = (color, x, y, width, height) =>
    rectangle(terrain, color, x, y, width, height);
  let seed = 294;
  const random = (limit) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed % limit;
  };
  draw("#87a757", 0, 0, 384, 288);
  for (let i = 0; i < 1450; i++) {
    const x = random(384);
    const y = Math.floor(random(8191) / 8191 * 288);
    draw(i % 3 === 0 ? "#9db764" : "#77984c", x, y, 1 + i % 4, 1);
  }
  draw("#567540", 0, 0, 384, 28);
  draw("#567540", 0, 267, 384, 21);
  draw("#678648", 10, 30, 364, 2);
  draw("#6d8b46", 10, 256, 364, 2);

  const path = (x, y, width, height) => {
    draw("#70864a", x - 2, y - 2, width + 4, height + 4);
    draw("#a8a17a", x, y, width, height);
    draw("#d1c59a", x + 2, y + 2, width - 4, height - 4);
  };
  path(178, 26, 29, 238);
  path(20, 129, 344, 28);
  for (const { door, x, y, width, height } of locations) {
    path(door.x - 8, y + height - 2, 16, y < 130 ? 134 - y - height : 22);
    if (y > 130) path(x + 2, 149, 12, y - 145);
  }
  for (let x = 25; x < 364; x += 14) draw("#b4a981", x, 143, 5, 1);
  for (let y = 33; y < 260; y += 14) draw("#b4a981", 192, y, 1, 5);

  function tree(x, y, variant) {
    draw("#354b33", x - 11, y + 3, 25, 7);
    draw("#704d35", x - 2, y - 2, 5, 11);
    draw("#294732", x - 10, y - 13, 20, 15);
    draw("#294732", x - 7, y - 17, 14, 22);
    draw(variant ? "#567b43" : "#456e3e", x - 8, y - 14, 15, 13);
    draw("#779651", x - 5, y - 14, 8, 4);
    draw("#3b5f38", x + 2, y - 5, 7, 6);
    draw("#9ab161", x - 6, y - 8, 2, 2);
  }

  for (const y of [20, 283]) {
    for (let x = 6; x < 390; x += 17) {
      if (x < 168 || x > 217) tree(x, y + random(9) - 4, x % 2);
    }
  }
  for (const [x, y] of [[26,58],[27,93],[151,60],[154,103],[229,50],[351,55],
    [359,105],[36,187],[146,179],[153,225],[228,178],[354,183],[357,239],[31,241]]) {
    tree(x, y, x % 2);
  }
  for (const [x, y] of [[46,111],[158,112],[226,106],[347,119],[42,206],[165,201],
    [221,241],[331,252],[56,36],[109,252],[237,112],[348,70]]) {
    draw("#577346", x - 2, y, 11, 4);
    draw("#efc477", x, y, 2, 2);
    draw("#f4dfb1", x + 6, y - 1, 2, 2);
  }

  function windowAt(x, y, width = 15) {
    draw("#3a3532", x, y, width, 15);
    draw("#91bdba", x + 2, y + 2, width - 4, 10);
    draw("#c8dcbd", x + 2, y + 2, width - 4, 3);
    draw("#5e8385", x + Math.floor(width / 2), y + 2, 1, 10);
    draw("#e2ca9b", x - 1, y + 13, width + 2, 2);
  }

  const colors = {
    home: ["#deba80", "#a05b43", "#bb6d50", "#dc8b67"],
    gym: ["#a9b39a", "#426763", "#658f87", "#87ac9c"],
    work: ["#ae9a83", "#625955", "#827673", "#a49889"],
    grocery: ["#ecc491", "#9d7046", "#bd9058", "#dbad70"],
  };
  for (const { id, x, y, width, height, door } of locations) {
    const [wall, trim, roof, highlight] = colors[id];
    draw("#526443", x + 5, y + 7, width + 3, height);
    draw("#373a2e", x, y + 18, width, height - 18);
    draw(wall, x + 2, y + 21, width - 4, height - 23);
    draw(trim, x + 2, y + height - 6, width - 4, 4);
    if (id === "home") {
      for (let row = 0; row < 7; row++) {
        const inset = (6 - row) * 5;
        draw(trim, x + inset - 2, y + row * 4, width - inset * 2 + 4, 5);
        draw(row % 2 ? roof : highlight, x + inset, y + row * 4, width - inset * 2, 3);
      }
      draw("#795044", x + width - 22, y + 5, 8, 13);
      draw("#ad7960", x + width - 23, y + 4, 10, 3);
    } else {
      draw(trim, x - 2, y, width + 4, 24);
      draw(roof, x + 1, y + 2, width - 2, 16);
      draw(highlight, x + 1, y + 2, width - 2, 3);
      for (let rib = x + 8; rib < x + width - 3; rib += 8)
        draw(highlight, rib, y + 7, 1, 10);
    }
    const front = y + height;
    if (id === "work") {
      draw("#48413e", x + 8, front - 25, 31, 23);
      for (let row = front - 22; row < front - 3; row += 4)
        draw("#b5a69a", x + 10, row, 27, 2);
      draw("#8f5c35", x + width - 20, front - 12, 12, 10);
      draw("#c08a50", x + width - 19, front - 11, 10, 3);
    } else {
      windowAt(x + 8, front - 26, id === "home" ? 13 : 20);
      windowAt(x + width - 25, front - 26, 15);
    }
    draw(trim, door.x - 7, front - 20, 14, 20);
    draw("#3e493e", door.x - 5, front - 18, 10, 17);
    draw("#dab379", door.x + 2, front - 9, 2, 2);
    draw("#ddd0aa", door.x - 8, front - 2, 16, 3);
    if (id === "grocery") {
      for (let stripe = 0; stripe < 13; stripe++)
        draw(stripe % 2 ? "#f0d7a1" : "#a75144", x + 4 + stripe * 6, front - 31, 6, 6);
    }
  }
}

function paintPlayer(player, moving, time) {
  mapContext.drawImage(scenery, 0, 0);
  rectangle(mapContext, "#445438", Math.round(player.x) - 8, Math.round(player.y) - 2, 16, 4);
  sprite(mapContext, player.x, player.y, moving ? Math.round(Math.sin(time / 65) * 2) : 0,
    player.back, player.facing);
}

const portrait = document.querySelector("#portrait").getContext("2d");
rectangle(portrait, "#3d5034", 5, 5, 34, 34);
rectangle(portrait, "#45583a", 9, 9, 26, 26);
sprite(portrait, 22, 38);
