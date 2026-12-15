"use client";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { cars, categories, categoryColors, paint, rarityColors, serial, type Car, type Category } from "@/game/cars";
import { formatTime, initialProgress, purchase, readProgress, recordRace, storageKey, type RaceResult } from "@/game/progress";
import { Blister, CarStats } from "@/components/Blister";
import { CarArt } from "@/components/CarArt";
import { Icon } from "@/components/Icon";
import { Racing } from "@/components/Racing";

const sections = [
  { title: "Collection", icon: "collection" },
  { title: "My Garage", icon: "garage" },
  { title: "Arcade Racing", icon: "flag" },
  { title: "Profile", icon: "profile" },
] as const;
type Section = (typeof sections)[number]["title"];
const subscribe = () => () => {};
const clientReady = () => true;
const serverReady = () => false;

export default function Home() {
  const ready = useSyncExternalStore(subscribe, clientReady, serverReady);
  return ready ? <Game /> : <Game key="preview" preview />;
}

function Game({ preview = false }: { preview?: boolean }) {
  const [progress, setProgress] = useState(() => preview ? initialProgress : readProgress());
  const [section, setSection] = useState<Section>("Collection");
  const [filter, setFilter] = useState<Category | "Todos">("Todos");
  const [detail, setDetail] = useState<Car | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [notice, setNotice] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const catalog = useRef<HTMLElement>(null);
  const selected = cars.find((car) => car.id === progress.selected) ?? cars[0];
  const complete = Math.round(progress.owned.length / cars.length * 100);
  const colorOf = (car: Car) => progress.colors[car.id] ?? car.color;

  useEffect(() => {
    if (!preview) {
      try { localStorage.setItem(storageKey, JSON.stringify(progress)); }
      catch { /* The session remains playable if browser storage is unavailable. */ }
    }
  }, [progress, preview]);

  useEffect(() => {
    if (detail && !dialog.current?.open) dialog.current?.showModal();
  }, [detail]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 3600);
    return () => window.clearTimeout(timer);
  }, [notice]);

  function navigate(next: Section) {
    setSection(next);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function closeDetail() {
    dialog.current?.close();
    setDetail(null);
    setConfirming(false);
  }

  function unlock(car: Car) {
    if (progress.owned.includes(car.id) || progress.coins < car.price) return;
    setProgress((current) => purchase(current, car));
    setConfirming(false);
    setNotice(`${car.name} se añadió a tu colección.`);
  }

  function finish(result: RaceResult) {
    setProgress((current) => recordRace(current, result));
  }

  return (
    <>
      <header className="site-header">
        <div className="shell topbar">
          <button className="brand" onClick={() => navigate("Collection")} aria-label="Toy Mayhem, inicio">
            <span className="brand-mark"><Icon name="bolt" size={21} /></span>
            <span>TOY<span>MAYHEM</span><small>DIECAST ARCADE</small></span>
          </button>
          <nav aria-label="Navegación principal">
            {sections.map(({ title, icon }) => <button key={title} aria-current={title === section ? "page" : undefined} onClick={() => navigate(title)}><Icon name={icon} size={16} />{title}</button>)}
          </nav>
          <div className="wallet" title="Monedas disponibles"><Icon name="coin" size={19} /><strong>{progress.coins}</strong><span>MONEDAS</span></div>
        </div>
      </header>

      <main className="shell">
        {section === "Collection" && <>
          <section className="hero" aria-labelledby="hero-title">
            <div className="hero-art" aria-hidden="true" />
            <div className="hero-copy">
              <div className="eyebrow"><span /> SERIE 01 / DIECAST ARCADE</div>
              <h1 id="hero-title">TOY <em>MAYHEM</em></h1>
              <p>Arma tu colección, personaliza tus miniaturas y llévalas a la pista de escritorio.</p>
              <div className="hero-actions">
                <button className="button primary" onClick={() => navigate("Arcade Racing")}><Icon name="flag" size={16} /> Ir a la pista <Icon name="arrow" size={16} /></button>
                <button className="button secondary" onClick={() => catalog.current?.scrollIntoView({ behavior: "smooth" })}>Ver colección</button>
              </div>
            </div>
            <span className="hero-corner">01 / 12</span>
          </section>

          <section className="collection-progress" aria-label="Progreso de colección">
            <div className="progress-symbol"><Icon name="collection" size={23} /></div>
            <div className="progress-info"><strong>Progreso de colección</strong><span>{progress.owned.length} de {cars.length} autos desbloqueados</span></div>
            <div className="progress-meter" role="progressbar" aria-label="Colección completada" aria-valuenow={complete}><i style={{ width: `${complete}%` }} /></div>
            <strong className="percentage">{complete}%</strong>
          </section>

          <section className="catalog" ref={catalog} aria-labelledby="catalog-title">
            <div className="section-heading"><div><div className="eyebrow"><span /> CATÁLOGO DIECAST</div><h2 id="catalog-title">LA COLECCIÓN</h2></div><span className="model-count">{cars.length} MODELOS</span></div>
            <div className="filters" aria-label="Categoría">
              {(["Todos", ...categories] as const).map((item) => <button key={item} aria-pressed={item === filter} onClick={() => setFilter(item)}>{item === "Todos" && <Icon name="grid" size={14} />}{item}</button>)}
            </div>
            <div className="car-grid">
              {cars.filter((car) => filter === "Todos" || car.category === filter).map((car) => {
                const owned = progress.owned.includes(car.id);
                return <article className="car-card" key={car.id} style={{ "--accent": categoryColors[car.category] } as CSSProperties}>
                  <button className="card-open" onClick={() => setDetail(car)} aria-label={`Examinar ${car.name}`}>
                    <Blister car={car} color={colorOf(car)} locked={!owned} />
                    <div className="card-copy">
                      <div className="card-meta"><span>{car.category}</span><span>#{serial(car.id)}</span></div>
                      <h3>{car.name}</h3>
                      <CarStats car={car} compact />
                      <div className="card-footer">
                        <span className="rarity" style={{ color: rarityColors[car.rarity] }}>● {car.rarity}</span>
                        {owned ? <span className="owned"><Icon name="check" size={14} /> En colección</span> : <span className="price"><Icon name="lock" size={13} /> {car.price}</span>}
                      </div>
                    </div>
                  </button>
                </article>;
              })}
            </div>
          </section>
        </>}

        {section === "My Garage" && <>
          <PageHeading label="TALLER DIECAST" title="MY GARAGE" text="Elige tu auto para la próxima carrera y personaliza su pintura." />
          <div className="garage-layout">
            <div className="panel garage-list">
              <h2>Mis autos <span>{progress.owned.length}</span></h2>
              {cars.filter((car) => progress.owned.includes(car.id)).map((car) => <button key={car.id} aria-pressed={car.id === selected.id} onClick={() => setProgress((current) => ({ ...current, selected: car.id }))}><span>#{serial(car.id)} {car.name}</span>{car.id === selected.id && <Icon name="check" size={16} />}</button>)}
            </div>
            <section className="panel garage-feature" style={{ "--accent": categoryColors[selected.category] } as CSSProperties}>
              <div className="eyebrow"><span /> AUTO ACTIVO / {selected.category}</div>
              <h2>{selected.name}</h2>
              <div className="garage-art"><CarArt car={selected} color={colorOf(selected)} /></div>
              <div className="garage-options">
                <div><h3>Pintura</h3><div className="swatches">
                  <button aria-label="Color original" title="Color original" aria-pressed={!progress.colors[selected.id]} style={{ "--paint": selected.color } as CSSProperties} onClick={() => setProgress((current) => {
                    const colors = { ...current.colors };
                    delete colors[selected.id];
                    return { ...current, colors };
                  })}>↺</button>
                  {paint.map(([name, value]) => <button key={name} aria-label={name} title={name} aria-pressed={progress.colors[selected.id] === value} style={{ "--paint": value } as CSSProperties} onClick={() => setProgress((current) => ({ ...current, colors: { ...current.colors, [selected.id]: value } }))}>{progress.colors[selected.id] === value && <Icon name="check" size={17} />}</button>)}
                </div></div>
                <CarStats car={selected} />
              </div>
              <button className="button primary" onClick={() => navigate("Arcade Racing")}><Icon name="flag" size={17} /> Correr con este auto</button>
            </section>
          </div>
        </>}

        {section === "Arcade Racing" && <>
          <PageHeading label="CIRCUITO 01 / ESCRITORIO" title="ARCADE RACING" text="Tres vueltas en el escritorio contra dos rivales." />
          <Racing car={selected} color={colorOf(selected)} onFinish={finish} onGarage={() => navigate("My Garage")} />
        </>}

        {section === "Profile" && <>
          <PageHeading label="REGISTRO DEL JUGADOR" title="PROFILE" text="Tu colección y tus mejores tiempos de carrera." />
          <div className="profile-grid">
            <div className="panel profile-stat"><Icon name="collection" /><span>Autos desbloqueados</span><strong>{progress.owned.length} / {cars.length}</strong></div>
            <div className="panel profile-stat"><Icon name="coin" /><span>Monedas disponibles</span><strong>{progress.coins}</strong></div>
            <div className="panel profile-stat"><Icon name="flag" /><span>Carreras completadas</span><strong>{progress.races}</strong></div>
            <div className="panel profile-stat"><Icon name="trophy" /><span>Victorias</span><strong>{progress.wins}</strong></div>
            <div className="panel profile-stat"><Icon name="clock" /><span>Mejor tiempo total</span><strong>{formatTime(progress.bestTime)}</strong></div>
            <div className="panel profile-stat"><Icon name="clock" /><span>Mejor vuelta</span><strong>{formatTime(progress.bestLap)}</strong></div>
          </div>
        </>}
      </main>

      <footer className="shell site-footer"><span><Icon name="bolt" size={13} /> TOY MAYHEM</span><span>DIECAST ARCADE</span></footer>

      {detail && <dialog className="detail-dialog" ref={dialog} onCancel={closeDetail} onClick={(event) => { if (event.target === event.currentTarget) closeDetail(); }} aria-labelledby="detail-title">
        <div className="detail-inner" style={{ "--accent": categoryColors[detail.category] } as CSSProperties}>
          <button className="icon-button dialog-close" onClick={closeDetail} aria-label="Cerrar"><Icon name="close" /></button>
          <Blister car={detail} color={colorOf(detail)} locked={!progress.owned.includes(detail.id)} />
          <div className="detail-copy">
            <div className="eyebrow"><span /> #{serial(detail.id)} / {detail.category}</div>
            <h2 id="detail-title">{detail.name}</h2>
            <span className="rarity" style={{ color: rarityColors[detail.rarity] }}>● {detail.rarity}</span>
            <p>{detail.description}</p>
            <CarStats car={detail} />
            {progress.owned.includes(detail.id) ? <button className="button primary" onClick={() => {
              setProgress((current) => ({ ...current, selected: detail.id }));
              closeDetail(); navigate("My Garage");
            }}><Icon name="garage" size={17} /> Llevar al garaje</button> : confirming ? <>
              <p>¿Desbloquear {detail.name} ({detail.rarity}) por {detail.price} monedas?</p>
              <div className="hero-actions">
                <button className="button primary" onClick={() => unlock(detail)}>Confirmar compra</button>
                <button className="button secondary" onClick={() => setConfirming(false)}>Cancelar</button>
              </div>
            </> : <>
              {progress.coins < detail.price && <p className="shortfall">Te faltan {detail.price - progress.coins} monedas. Completa carreras para conseguir más.</p>}
              <button className="button primary" disabled={progress.coins < detail.price} onClick={() => setConfirming(true)}><Icon name="coin" size={17} /> Desbloquear · {detail.price}</button>
            </>}
          </div>
        </div>
      </dialog>}
      <div className={notice ? "toast show" : "toast"} role="status">{notice}</div>
    </>
  );
}

function PageHeading({ label, title, text }: { label: string; title: string; text: string }) {
  return <div className="page-heading"><div className="eyebrow"><span /> {label}</div><h1>{title}</h1><p>{text}</p></div>;
}
