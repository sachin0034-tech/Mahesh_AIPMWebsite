import { useEffect, useId, useRef, useState } from "react";
import "./CategorySelect.css";

interface Props {
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
  className?: string; // styles the closed control to match the surrounding form
}

// Searchable replacement for a long native <select>
export default function CategorySelect({ value, options, onChange, className = "" }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const id = useId();

  const q = query.trim().toLowerCase();
  const matches = options.filter((o) => o.toLowerCase().includes(q));

  useEffect(() => {
    if (open) listRef.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  const show = () => {
    setQuery("");
    setActive(Math.max(0, options.indexOf(value)));
    setOpen(true);
  };
  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };
  const pick = (option: string) => {
    onChange(option);
    close();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((i) => Math.min(Math.max(i + step, 0), Math.max(matches.length - 1, 0)));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (matches[active]) pick(matches[active]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      close();
    }
  };

  return (
    <div className="cat-select" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false); }}>
      <button ref={triggerRef} type="button" className={`cat-trigger ${className}`} aria-haspopup="listbox" aria-expanded={open}
        onClick={() => (open ? close() : show())}>
        <span>{value || "Choose a category"}</span>
        <span aria-hidden="true">▾</span>
      </button>
      {open && (
        <div className="cat-panel">
          <input autoFocus className="cat-search" placeholder="Search categories" value={query} role="combobox"
            aria-expanded="true" aria-controls={id} aria-activedescendant={matches[active] ? `${id}-${active}` : undefined}
            aria-label="Search categories" onKeyDown={onKeyDown}
            onChange={(e) => { setQuery(e.target.value); setActive(0); }} />
          <ul ref={listRef} id={id} role="listbox" className="cat-list" onMouseDown={(e) => e.preventDefault()}>
            {matches.map((o, i) => (
              <li key={o} id={`${id}-${i}`} role="option" aria-selected={o === value}
                className={`cat-option ${i === active ? "is-active" : ""}`}
                onMouseEnter={() => setActive(i)} onClick={() => pick(o)}>
                <span>{o}</span>
                {o === value && <span aria-hidden="true">✓</span>}
              </li>
            ))}
          </ul>
          {!matches.length && <p className="cat-empty">No category matches “{query}”</p>}
        </div>
      )}
    </div>
  );
}
