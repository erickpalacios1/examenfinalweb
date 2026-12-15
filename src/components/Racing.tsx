"use client";
import { useEffect, useRef, useState } from "react";
import type { Car } from "@/game/cars";
import { formatTime, rewardFor, type RaceResult } from "@/game/progress";
import { drawDesk, drawDriver, height, laps, newRace, startingPlace, stepRace, width, type Input } from "@/game/race";
import { Icon } from "./Icon";

const keys: Record<string, Input> = {
  w: "up", ArrowUp: "up", s: "down", ArrowDown: "down",
  a: "left", ArrowLeft: "left", d: "right", ArrowRight: "right",
};

export function Racing({ car, color, onFinish, onGarage }: { car: Car; color: string; onFinish: (result: RaceResult) => void; onGarage: () => void }) {
  const [attempt, setAttempt] = useState(0);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<RaceResult | null>(null);
  const [hud, setHud] = useState({ time: 0, lap: 1, place: startingPlace, countdown: 0 });
  const canvas = useRef<HTMLCanvasElement>(null);
  const touch = useRef(new Set<Input>());
  const finishRef = useRef(onFinish);

  useEffect(() => { finishRef.current = onFinish; }, [onFinish]);

  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    const backdrop = document.createElement("canvas");
    backdrop.width = width; backdrop.height = height;
    const desk = backdrop.getContext("2d");
    if (!desk) return;
    drawDesk(desk);
    const race = newRace(color);
    const render = () => {
      ctx.drawImage(backdrop, 0, 0);
      race.rivals.forEach((rival) => drawDriver(ctx, rival, false));
      drawDriver(ctx, race.player, true);
      if (race.hit > 0) {
        ctx.strokeStyle = "#ff755aa0"; ctx.lineWidth = 8; ctx.strokeRect(0, 0, width, height);
      }
    };
    render();
    if (!running) return;
    const pressed = new Map<string, Input>();
    const onDown = (event: KeyboardEvent) => {
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      if (race.result || !Object.hasOwn(keys, key) || event.ctrlKey || event.metaKey || event.altKey) return;
      event.preventDefault();
      pressed.set(event.code, keys[key]);
    };
    const onUp = (event: KeyboardEvent) => { pressed.delete(event.code); };
    const clear = () => { pressed.clear(); touch.current.clear(); };
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    window.addEventListener("blur", clear);
    document.addEventListener("visibilitychange", clear);

    let frame = 0;
    let last: number | undefined;
    let lastHUD = -Infinity;
    const tick = (now: number) => {
      const dt = last === undefined ? 0 : Math.min((now - last) / 1000, 0.035);
      last = now;
      stepRace(race, car, new Set([...pressed.values(), ...touch.current]), dt);
      render();
      if (now - lastHUD >= 45 || race.result) {
        lastHUD = now;
        setHud({ time: Math.max(0, race.time), lap: Math.min(laps, race.lap), place: race.place, countdown: Math.max(0, Math.ceil(-race.time)) });
      }
      if (race.result) {
        setResult(race.result);
        finishRef.current(race.result);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
      window.removeEventListener("blur", clear);
      document.removeEventListener("visibilitychange", clear);
      clear();
    };
  }, [attempt, car, color, running]);

  function start() {
    setHud({ time: 0, lap: 1, place: startingPlace, countdown: 3 });
    setResult(null);
    setAttempt((current) => current + 1);
    setRunning(true);
  }

  return <div className="panel race-panel">
    <div className="race-hud">
      <span><Icon name="flag" /> VUELTA <strong>{hud.lap}/{laps}</strong></span>
      <span><Icon name="trophy" /> POSICIÓN <strong>{hud.place}/3</strong></span>
      <span><Icon name="clock" /> TIEMPO <strong>{formatTime(hud.time)}</strong></span>
    </div>
    <div className="race-stage">
      <canvas ref={canvas} width={width} height={height} role="img" aria-label="Circuito de carreras visto desde arriba" />
      {!running && <div className="race-overlay"><div>
        <div className="eyebrow"><span /> AUTO ACTIVO</div>
        <h2>{car.name}</h2>
        <p>Sal hacia la derecha. Frena en las curvas y esquiva los borradores.</p>
        <div className="hero-actions">
          <button className="button primary" onClick={start}><Icon name="flag" size={17} /> Iniciar carrera</button>
          <button className="button secondary" onClick={onGarage}>Cambiar auto</button>
        </div>
      </div></div>}
      {running && hud.countdown > 0 && <div className="countdown" aria-live="polite">{hud.countdown}</div>}
      {result && <div className="race-overlay"><div role="status">
        <div className="eyebrow"><span /> CARRERA COMPLETADA</div>
        <h2>{result.place}º lugar</h2>
        <p>{formatTime(result.time)} total · {formatTime(result.bestLap)} mejor vuelta</p>
        <p className="reward"><Icon name="coin" /> +{rewardFor(result.place)} monedas</p>
        <button className="button primary" onClick={start}><Icon name="flag" size={17} /> Volver a correr</button>
      </div></div>}
    </div>
    <div className="controls"><span><kbd>W</kbd> <kbd>↑</kbd> Acelerar</span><span><kbd>S</kbd> <kbd>↓</kbd> Frenar / reversa</span><span><kbd>A</kbd> <kbd>D</kbd> <kbd>←</kbd> <kbd>→</kbd> Girar</span></div>
    {running && !result && <div className="touch-controls">
      {([["left", "←", "Girar a la izquierda"], ["right", "→", "Girar a la derecha"], ["down", "↓", "Frenar"], ["up", "↑", "Acelerar"]] as const).map(([input, glyph, label]) => <button key={input} aria-label={label}
        onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); touch.current.add(input); }}
        onLostPointerCapture={() => touch.current.delete(input)}
        onPointerUp={() => touch.current.delete(input)}
        onPointerCancel={() => touch.current.delete(input)}>{glyph}</button>)}
    </div>}
  </div>;
}
