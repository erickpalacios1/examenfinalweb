import { cars, type Car } from "./cars";

export type RaceResult = { place: number; time: number; bestLap: number };
export type Progress = {
  coins: number; owned: number[]; selected: number; colors: Record<number, string>;
  races: number; wins: number; bestTime: number | null; bestLap: number | null;
};

export const storageKey = "toy-mayhem-progress-v1";
export const initialProgress: Progress = {
  coins: 240, owned: [1], selected: 1, colors: {}, races: 0, wins: 0, bestTime: null, bestLap: null,
};

export function readProgress(): Progress {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return initialProgress;
    const saved = JSON.parse(raw) as Partial<Progress>;
    const owned = cars.filter((car) => saved.owned?.includes(car.id) || car.id === 1).map((car) => car.id);
    return { ...initialProgress, ...saved, owned, selected: owned.includes(saved.selected ?? 1) ? saved.selected ?? 1 : 1 };
  } catch {
    return initialProgress;
  }
}

export function purchase(progress: Progress, car: Car): Progress {
  if (progress.owned.includes(car.id) || progress.coins < car.price) return progress;
  return { ...progress, coins: progress.coins - car.price, owned: [...progress.owned, car.id] };
}

export const rewardFor = (place: number) => [180, 130, 90][place - 1] ?? 0;

export function recordRace(progress: Progress, result: RaceResult): Progress {
  return {
    ...progress,
    coins: progress.coins + rewardFor(result.place),
    races: progress.races + 1,
    wins: progress.wins + Number(result.place === 1),
    bestTime: Math.min(progress.bestTime ?? Infinity, result.time),
    bestLap: Math.min(progress.bestLap ?? Infinity, result.bestLap),
  };
}

export function formatTime(seconds: number | null) {
  if (seconds === null) return "—";
  const ms = Math.floor(seconds * 1000);
  const minutes = Math.floor(ms / 60000);
  return `${minutes}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}.${String(ms % 1000).padStart(3, "0")}`;
}
