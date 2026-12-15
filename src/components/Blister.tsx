import type { CSSProperties } from "react";
import { categoryColors, rarityColors, serial, type Car } from "@/game/cars";
import { CarArt } from "./CarArt";
import { Icon } from "./Icon";

export function Blister({ car, color, locked = false }: { car: Car; color: string; locked?: boolean }) {
  return (
    <div className={`blister ${locked ? "blister-locked" : ""}`} style={{ "--accent": categoryColors[car.category] } as CSSProperties}>
      <div className="pack-top"><span><Icon name="bolt" size={11} /> TOY MAYHEM</span><span>TM / {serial(car.id)}</span></div>
      <div className="pack-print">{car.category}</div>
      <div className="plastic"><CarArt car={car} color={color} /></div>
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
