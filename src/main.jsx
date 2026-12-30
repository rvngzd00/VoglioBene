import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronDown,
  Menu,
  X,
  Clock3,
  MapPin,
  Phone,
} from "lucide-react";
import { Wordmark, Heart, Stamp, Pointer, Instagram } from "./art";
import { info, sections, dishes, copy } from "./content";
import "@fontsource-variable/dm-sans";
import "@fontsource/caveat/latin-500.css";
import "./styles.css";
import MenuSection from "./MenuSection";

function Booking({ lang }) {
  return (
    <a
      className="button green"
      href={info.table + (lang === "lv" ? "lv" : "en") + "#widget"}
      target="_blank"
      rel="noopener"
    >
      {copy[lang].book}
      <ArrowUpRight />
    </a>
  );
}
function Header({ lang, setLang }) {
  const t = copy[lang];
  const [open, setOpen] = useState(false);
  const button = useRef(null);
  const header = useRef(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current.focus();
      }
    };
    const outside = (e) => {
      if (!header.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open]);
  return (
    <header ref={header}>
      <div className="wrap header-inner">
        <a
          href="#home"
          aria-label="Voglio Bene Osteria"
          onClick={() => setOpen(false)}
        >
          <Wordmark />
        </a>
        <div className="actions">
          <label className="language">
            {lang.toUpperCase()}
            <ChevronDown size={15} />
            <select
              aria-label={t.language}
              value={lang}
              onChange={(e) => setLang(e.target.value)}
            >
              <option value="lv">LV</option>
              <option value="en">EN</option>
              <option value="ru">RU</option>
            </select>
          </label>
          <Booking lang={lang} />
          <button
            ref={button}
            className="toggle"
            aria-expanded={open}
            aria-label={t.toggle}
            aria-controls="navigation"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
        <nav
          id="navigation"
          aria-label={t.toggle}
          className={open ? "open" : ""}
        >
          {sections.map((key, i) => (
            <a href={"#" + key} key={key} onClick={() => setOpen(false)}>
              {t.nav[i]}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}

function Showcase({ t, select }) {
  const [current, change] = useState(0);
  const index = ((current % 3) + 3) % 3;
  const [src, title] = dishes[index];
  const stage = useRef(null);
  const canvas = useRef(null);
  const scene = useRef(null);
  const photos = useRef([]);
  const start = useRef(null);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let disposed = false;
    const init = async () => {
      if (media.matches || navigator.connection?.saveData) {
        scene.current?.destroy();
        scene.current = null;
        return;
      }
      try {
        await photos.current[0].decode().catch(() => {});
        if (disposed || media.matches) return;
        const { createScene } = await import("./dish.js");
        if (!disposed && !media.matches && !scene.current)
          scene.current = createScene(
            canvas.current,
            stage.current,
            photos.current,
          );
      } catch {
        canvas.current.hidden = true;
      }
    };
    init();
    media.addEventListener("change", init);
    return () => {
      disposed = true;
      media.removeEventListener("change", init);
      scene.current?.destroy();
    };
  }, []);
  useEffect(() => {
    scene.current?.select(index);
    select(index + 1);
  }, [index, select]);
  const step = (dir) => change((i) => i + dir);
  return (
    <section
      className="showcase"
      aria-label={t.slides}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") step(1);
        if (e.key === "ArrowLeft") step(-1);
      }}
    >
      <div
        className={"stage " + src}
        ref={stage}
        data-index={index}
        onPointerDown={(e) => {
          start.current = [e.clientX, e.clientY];
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerCancel={() => (start.current = null)}
        onPointerUp={(e) => {
          if (!start.current) return;
          const dx = e.clientX - start.current[0],
            dy = e.clientY - start.current[1];
          if (Math.abs(dx) > 38 && Math.abs(dx) > Math.abs(dy))
            step(dx < 0 ? 1 : -1);
          start.current = null;
        }}
      >
        <div className="food">
          {dishes.map(([file], i) => (
            <img
              key={file}
              ref={(el) => {
                photos.current[i] = el;
              }}
              src={"/images/" + file + ".webp"}
              srcSet={
                "/images/" +
                file +
                "-sm.webp 720w, /images/" +
                file +
                ".webp 1200w"
              }
              sizes="(max-width:740px) 78vw, 46vw"
              fetchPriority={i === 0 ? "high" : "low"}
              alt=""
              draggable="false"
              className={index === i ? "visible" : ""}
            />
          ))}
          <canvas ref={canvas} aria-hidden="true" />
        </div>
        <Stamp />
        {[0, 1, 2].map((n) => (
          <img
            key={n}
            className={"leaf leaf" + n}
            src={"/images/leaf" + n + ".webp"}
            alt=""
            draggable="false"
          />
        ))}
        <div className="caption" aria-live="polite" aria-atomic="true">
          <span key={index}>{title}</span>
          <Pointer />
        </div>
      </div>
      <div className="carousel-controls">
        <button aria-label={t.prev} onClick={() => step(-1)}>
          <ArrowLeft />
        </button>
        <span>0{index + 1}</span>
        <div className="rail" aria-hidden="true">
          <i style={{ transform: "translateX(" + index * 100 + "%)" }} />
        </div>
        <span>03</span>
        <button aria-label={t.next} onClick={() => step(1)}>
          <ArrowRight />
        </button>
      </div>
    </section>
  );
}

function Strip({ t }) {
  const [day, setDay] = useState(getDay);
  function getDay() {
    return new Intl.DateTimeFormat("en", {
      timeZone: "Europe/Riga",
      weekday: "short",
    }).format(new Date());
  }
  useEffect(() => {
    const timer = setInterval(() => setDay(getDay()), 60000);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="strip">
      <div className="wrap">
        <a href={info.maps} target="_blank" rel="noopener">
          <MapPin />
          {info.address}
        </a>
        <a href="#visit">
          <Clock3 />
          {t.today} 12:00 – {["Fri", "Sat"].includes(day) ? "23" : "22"}:00
        </a>
        <a href="tel:+37128239603">
          <Phone />
          {info.phone}
        </a>
        <a href={info.instagram} target="_blank" rel="noopener">
          <Instagram />
          @vogliobene.riga
        </a>
      </div>
    </div>
  );
}

function Story({ t }) {
  return (
    <section id="osteria">
      <div className="story wrap">
        <div className="oven">
          <img
            loading="lazy"
            src="/images/oven.webp"
            width="850"
            height="1275"
            alt=""
          />
          <span>Buon appetito!</span>
        </div>
        <div>
          <div className="overline">{t.about}</div>
          <h2>{t.story}</h2>
          {t.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <h3>{t.groups}</h3>
          <a
            className="textlink"
            href={
              "mailto:" +
              info.email +
              "?subject=" +
              encodeURIComponent(t.subject)
            }
          >
            {t.ask}
            <ArrowUpRight size={18} />
          </a>
        </div>
      </div>
    </section>
  );
}

function Visit({ lang }) {
  const t = copy[lang];
  return (
    <footer id="visit">
      <div className="wrap">
        <div className="visit">
          <div>
            <h2>{t.visit}</h2>
            <Booking lang={lang} />
          </div>
          <div>
            <h3>{t.nav[3]}</h3>
            <a
              href={info.maps}
              target="_blank"
              rel="noopener"
              aria-label={t.map + " — " + info.address}
            >
              {info.address} <ArrowUpRight size={17} />
            </a>
            <a href="tel:+37128239603">{info.phone}</a>
            <a href={"mailto:" + info.email}>{info.email}</a>
            <a href={info.instagram} target="_blank" rel="noopener">
              <Instagram /> @vogliobene.riga
            </a>
          </div>
          <div>
            <h3>{t.hours}</h3>
            {t.days.map((d, i) => (
              <p key={d}>
                {d} <span>12:00 – {i === 1 ? "23" : "22"}:00</span>
              </p>
            ))}
          </div>
        </div>
        <div className="credits">
          <a href="#home" aria-label={t.back}>
            <ArrowUp size={19} />
          </a>
          <strong><a className="creator-link" href="https://rvngzd.com/" target="_blank" rel="noopener noreferrer">CRAFTED BY RVNGZD ©</a></strong>
        </div>
      </div>
    </footer>
  );
}

function App() {
  const [selected, select] = useState(1);
  const [lang, setLang] = useState(() => {
    const code = new URLSearchParams(location.search).get("lang");
    return Object.hasOwn(copy, code) ? code : "lv";
  });
  const t = copy[lang];
  useEffect(() => {
    const id = location.hash.slice(1);
    if (!sections.includes(id)) return;
    const frame = requestAnimationFrame(() =>
      document.getElementById(id)?.scrollIntoView({ behavior: "instant" }),
    );
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    const url = new URL(location.href);
    if (lang !== "lv") url.searchParams.set("lang", lang);
    else url.searchParams.delete("lang");
    history.replaceState(null, "", url);
  }, [lang]);
  return (
    <div id="home">
      <a className="skip" href="#content">
        {t.skip}
      </a>
      <Header lang={lang} setLang={setLang} />
      <main id="content">
        <div className="hero wrap">
          <div className="hero-copy">
            <div className="eyebrow">
              <i />
              Osteria Italiana <b>·</b> Rīga
            </div>
            <h1>
              Voglio <br />
              Bene
              <Heart />
            </h1>
            <p>{t.intro}</p>
            <a className="button red" href="#menu">
              {t.menu}
              <ArrowDown />
            </a>
          </div>
          <Showcase t={t} select={select} />
        </div>
        <Strip t={t} />
        <MenuSection lang={lang} selected={selected} select={select} />
        <Story t={t} />
      </main>
      <Visit lang={lang} />
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
