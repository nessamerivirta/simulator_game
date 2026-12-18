function ramp(value: number) {
  const x = Math.min(1, Math.max(0, value));
  return x * x * (3 - 2 * x);
}

// The same surface is used for the rendered ground and the player's eye height.
export function hollowHeight(x: number, y: number) {
  const region = ramp((x - 57) / 110) * (1 - ramp((x - 951) / 108));
  const north = 26 * (1 - ramp((y - 227) / 130));
  const south = 13 * ramp((y - 423) / 94);
  const stairLane = x >= 442 && x <= 488 && y >= 225 && y <= 340;
  const terrace = north + south;
  const stairs = Math.round(north / 3.25) * 3.25;
  const blend = stairLane ? ramp(Math.min(x - 442, 488 - x) / 7) : 0;
  const bridge = 11 * ramp((x - 659) / 55) * (1 - ramp((x - 770) / 65)) *
    (1 - ramp((Math.abs(y - 388) - 25) / 16));
  return (terrace + (stairs - north) * blend) * region + bridge;
}
