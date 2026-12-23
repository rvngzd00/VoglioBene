import { useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, ChevronDown, Search, Wine, X } from "lucide-react";
import { copy } from "./content";
import { catalogue, featured } from "./catalogue";
import "./menu.css";

function normalise(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[’']/g, "");
}

function FullMenu({ t, groups, selected, onClose }) {
  const book = useRef(null);
  const list = useRef(null);
  const [filter, setFilter] = useState(0);
  const [section, setSection] = useState("");
  const [query, setQuery] = useState("");
  const words = normalise(query.trim()).split(/\s+/);
  const options = groups.filter((g) => filter === 0 || g.type === filter);
  const visible = options
    .filter((g) => !section || g.id === section)
    .map((g) => ({
      ...g,
      items: g.items.filter((item) => {
        const haystack = normalise(
          [item.name, item.description, g.title].join(" "),
        );
        return words.every((w) => haystack.includes(w));
      }),
    }))
    .filter((g) => g.items.length);
  const count = visible.reduce((sum, g) => sum + g.items.length, 0);
  const startId = ["0-0", "0-5", "0-6", "0-7", "1-0"][selected];
  // Present the selected preview first without hiding any of the other sections.
  const start = visible.findIndex((g) => g.id === startId);
  if (start > 0 && !query && !filter)
    visible.unshift(visible.splice(start, 1)[0]);
  useEffect(() => {
    const dialog = book.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  useEffect(() => {
    list.current.scrollTop = 0;
  }, [filter, section, query]);
  function choose(type) {
    setFilter(type);
    setSection("");
  }
  function reset() {
    choose(0);
    setQuery("");
  }
  return (
    <dialog
      ref={book}
      className="book"
      aria-labelledby="book-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === book.current) book.current.close();
      }}
    >
      <div className="book-inner">
        <div className="book-heading">
          <div>
            <span className="book-brand">Voglio Bene</span>
            <h2 id="book-title">{t.full}</h2>
          </div>
          <button
            className="book-close"
            type="button"
            aria-label={t.close}
            onClick={() => book.current.close()}
          >
            <X />
          </button>
        </div>
        <div className="book-tools">
          <div className="types" role="group" aria-label={t.nav[1]}>
            {t.filters.map((type, i) => (
              <button
                key={type}
                onClick={() => choose(i)}
                aria-pressed={i === filter}
              >
                {type}
              </button>
            ))}
          </div>
          <div className="fields">
            <label>
              <Search size={18} />
              <input
                aria-label={t.search}
                type="search"
                value={query}
                placeholder={t.search}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            <label>
              <select
                value={section}
                aria-label={t.section}
                onChange={(e) => setSection(e.target.value)}
              >
                <option value="">{t.section}</option>
                {options.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.title}
                  </option>
                ))}
              </select>
              <ChevronDown size={17} />
            </label>
          </div>
        </div>
        <div
          className="book-pages"
          ref={list}
          tabIndex={0}
          role="region"
          aria-label={t.results}
        >
          {visible.map((g) => (
            <section className="book-section" key={g.id}>
              <h3>{g.title}</h3>
              <ul>
                {g.items.map((item) => (
                  <li key={item.id}>
                    <div>
                      <strong>{item.name}</strong>
                      {item.description && <p>{item.description}</p>}
                    </div>
                    <span>{item.price}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {!count && (
            <div className="empty">
              <p>{t.empty}</p>
              <button className="textlink" onClick={reset}>
                {t.reset}
              </button>
            </div>
          )}
        </div>
        <div className="book-base">
          <span role="status">
            {t.results} · {count}
          </span>
          {filter || section || query ? (
            <button onClick={reset}>{t.reset}</button>
          ) : (
            <span aria-hidden="true">✶</span>
          )}
        </div>
      </div>
    </dialog>
  );
}

export default function MenuSection({ lang, selected, select }) {
  const t = copy[lang];
  const opener = useRef(null);
  const [expanded, setExpanded] = useState(false);
  const groups = useMemo(() => catalogue(lang), [lang]);
  const illustrated = groups
    .flatMap((g) => g.items)
    .filter((item) => item.image);
  return (
    <section id="menu" className="menu wrap">
      <div className="overline">{t.choose}</div>
      <h2>{t.nav[1]}</h2>
      <div className="categories" role="group" aria-label={t.nav[1]}>
        {t.categories.map((cat, i) => (
          <button
            key={cat}
            aria-pressed={i === selected}
            onClick={() => select(i)}
          >
            {i === 4 && <Wine size={17} />}
            {cat}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        <ul key={selected} className="tasting">
          {featured[selected].map((image, i) => {
            const item = illustrated.find((row) => row.image === image);
            return (
              <li key={image} style={{ "--order": i }}>
                <div className="menu-photo">
                  <img
                    loading="lazy"
                    src={"/images/menu/" + image + ".webp"}
                    width="554"
                    height="554"
                    alt=""
                  />
                </div>
                <h3>{item.name}</h3>
                <p>{item.description}</p>
                <strong>{item.price}</strong>
              </li>
            );
          })}
        </ul>
      </div>
      <button
        ref={opener}
        className="button green expand"
        aria-haspopup="dialog"
        aria-expanded={expanded}
        onClick={() => setExpanded(true)}
      >
        <BookOpen />
        {t.full}
      </button>
      {expanded && (
        <FullMenu
          selected={selected}
          t={t}
          groups={groups}
          onClose={() => {
            setExpanded(false);
            opener.current?.focus({ preventScroll: true });
          }}
        />
      )}
    </section>
  );
}
