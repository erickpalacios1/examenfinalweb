type IconName = "bolt" | "collection" | "garage" | "flag" | "profile" | "coin" | "lock" | "arrow" | "close" | "check" | "grid" | "trophy" | "clock";
const shapes: Record<IconName, React.ReactNode> = {
  bolt: <path d="m13 2-9 12h7l-1 8 10-12h-7l1-8Z" />,
  collection: <><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M9 9v12"/></>,
  garage: <><path d="m3 10 9-6 9 6v10H3zM7 20v-8h10v8M7 16h10"/></>,
  flag: <><path d="M4 22V3m0 1c6-4 10 4 16 0v11c-6 4-10-4-16 0"/><path d="M9 3v11m6-9v11M4 9c6-4 10 4 16 0"/></>,
  profile: <><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2"/></>,
  coin: <><circle cx="12" cy="12" r="9"/><path d="m12 7 3 5-3 5-3-5z"/></>,
  lock: <><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 5v2"/></>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  check: <path d="m5 12 5 5L20 7"/>,
  grid: <><rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/></>,
  trophy: <><path d="M8 3h8v7a4 4 0 1 1-8 0zm4 11v6m-4 1h8M8 5H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4"/></>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
};

export function Icon({ name, size = 19 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill={name === "bolt" ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{shapes[name]}</svg>;
}
