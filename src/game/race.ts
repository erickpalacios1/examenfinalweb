import type { Car } from "./cars";
import type { RaceResult } from "./progress";

export const width = 960;
export const height = 540;
export const laps = 3;
export const startingPlace = 3;
const radius = 157;
const halfTrack = 52;
const straight = 500;
const arc = Math.PI * radius;
export const trackLength = 2 * (straight + arc);
const startOffset = 150;

type Point = { x: number; y: number };
type Pose = Point & { angle: number };
export type Driver = Pose & { distance: number; speed: number; color: string };
export type Input = "up" | "down" | "left" | "right";
export type Race = {
  player: Driver; rivals: Driver[]; time: number; place: number; lap: number;
  lapStart: number; bestLap: number; result: RaceResult | null; hit: number;
};

const wrap = (distance: number) => ((distance % trackLength) + trackLength) % trackLength;

export function atDistance(distance: number, lane = 0): Pose {
  let s = wrap(distance + startOffset);
  if (s < straight) return { x: 230 + s, y: 270 + radius + lane, angle: 0 };
  s -= straight;
  if (s < arc) {
    const a = Math.PI / 2 - s / radius;
    return { x: 730 + (radius + lane) * Math.cos(a), y: 270 + (radius + lane) * Math.sin(a), angle: a - Math.PI / 2 };
  }
  s -= arc;
  if (s < straight) return { x: 730 - s, y: 270 - radius - lane, angle: -Math.PI };
  const a = -Math.PI / 2 - (s - straight) / radius;
  return { x: 230 + (radius + lane) * Math.cos(a), y: 270 + (radius + lane) * Math.sin(a), angle: a - Math.PI / 2 };
}

function project({ x, y }: Point) {
  const px = Math.max(230, Math.min(730, x));
  const angle = Math.atan2(y - 270, x - px);
  const error = Math.abs(Math.hypot(x - px, y - 270) - radius);
  if (x > 730) return { error, distance: straight + (Math.PI / 2 - angle) * radius - startOffset };
  if (x < 230) {
    const a = angle > 0 ? angle - 2 * Math.PI : angle;
    return { error, distance: 2 * straight + arc + (-Math.PI / 2 - a) * radius - startOffset };
  }
  return { error, distance: (y >= 270 ? x - 230 : straight + arc + 730 - x) - startOffset };
}

export const obstacles = [
  { ...atDistance(225, 7), radius: 13 },
  { ...atDistance(540, -7), radius: 12 },
  { ...atDistance(1035, 7), radius: 13 },
  { ...atDistance(1435, -7), radius: 13 },
  { ...atDistance(1730, 7), radius: 12 },
];

export function newRace(color: string): Race {
  const driver = (distance: number, lane: number, color: string): Driver => ({ ...atDistance(distance, lane), distance, color, speed: 0 });
  return {
    player: driver(-72, 0, color), rivals: [driver(-15, -33, "#5ad8f3"), driver(-42, 33, "#bf8aff")],
    time: -3, place: startingPlace, lap: 1, lapStart: 0, bestLap: Infinity, result: null, hit: 0,
  };
}

