const originalHues = [30, 0, 0, 193, 219, 326, 47, 275, 76, 151, 39, 26];

// The graphite photo needs a body outline because its paint and backdrop have almost the same hue.
const graphitePanels = [
  [[17, 119], [92, 105], [180, 95], [262, 97], [227, 119], [181, 123], [101, 117]],
  [[214, 120], [254, 106], [316, 96], [357, 93], [374, 103], [376, 123], [366, 139], [355, 124], [345, 129], [333, 158], [276, 177], [277, 151], [255, 141], [231, 155], [221, 174], [207, 177]],
] as const;

function insidePanel(x: number, y: number, points: ReadonlyArray<readonly [number, number]>) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [ax, ay] = points[i];
    const [bx, by] = points[j];
    if ((ay > y) !== (by > y) && x < ax + (bx - ax) * (y - ay) / (by - ay)) inside = !inside;
  }
  return inside;
}

function hue(r: number, g: number, b: number, light: number, chroma: number) {
  const sector = light === r ? (g - b) / chroma : light === g ? 2 + (b - r) / chroma : 4 + (r - g) / chroma;
  return (sector * 60 + 360) % 360;
}

const clamp = (value: number) => Math.max(0, Math.min(1, value));

export function applyPaint({ data, width, height }: ImageData, carId: number, color: string) {
  const target = /^#[0-9a-f]{6}$/i.test(color) ? Number.parseInt(color.slice(1), 16) : NaN;
  if (!Number.isFinite(target)) return;

  const channels = [target >> 16, (target >> 8) & 255, target & 255];
  const strength = Math.max(...channels, 1);
  const original = originalHues[carId - 1];
  const graphite = carId === 3;

  // Taper out above the roof and below the chassis to keep the studio floor and backdrop intact.
  for (let y = 0; y < height; y++) {
    const row = y * 254 / height;
    const area = clamp((row - 19) / 29) * clamp(((carId >= 10 ? 237 : 209) - row) / 19);
    if (area === 0) continue;
    for (let x = 0; x < width; x++) {
      const index = (y * width + x) * 4;
      const [r, g, b] = [data[index], data[index + 1], data[index + 2]];
      const light = Math.max(r, g, b);
      const dark = Math.min(r, g, b);
      const chroma = light - dark;
      if (light < 24) continue;

      let blend;
      if (graphite) {
        if (!graphitePanels.some((panel) => insidePanel(x * 380 / width, row, panel))) continue;
        blend = clamp((light - 24) / 20) * 0.88;
      } else {
        if (chroma < 8) continue;
        const difference = Math.abs(hue(r, g, b, light, chroma) - original);
        const distance = Math.min(difference, 360 - difference);
        blend = clamp((38 - distance) / 17) * clamp((chroma - 8) / 24) * area;
      }
      if (blend === 0) continue;

      const reflection = graphite ? clamp((light - 105) / 150) : (dark / light) * 0.73;
      const shade = Math.min(255, light * (graphite ? 1.3 : 1) * (0.55 + 0.45 * strength / 255));
      for (let channel = 0; channel < channels.length; channel++) {
        const ink = channels[channel] / strength;
        const tinted = shade * (ink + (1 - ink) * reflection);
        data[index + channel] += (tinted - data[index + channel]) * blend;
      }
    }
  }
}
