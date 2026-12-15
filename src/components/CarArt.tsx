"use client";
import { useEffect, useRef } from "react";
import type { Car } from "@/game/cars";

const profiles = {
  Muscle: "M 42 121 L 49 95 Q 53 85 79 80 L 124 71 L 162 37 Q 175 30 204 33 L 241 37 L 272 66 L 318 74 Q 336 78 341 91 L 337 122 L 310 131 L 70 132 Z",
  JDM: "M 42 119 L 49 97 Q 58 84 105 77 L 134 70 L 170 41 Q 180 32 207 34 L 243 40 L 275 69 L 321 73 L 337 86 L 341 112 L 327 128 L 69 133 Z",
  Supercars: "M 36 119 L 48 101 Q 65 86 116 79 L 143 73 L 175 50 Q 197 36 238 47 L 270 68 L 324 73 L 341 87 L 345 109 L 332 127 L 73 131 Z",
  "Off-road": "M 43 121 L 45 89 L 56 75 L 123 64 L 148 34 Q 154 28 173 28 L 232 29 L 262 66 L 324 69 L 337 82 L 343 114 L 329 130 L 61 131 Z",
};
const glazing = {
  Muscle: "M 139 70 L 168 43 Q 179 38 199 39 L 202 67 Z M 211 39 L 237 43 L 258 65 L 215 67 Z",
  JDM: "M 147 70 L 174 47 Q 189 40 205 41 L 213 67 Z M 218 42 L 241 47 L 260 66 L 221 67 Z",
  Supercars: "M 156 73 L 181 55 Q 196 46 211 47 L 219 69 Z M 222 47 L 238 52 L 257 68 L 227 69 Z",
  "Off-road": "M 137 65 L 153 40 L 182 38 L 180 65 Z M 191 38 L 228 38 L 248 65 L 190 65 Z",
};

export function CarArt({ car, color }: { car: Car; color: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, 380, 172);
    const shape = (path: string, fill: string | CanvasGradient) => {
      ctx.fillStyle = fill;
      ctx.fill(new Path2D(path));
    };
    const circle = (x: number, y: number, r: number, fill: string | CanvasGradient) => {
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill();
    };
    const tall = car.category === "Off-road";
    ctx.save();
    ctx.scale(1, 0.17);
    circle(189, 847, 142, "#0006");
    ctx.restore();
    const body = ctx.createLinearGradient(0, 27, 0, 141);
    body.addColorStop(0, "#fff");
    body.addColorStop(0.19, color);
    body.addColorStop(0.52, color);
    body.addColorStop(0.72, "#272735");
    body.addColorStop(0.76, color);
    body.addColorStop(1, "#171622");
    if (car.id === 8 || car.id === 9) shape("M 282 53 L 340 48 L 342 56 L 325 59 L 330 79 L 317 78 L 313 61 L 285 61 Z", "#202433");
    shape(profiles[car.category], body);
    const glass = ctx.createLinearGradient(0, 38, 0, 74);
    glass.addColorStop(0, "#8c9aaa"); glass.addColorStop(0.25, "#283441"); glass.addColorStop(1, "#121722");
    shape(glazing[car.category], glass);
    shape("M 54 97 L 125 79 L 267 76 L 323 82 L 332 88 L 258 83 L 131 85 L 54 102 Z", "#fff5");
    shape("M 53 112 L 72 112 L 68 127 L 45 124 L 42 117 Z M 315 111 L 340 104 L 338 122 L 321 128 Z M 117 123 L 262 119 L 265 132 L 117 136 Z", "#171925");
    shape("M 46 99 L 70 93 L 73 97 L 66 105 L 45 108 Z", "#f8f3ce");
    shape("M 322 84 L 337 88 L 340 97 L 322 94 Z", "#ff5146");
    shape("M 210 83 L 230 82 L 228 86 L 212 87 Z", "#d5dce3");
    if (car.id % 3 === 1) shape("M 124 96 L 267 89 L 252 95 L 123 103 Z", "#fff9");
    const radius = tall ? 29 : 24;
    for (const x of [96, 287]) {
      circle(x, 123, radius + 3, "#15151b");
      circle(x, 126, radius, "#0b0c11");
      circle(x, 126, radius * .72, "#303544");
      circle(x, 126, radius * .58, "#9ca7b4");
      circle(x, 126, radius * .47, "#292d38");
      ctx.strokeStyle = "#b3bdc9"; ctx.lineWidth = 2.6;
      for (let spoke = 0; spoke < 6; spoke++) {
        const angle = spoke * Math.PI / 3 + car.id;
        ctx.beginPath(); ctx.moveTo(x, 126);
        ctx.lineTo(x + Math.cos(angle) * radius * .47, 126 + Math.sin(angle) * radius * .47);
        ctx.stroke();
      }
      circle(x, 126, 3.5, "#d9dce1");
    }
  }, [car, color]);
  return <canvas className="car-art" ref={ref} width={760} height={344} role="img" aria-label={`Ilustración de ${car.name}`} />;
}
