"use client";

import { useEffect, useRef } from "react";
import { serial, type Car } from "@/game/cars";
import { applyPaint } from "@/game/paint";

export function GaragePaint({ car, color }: { car: Car; color: string }) {
  const overlay = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = overlay.current;
    const ctx = canvas?.getContext("2d", { willReadFrequently: true });
    if (!canvas || !ctx) return;

    const photo = new window.Image();
    photo.onload = () => {
      canvas.width = photo.naturalWidth;
      canvas.height = photo.naturalHeight;
      ctx.drawImage(photo, 0, 0);
      const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
      applyPaint(frame, car.id, color);
      ctx.putImageData(frame, 0, 0);
    };
    photo.src = `/cars/${serial(car.id)}.webp`;

    return () => { photo.onload = null; };
  }, [car.id, color]);

  return <canvas ref={overlay} aria-hidden="true" />;
}
