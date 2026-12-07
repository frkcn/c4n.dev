import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { Search } from "lucide-react";

export interface MenuNote {
  title: string;
  href: string;
  date: string;
}

interface Item {
  group: "Pages" | "Notes" | "Actions";
  label: string;
  hint: string;
  /** The hint is a single-key shortcut, which means nothing without a keyboard. */
  shortcut?: boolean;
  href?: string;
  run?: () => void;
}

const GROUPS = ["Pages", "Notes", "Actions"] as const;

function toggleTheme() {
  // The theme button owns the icon state, so let it do the switching.
  document.querySelector<HTMLElement>('[data-key="T"]')?.click();
}

function sendEmail() {
  // Assembled on click so the address never appears whole in the page or bundle.
  window.location.href = ["mailto:faarukcan", "gmail.com"].join("@");
}

function CommandMenu({ notes }: { notes: MenuNote[] }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  // On touch screens the menu opens without the keyboard, and no row is marked
  // until the visitor types or uses arrow keys: the list is meant to be tapped.
  const [touch, setTouch] = useState(false);
  const [navigated, setNavigated] = useState(false);
  // The part of the screen the keyboard leaves visible (iOS doesn't shrink the
  // layout viewport for it), so the sheet always fits above the keyboard.
  const [viewport, setViewport] = useState<{ top: number; height: number } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  const items = useMemo<Item[]>(() => [
    { group: "Pages", label: "Home", hint: "H", shortcut: true, href: "/" },
    { group: "Pages", label: "About", hint: "A", shortcut: true, href: "/about" },
    { group: "Pages", label: "Blog", hint: "B", shortcut: true, href: "/blog" },
    ...notes.map((note) => ({ group: "Notes" as const, label: note.title, hint: note.date, href: note.href })),
    { group: "Actions", label: "Switch theme", hint: "T", shortcut: true, run: toggleTheme },
    { group: "Actions", label: "Send an email", hint: "↗", run: sendEmail },
    { group: "Actions", label: "Open LinkedIn", hint: "↗", href: "https://linkedin.com/in/frkcn" },
    { group: "Actions", label: "Open Twitter", hint: "↗", href: "https://x.com/frkcn" },
    { group: "Actions", label: "Open Instagram", hint: "↗", href: "https://instagram.com/frkcn" },
    { group: "Actions", label: "Open GitHub", hint: "↗", href: "https://github.com/frkcn" },
  ], [notes]);

  const q = query.trim().toLowerCase();
  const matches = items.filter((item) => !q || item.label.toLowerCase().includes(q));
  const current = Math.min(active, Math.max(matches.length - 1, 0));

  const show = () => {
    returnFocus.current = document.activeElement as HTMLElement | null;
    setTouch(window.matchMedia("(pointer: coarse)").matches);
    setNavigated(false);
    setQuery("");
    setActive(0);
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    returnFocus.current?.focus();
  };

  const choose = (item: Item) => {
    close();
    if (item.run) return item.run();
    if (!item.href) return;
    if (item.href.startsWith("http")) window.open(item.href, "_blank", "noopener,noreferrer");
    else window.location.href = item.href;
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (open) close();
        else show();
      } else if (open && event.key === "Escape" && event.target !== inputRef.current) {
        // The input handles its own Escape; this covers a focused dialog on touch screens.
        event.preventDefault();
        close();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    // A touch screen gets the list first; the keyboard comes up when the search box is tapped.
    if (touch) dialogRef.current?.focus({ preventScroll: true });
    else inputRef.current?.focus();
    const root = document.documentElement;
    const overflow = [root.style.overflow, document.body.style.overflow];
    root.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => {
      root.style.overflow = overflow[0];
      document.body.style.overflow = overflow[1];
    };
  }, [open]);

  useEffect(() => {
    const vv = window.visualViewport;
    if (!open || !vv) return;
    const update = () => setViewport({ top: vv.offsetTop, height: vv.height });
    update();
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    return () => {
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
      setViewport(null);
    };
  }, [open]);

  const marked = !touch || navigated || q !== "";

  useEffect(() => {
    if (!marked) return;
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [current, open, marked]);

  const onInputKey = (event: ReactKeyboardEvent) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (marked) setActive(Math.min(current + 1, matches.length - 1));
      setNavigated(true);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (marked) setActive(Math.max(current - 1, 0));
      setNavigated(true);
    } else if (event.key === "Enter" && marked && matches[current]) {
      event.preventDefault();
      choose(matches[current]);
    } else if (event.key === "Escape") {
      event.preventDefault();
      if (query) {
        setQuery("");
        setActive(0);
      } else {
        close();
      }
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={show}
        aria-haspopup="dialog"
        className="inline-flex items-center gap-2 -m-2.5 p-2.5 text-muted hover:text-ink transition-colors cursor-pointer"
      >
        <kbd className="kbd hidden sm:inline-block">⌘K</kbd>
        <span className="hidden sm:inline">for everything</span>
        <span className="sm:hidden">Menu</span>
      </button>

      {open && (
        <div
          className="fixed inset-x-0 top-0 h-dvh z-50 flex justify-center items-start px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 sm:px-4 sm:pt-40 sm:pb-4 bg-black/15 dark:bg-black/40 sm:bg-transparent sm:dark:bg-transparent backdrop-blur-xs text-sm touch-none"
          style={viewport ? { top: viewport.top, height: viewport.height } : undefined}
          onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}
        >
          <div
            ref={dialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="Command menu"
            className="flex flex-col w-full max-w-[32.5rem] max-h-full overflow-hidden rounded-xl sm:rounded-[14px] bg-paper text-ink outline-none shadow-[0_24px_64px_-16px_rgb(0_0_0/0.28),0_0_0_1px_color-mix(in_srgb,var(--ink)_8%,transparent)]"
          >
            <div className="flex shrink-0 items-center gap-3 px-4">
              <label className="flex flex-1 min-w-0 items-center gap-3 py-3 sm:py-3.5 text-muted">
                <Search className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(event) => { setQuery(event.target.value); setActive(0); }}
                  enterKeyHint="go"
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  onKeyDown={onInputKey}
                  placeholder={touch ? "Search" : "Search pages, notes and actions"}
                  aria-label="Search pages, notes and actions"
                  role="combobox"
                  aria-expanded="true"
                  aria-controls="command-menu-list"
                  aria-activedescendant={marked && matches[current] ? `command-item-${current}` : undefined}
                  className="flex-1 min-w-0 py-1 bg-transparent text-base sm:text-sm text-ink placeholder:text-muted outline-none"
                />
              </label>
              {touch ? (
                <button
                  type="button"
                  onClick={close}
                  className="-mr-2 px-2 py-2.5 text-sm text-ink cursor-pointer"
                >
                  Close
                </button>
              ) : (
                <kbd className="kbd hidden sm:inline-block">esc</kbd>
              )}
            </div>

            <div ref={listRef} id="command-menu-list" role="listbox" className="flex-1 min-h-0 px-2 pt-1 pb-2 sm:max-h-[22.5rem] overflow-y-auto overscroll-contain touch-pan-y">
              {GROUPS.map((group) => {
                const groupItems = matches
                  .map((item, index) => ({ item, index }))
                  .filter(({ item }) => item.group === group);
                if (groupItems.length === 0) return null;
                return (
                  <div key={group} role="group" aria-label={group}>
                    <div className="px-2 pt-2.5 pb-1 text-xs text-muted">{group}</div>
                    {groupItems.map(({ item, index }) => (
                      <div
                        key={item.label}
                        id={`command-item-${index}`}
                        role="option"
                        aria-selected={marked && index === current}
                        onMouseMove={() => { if (!touch) setActive(index); }}
                        onClick={() => choose(item)}
                        className={`flex justify-between items-baseline gap-6 px-2 py-2.5 sm:py-1.5 rounded-lg cursor-pointer select-none active:bg-chip ${marked && index === current ? "bg-chip" : ""}`}
                      >
                        <span className="truncate">{item.label}</span>
                        {!(touch && item.shortcut) && (
                          <span className="shrink-0 text-xs text-muted tabular-nums">{item.hint}</span>
                        )}
                      </div>
                    ))}
                  </div>
                );
              })}
              {matches.length === 0 && (
                <p className="px-2 py-5 text-muted">
                  Nothing matches "{query}". Try a page name or a word from a note title.
                </p>
              )}
            </div>

            <div className={`${touch ? "hidden" : "hidden sm:flex"} shrink-0 gap-4 px-4 py-2.5 bg-code text-xs text-muted`}>
              <span>↑↓ move</span>
              <span>↵ open</span>
              <span>esc close</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default CommandMenu;
