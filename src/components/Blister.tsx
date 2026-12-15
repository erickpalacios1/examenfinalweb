import Image from "next/image";
import type { CSSProperties, PointerEvent } from "react";
import { categoryColors, rarityColors, serial, type Car } from "@/game/cars";
import { Icon } from "./Icon";
import { GaragePaint } from "./GaragePaint";

export function Blister({ car, locked = false, inspect = false, paintColor }: { car: Car; locked?: boolean; inspect?: boolean; paintColor?: string }) {
  function tilt(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const { currentTarget, clientX, clientY } = event;
    const { left, top, width, height } = currentTarget.getBoundingClientRect();
    const x = (clientX - left) / width - 0.5;
    const y = (clientY - top) / height - 0.5;
    currentTarget.style.setProperty("--tilt-x", `${-y * 12}deg`);
    currentTarget.style.setProperty("--tilt-y", `${x * 14}deg`);
  }

  function resetTilt(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.style.removeProperty("--tilt-x");
    event.currentTarget.style.removeProperty("--tilt-y");
  }

  return (
    <div
      className={`blister ${locked ? "blister-locked" : ""} ${inspect ? "blister-inspect" : ""}`}
      onPointerMove={inspect ? tilt : undefined}
      onPointerLeave={inspect ? resetTilt : undefined}
      style={{ "--accent": categoryColors[car.category] } as CSSProperties}
    >
      <div className="pack-top"><span><Icon name="bolt" size={11} /> TOY MAYHEM</span><span>TM / {serial(car.id)}</span></div>
      <div className="pack-photo">
        <Image
          src={`/cars/${serial(car.id)}.webp`}
          alt={`Vista fotorrealista de ${car.name}`}
          fill
          sizes={inspect ? "(max-width: 640px) 90vw, 560px" : "(max-width: 700px) 50vw, (max-width: 950px) 33vw, 300px"}
          loading={inspect ? "eager" : "lazy"}
          unoptimized
        />
        {paintColor && <GaragePaint key={car.id + paintColor} car={car} color={paintColor} />}
      </div>
      <div className="pack-bottom"><span>{car.name}</span><span style={{ color: rarityColors[car.rarity] }}>● {car.rarity}</span></div>
    </div>
  );
}

export function CarStats({ car, compact = false }: { car: Car; compact?: boolean }) {
  return <div className={compact ? "car-stats compact" : "car-stats"}>
    {([["Velocidad", "VEL", car.speed], ["Aceleración", "ACE", car.acceleration], ["Resistencia", "RES", car.durability]] as const).map(([label, short, value]) =>
      <div className="stat-line" key={label} aria-label={`${label}: ${value} de 100`}>
        <span>{compact ? short : label}</span>
        <div className="stat-track"><i style={{ width: `${value}%` }} /></div>
        <strong>{value}</strong>
      </div>
    )}
  </div>;
}