export function stepRace(race: Race, car: Car, input: ReadonlySet<Input>, dt: number) {
  if (race.result) return;
  race.time += dt;
  if (race.time <= 0) return;
  dt = Math.min(dt, race.time);
  race.hit = Math.max(0, race.hit - dt);

  const p = race.player;
  const maximum = 123 + car.speed * 1.55;
  const acceleration = 116 + car.acceleration * 1.8;
  if (input.has("up")) p.speed = Math.min(maximum, p.speed + acceleration * dt);
  else if (input.has("down")) p.speed = Math.max(-75, p.speed - 405 * dt);
  else p.speed *= Math.pow(0.27, dt);
  if (Math.abs(p.speed) < 0.7) p.speed = 0;
  const steer = Number(input.has("right")) - Number(input.has("left"));
  const speedRatio = Math.abs(p.speed) / maximum;
  const turnRate = 2.85 - speedRatio * 0.62;
  p.angle += steer * turnRate * Math.sign(p.speed) * Math.min(1, Math.abs(p.speed) / 57) * dt;

  const proposal = { x: p.x + Math.cos(p.angle) * p.speed * dt, y: p.y + Math.sin(p.angle) * p.speed * dt };
  const nearest = project(proposal);
  const oldProjection = project(p);
  const collision = obstacles.some((obstacle) => {
    const nextGap = Math.hypot(proposal.x - obstacle.x, proposal.y - obstacle.y);
    return nextGap < obstacle.radius + 10 && nextGap <= Math.hypot(p.x - obstacle.x, p.y - obstacle.y);
  });
  if ((nearest.error > halfTrack - 8 && nearest.error >= oldProjection.error) || collision) {
    p.speed *= -(0.62 - 0.0045 * car.durability);
    race.hit = 0.24;
  } else {
    p.x = proposal.x;
    p.y = proposal.y;
    const delta = wrap(nearest.distance - oldProjection.distance + trackLength / 2) - trackLength / 2;
    p.distance += delta;
  }

  for (const [index, rival] of race.rivals.entries()) {
    if (rival.distance >= trackLength * laps) continue;
    const corner = Math.abs(Math.sin(rival.angle)) > 0.2;
    const pace = (index === 0 ? 212 : 200) - (corner ? 9 : 0) + Math.sin(rival.distance / 240 + index) * 6;
    rival.speed = Math.min(pace, rival.speed + 218 * dt);
    rival.distance += rival.speed * dt;
    Object.assign(rival, atDistance(rival.distance, (index === 0 ? -33 : 33) + Math.sin(rival.distance / 155) * 2));
    if (race.hit === 0 && rival.distance < trackLength * laps && Math.hypot(rival.x - p.x, rival.y - p.y) < 22) {
      p.speed *= 0.25 + car.durability * 0.005;
      race.hit = 0.32;
    }
  }

  const completed = Math.floor(p.distance / trackLength + 1e-9);
  if (completed >= race.lap) {
    const lapTime = race.time - race.lapStart;
    race.bestLap = Math.min(race.bestLap, lapTime);
    race.lapStart = race.time;
    race.lap++;
  }
  race.place = 1 + race.rivals.filter((rival) => rival.distance > p.distance || rival.distance >= trackLength * laps).length;
  if (completed >= laps) {
    race.result = { place: race.place, time: race.time, bestLap: race.bestLap };
  }
}

function rounded(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function book(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, angle: number, color: string, label: string) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(angle);
  rounded(ctx, 6, 8, w, h, 5, "#20140fa0");
  rounded(ctx, 3, 4, w - 3, h, 4, "#e5cba4");
  rounded(ctx, 0, 0, w, h, 5, color);
  rounded(ctx, 7, 0, 4, h, 2, "#15151b62");
  ctx.fillStyle = "#ffffffba"; ctx.font = "bold 14px monospace"; ctx.fillText(label, 20, 29);
  ctx.restore();
}

export function drawDesk(ctx: CanvasRenderingContext2D) {
  const wood = ctx.createLinearGradient(0, 0, width, height);
  wood.addColorStop(0, "#895b3d"); wood.addColorStop(0.55, "#65442f"); wood.addColorStop(1, "#483225");
  ctx.fillStyle = wood; ctx.fillRect(0, 0, width, height);
  for (let i = 0; i < 65; i++) {
    const y = i * 8.5;
    ctx.strokeStyle = i % 3 === 0 ? "#291a1552" : "#eeb78024";
    ctx.beginPath(); ctx.moveTo(0, y);
    ctx.bezierCurveTo(290, y + Math.sin(i * 2) * 19, 640, y - 13, width, y + 4);
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.moveTo(230, 270 + radius); ctx.lineTo(730, 270 + radius);
  ctx.arc(730, 270, radius, Math.PI / 2, -Math.PI / 2, true);
  ctx.lineTo(230, 270 - radius); ctx.arc(230, 270, radius, -Math.PI / 2, -3 * Math.PI / 2, true);
  ctx.closePath();
  ctx.strokeStyle = "#2d1d18"; ctx.lineWidth = halfTrack * 2 + 17; ctx.stroke();
  ctx.strokeStyle = "#ed703b"; ctx.lineWidth = halfTrack * 2 + 7; ctx.stroke();
  ctx.strokeStyle = "#312b32"; ctx.lineWidth = halfTrack * 2; ctx.stroke();
  ctx.strokeStyle = "#3b343a"; ctx.lineWidth = 82; ctx.stroke();
  ctx.strokeStyle = "#b4a8a275"; ctx.lineWidth = 2; ctx.setLineDash([14, 15]); ctx.stroke(); ctx.setLineDash([]);

  book(ctx, 297, 200, 159, 122, -0.13, "#59626d", "NOTEBOOK");
  book(ctx, 353, 210, 123, 112, 0.18, "#944f42", "VOL. 01");
  book(ctx, 574, 280, 110, 63, -0.17, "#ba854f", "PIEZAS");
  book(ctx, 31, 414, 72, 133, -0.18, "#596f5c", "NOTAS");

  ctx.save();
  ctx.translate(530, 223); ctx.rotate(0.17);
  rounded(ctx, 0, 0, 182, 26, 4, "#d6b36b");
  ctx.fillStyle = "#4c3a27";
  for (let i = 0; i < 22; i++) ctx.fillRect(8 + i * 8, 0, 1, i % 5 === 0 ? 12 : 6);
  ctx.restore();

  ctx.save();
  ctx.translate(252, 330); ctx.rotate(-0.17);
  rounded(ctx, 0, 0, 119, 11, 3, "#e6a546");
  rounded(ctx, 0, 0, 15, 11, 3, "#e0716e");
  ctx.fillStyle = "#efcd92"; ctx.beginPath(); ctx.moveTo(119, 0); ctx.lineTo(137, 5.5); ctx.lineTo(119, 11); ctx.fill();
  ctx.restore();

  for (const [x, y, r, rim] of [[754, 286, 39, "#ebe1c8"], [900, 461, 31, "#b9aaa3"]] as const) {
    ctx.beginPath(); ctx.arc(x + 5, y + 7, r + 2, 0, 7); ctx.fillStyle = "#21181390"; ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = rim; ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, r - 6, 0, 7); ctx.fillStyle = "#4b2821"; ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, r - 11, .4, 2.6); ctx.strokeStyle = "#946a48"; ctx.stroke();
  }
  for (const { x, y, angle, radius: r } of obstacles) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle + 0.35);
    rounded(ctx, -r + 3, -r + 4, r * 2, r * 2, 4, "#151018af");
    rounded(ctx, -r, -r, r * 2, r * 2, 4, "#f39585");
    rounded(ctx, -r, -5, r * 2, 10, 2, "#ffe1b7");
    ctx.restore();
  }

  const start = atDistance(0);
  const square = 8;
  for (let row = 0; row < 12; row++) for (let col = 0; col < 2; col++) {
    ctx.fillStyle = (row + col) % 2 ? "#eee5d7" : "#1c1920";
    ctx.fillRect(start.x - square + col * square, start.y - 48 + row * square, square, square);
  }
  ctx.fillStyle = "#ede0c595"; ctx.font = "bold 12px monospace";
  ctx.fillText("META →", start.x + 17, start.y + 46);
}

export function drawDriver(ctx: CanvasRenderingContext2D, driver: Driver, player: boolean) {
  ctx.save();
  ctx.translate(driver.x, driver.y); ctx.rotate(driver.angle);
  rounded(ctx, -15, -8, 33, 20, 5, "#0f0b11a0");
  for (const x of [-11, 8]) for (const y of [-10, 6]) rounded(ctx, x, y, 7, 4, 1, "#121219");
  rounded(ctx, -16, -8, 32, 16, 5, driver.color);
  rounded(ctx, -8, -6, 13, 12, 3, "#232735");
  rounded(ctx, -5, -4, 7, 8, 2, driver.color);
  rounded(ctx, 12, -6, 3, 4, 1, "#fff4ce"); rounded(ctx, 12, 2, 3, 4, 1, "#fff4ce");
  rounded(ctx, -15, -6, 2, 4, 1, "#fa3c37"); rounded(ctx, -15, 2, 2, 4, 1, "#fa3c37");
  ctx.restore();
  if (player) {
    ctx.fillStyle = "#fff7dc"; ctx.beginPath(); ctx.moveTo(driver.x - 5, driver.y - 19);
    ctx.lineTo(driver.x + 5, driver.y - 19); ctx.lineTo(driver.x, driver.y - 13); ctx.fill();
  }
}
