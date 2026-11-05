"use client";

// The chrome that never changes while the apps around it do: the group's
// badge (its own account), the receipts that drop out of it when something
// is written, the app switcher and the next button.

import {
  type FormEvent,
  type KeyboardEvent,
  type RefObject,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { AppIcon, Emblem, Face, Icon } from "./art";
import c from "./chrome.module.css";
import {
  APPS,
  GROUP,
  HOSTS,
  hostOf,
  type LogEntry,
  memberTotal,
  roleCounts,
  useLive,
  WORLD,
  type WorldId,
} from "./store";

/* Moving the badge between FriendCorp's frame and the open sky ------------- */

// The badge is drawn in two places: locked in FriendCorp's frame, and free at
// the top of the screen. Before switching, the old one's box is measured; the
// new one then flies in from there.
let flipFrom: DOMRect | null = null;

export function captureBadge() {
  const el = document.querySelector<HTMLElement>("[data-group-badge]");
  flipFrom = el ? el.getBoundingClientRect() : null;
}

function useFlipIn(ref: RefObject<HTMLElement | null>, freeing: boolean) {
  useLayoutEffect(() => {
    const el = ref.current;
    const from = flipFrom;
    flipFrom = null;
    // Only the way out is animated; going back in, the badge rides in with
    // FriendCorp's walls.
    if (!el || !from || !freeing) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const to = el.getBoundingClientRect();
    if (!to.width) return;
    const dx = from.left + from.width / 2 - (to.left + to.width / 2);
    const dy = from.top + from.height / 2 - (to.top + to.height / 2);
    const k = from.width / to.width;
    el.animate(
      [
        {
          transform: `translate(${dx}px, ${dy}px) scale(${k})`,
          filter: "grayscale(1)",
        },
        { transform: "none", filter: "none" },
      ],
      {
        duration: 1150,
        delay: 120,
        easing: "cubic-bezier(0.65, 0, 0.2, 1)",
        fill: "backwards",
      },
    );
  }, [ref, freeing]);
}

/* The badge ------------------------------------------------------------------ */

export function Badge({ mode }: { mode: "open" | "walled" }) {
  const { state } = useLive();
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  useFlipIn(ref, mode === "open");

  const members = memberTotal(state);
  const { admins, moderators } = roleCounts(state);
  const walled = mode === "walled";
  const moving = state.move.phase === "moving";
  const host = hostOf(state.hostId);
  const pulse = state.pulse;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const inner = (
    <>
      {!walled && pulse && (
        <span key={pulse.key} className={c.pulse} data-what={pulse.what} aria-hidden="true" />
      )}
      <span className={c.emblem}>
        <Emblem size={38} grey={walled} />
        {walled && (
          <span className={c.emblemLock}>
            <Icon name="lock" size={11} />
          </span>
        )}
      </span>
      <span className={c.ident}>
        <span className={c.name}>{GROUP.name}</span>
        <span className={c.id}>{walled ? GROUP.walledId : GROUP.shortDid}</span>
        <span className={c.sub}>
          <span key={members} className={c.roll}>
            {members}
          </span>{" "}
          members ·{" "}
          {walled ? (
            "export: none"
          ) : (
            <span key={`${admins}-${moderators}`} className={c.roll}>
              {admins} admins · {moderators} mods
            </span>
          )}
        </span>
      </span>
      <span className={c.stats}>
        <span className={c.stat} data-hot={pulse?.what === "members" || undefined}>
          <span key={members} className={`${c.value} ${c.roll}`}>
            {members}
          </span>
          <span className={c.label}>members</span>
        </span>
        {walled ? (
          <span className={`${c.stat} ${c.roles}`}>
            <span className={c.value}>none</span>
            <span className={c.label}>export</span>
          </span>
        ) : (
          <span className={`${c.stat} ${c.roles}`} data-hot={pulse?.what === "roles" || undefined}>
            <span key={`${admins}-${moderators}`} className={`${c.value} ${c.roll}`}>
              {admins}
              <span className={c.dot}>·</span>
              {moderators}
            </span>
            <span className={c.label}>admins · mods</span>
          </span>
        )}
      </span>
      <span className={c.home} data-moving={moving || undefined} data-walled={walled || undefined}>
        <span className={c.homeDot} aria-hidden="true" />
        <span className={c.homeText}>
          <span
            key={walled ? "fc" : moving ? `to-${state.move.to}` : host.id}
            className={`${c.value} ${c.roll}`}
          >
            {walled ? "FriendCorp" : moving ? `→ ${hostOf(state.move.to).name}` : host.name}
          </span>
          <span className={c.label}>{walled ? "owner" : moving ? "moving" : "home host"}</span>
        </span>
      </span>
    </>
  );

  if (walled) {
    return (
      <div ref={ref} className={c.badge} data-group-badge="" data-mode="walled">
        <div className={c.face}>{inner}</div>
      </div>
    );
  }

  return (
    <div ref={ref} className={c.badge} data-group-badge="" data-mode="open">
      <button
        type="button"
        className={c.face}
        aria-expanded={open}
        aria-controls="lg-account"
        aria-label={`${GROUP.name}, the group's own account: ${members} members, ${admins} admins, ${moderators} moderators, home host ${host.name}. Open the account`}
        onClick={() => setOpen((o) => !o)}
      >
        {inner}
        <span className={c.chev} aria-hidden="true">
          <Icon name="caret" size={16} />
        </span>
      </button>
      {open && <Account onClose={() => setOpen(false)} />}
    </div>
  );
}

/* The account sheet ---------------------------------------------------------- */

function Account({ onClose }: { onClose: () => void }) {
  const { state, dispatch } = useLive();
  const members = memberTotal(state);
  const host = hostOf(state.hostId);
  const moving = state.move.phase === "moving";
  const admins = state.people.filter((p) => p.role === "admin");
  const mods = state.people.filter((p) => p.role === "moderator");
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);
  return (
    <div
      ref={ref}
      id="lg-account"
      className={c.sheet}
      role="dialog"
      aria-label="The group's own account"
      tabIndex={-1}
    >
      <div className={c.sheetHead}>
        <div>
          <p className={c.sheetKicker}>The group's own account</p>
          <p className={c.sheetDid}>{GROUP.did}</p>
        </div>
        <button type="button" className={c.close} onClick={onClose} aria-label="Close">
          <Icon name="close" size={16} />
        </button>
      </div>
      <p className={c.sheetNote}>
        Every app on this page reads this account. None of them holds the group.
      </p>
      <dl className={c.facts}>
        <div>
          <dt>Members</dt>
          <dd>
            <span className={c.faces}>
              {state.people.slice(0, 6).map((p) => (
                <Face key={p.id} p={p} size={24} ring="#fffdf8" />
              ))}
            </span>
            {members}
          </dd>
        </div>
        <div>
          <dt>Admins</dt>
          <dd>
            {admins.map((p) => (p.you ? "you" : p.name.split(" ")[0])).join(", ")}
            {state.hidden.admins ? ` and ${state.hidden.admins} more` : ""}
          </dd>
        </div>
        <div>
          <dt>Moderators</dt>
          <dd>{mods.map((p) => p.name.split(" ")[0]).join(", ") || "none"}</dd>
        </div>
        <div>
          <dt>Home host</dt>
          <dd>
            {host.name}, {host.place} <span className={c.mono}>{host.domain}</span>
          </dd>
        </div>
      </dl>
      <div className={c.moveRow}>
        <span className={c.moveLabel}>{moving ? "Moving…" : "Move the group to"}</span>
        {HOSTS.filter((h) => h.id !== state.hostId).map((h) => (
          <button
            key={h.id}
            type="button"
            className={c.chip}
            disabled={moving}
            onClick={() => dispatch({ type: "move", to: h.id })}
          >
            {h.name} <span>{h.place}</span>
          </button>
        ))}
      </div>
      <InviteForm className={c.invite} />
      <div className={c.sheetLog}>
        <p className={c.sheetLogHead}>
          Records this visit <span>{state.log.length}</span>
        </p>
        {state.log.length ? (
          <LogList entries={state.log.slice(0, 4)} />
        ) : (
          <p className={c.empty}>Nothing written yet.</p>
        )}
      </div>
    </div>
  );
}

/* Shared: invite form and record list ---------------------------------------- */

export function InviteForm({
  className,
  onDone,
  autoFocus,
}: {
  className?: string;
  onDone?: () => void;
  autoFocus?: boolean;
}) {
  const { state, dispatch } = useLive();
  const [name, setName] = useState("");
  const id = useId();
  const invite = (n: string) => {
    if (!n.trim()) return;
    dispatch({ type: "invite", name: n });
    setName("");
    onDone?.();
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    invite(name);
  };
  return (
    <form className={`${c.inviteForm} ${className ?? ""}`} onSubmit={submit}>
      <label className={c.inviteLabel} htmlFor={id}>
        Invite someone
      </label>
      <div className={c.inviteRow}>
        <input
          id={id}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="A name, or pick one"
          autoComplete="off"
          // biome-ignore lint/a11y/noAutofocus: opened on purpose by the person
          autoFocus={autoFocus}
        />
        <button type="submit" disabled={!name.trim()}>
          Invite
        </button>
      </div>
      {state.suggestions.length > 0 && (
        <div className={c.suggest}>
          {state.suggestions.slice(0, 3).map((n) => (
            <button key={n} type="button" onClick={() => invite(n)}>
              <Icon name="plus" size={12} />
              {n}
            </button>
          ))}
        </div>
      )}
    </form>
  );
}

export function LogList({ entries, className }: { entries: LogEntry[]; className?: string }) {
  return (
    <ol className={`${c.log} ${className ?? ""}`}>
      {entries.map((e) => (
        <li key={e.id}>
          <span className={c.kind} data-kind={e.kind}>
            {e.kind === "record" || e.kind === "app record"
              ? `${e.kind}${e.op ? ` · ${e.op}` : ""}`
              : e.kind}
          </span>
          <span className={c.nsid}>{e.nsid}</span>
          <span className={c.detail}>{e.detail}</span>
        </li>
      ))}
    </ol>
  );
}

/* Receipts ------------------------------------------------------------------- */

export function Receipt({ onRecords }: { onRecords: () => void }) {
  const { state, dispatch } = useLive();
  const r = state.receipt;
  const [hold, setHold] = useState(false);
  useEffect(() => {
    if (!r || hold) return;
    const t = window.setTimeout(
      () => dispatch({ type: "dismiss", key: r.key }),
      r.note ? 9000 : r.checkIn ? 8000 : 5600,
    );
    return () => window.clearTimeout(t);
  }, [r, hold, dispatch]);
  if (!r || state.walled) return null;
  return (
    <section
      key={r.key}
      className={c.receipt}
      data-first={r.note ? "" : undefined}
      aria-label="What was just written"
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={() => setHold(false)}
    >
      <div className={c.receiptHead}>
        <span className={c.tick} aria-hidden="true">
          <Icon name="check" size={12} />
        </span>
        <p className={c.receiptTitle}>{r.title}</p>
        <button type="button" className={c.receiptLink} onClick={onRecords}>
          All records
        </button>
        <button
          type="button"
          className={c.close}
          aria-label="Dismiss"
          onClick={() => dispatch({ type: "dismiss", key: r.key })}
        >
          <Icon name="close" size={14} />
        </button>
      </div>
      <LogList entries={r.entries} className={c.receiptLog} />
      {r.checkIn && (
        <ul className={c.checkIn} aria-label="Every app checked in">
          {APPS.map((a, i) => (
            <li key={a} style={{ animationDelay: `${0.25 + i * 0.22}s` }}>
              <AppIcon app={a} size={22} />
              <span>{state.left[a] ? "left" : "all here"}</span>
            </li>
          ))}
        </ul>
      )}
      {r.note && <p className={c.receiptNote}>{r.note}</p>}
    </section>
  );
}

/* The app switcher ------------------------------------------------------------ */

export function Rail({
  current,
  onGo,
  onInside,
}: {
  current: WorldId;
  onGo: (w: WorldId) => void;
  onInside: () => void;
}) {
  const { state } = useLive();
  const walled = state.walled;
  const [nope, setNope] = useState(0);
  const items: WorldId[] = [...APPS, "open"];
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: KeyboardEvent<HTMLElement>) => {
    const keys = ["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"];
    if (!keys.includes(e.key)) return;
    const all = refs.current.filter(Boolean) as HTMLButtonElement[];
    const i = all.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    e.preventDefault();
    e.stopPropagation();
    const step = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1;
    all[(i + step + all.length) % all.length]?.focus();
  };

  return (
    <nav className={c.rail} aria-label="Apps" data-walled={walled || undefined} onKeyDown={onKey}>
      <button
        ref={(el) => {
          refs.current[0] = el;
        }}
        type="button"
        className={`${c.item} ${c.fcItem}`}
        aria-current={walled ? "page" : undefined}
        onClick={() => !walled && onInside()}
      >
        <AppIcon app="friendcorp" />
        <span className={c.fcLock} aria-hidden="true">
          <Icon name="lock" size={10} />
        </span>
        <span className={c.tag}>
          {walled ? "Inside FriendCorp" : "Back inside FriendCorp"}
          <small>to compare</small>
        </span>
      </button>
      <span className={c.sep} aria-hidden="true" />
      {items.map((w, i) => {
        const isOpen = w === "open";
        return (
          <span key={w} className={c.itemWrap}>
            {isOpen && <span className={c.sep} aria-hidden="true" />}
            <button
              ref={(el) => {
                refs.current[i + 1] = el;
              }}
              type="button"
              className={c.item}
              aria-current={!walled && current === w ? "page" : undefined}
              aria-disabled={walled || undefined}
              data-left={(!isOpen && state.left[w]) || undefined}
              onClick={() => (walled ? setNope((n) => n + 1) : onGo(w))}
            >
              <AppIcon app={w} />
              {walled && (
                <span className={c.itemLock} aria-hidden="true">
                  <Icon name="lock" size={10} />
                </span>
              )}
              <span className={c.tag}>
                {WORLD[w].name}
                <small>
                  {walled ? "locked out" : !isOpen && state.left[w] ? "you left" : WORLD[w].kind}
                </small>
              </span>
            </button>
          </span>
        );
      })}
      {walled && nope > 0 && (
        <p key={nope} className={c.nope} role="status">
          FriendCorp doesn't let other apps in.
        </p>
      )}
    </nav>
  );
}

export function Next({ current, onGo }: { current: WorldId; onGo: (w: WorldId) => void }) {
  const all: WorldId[] = [...APPS, "open"];
  const i = all.indexOf(current);
  const next = all[i + 1];
  const prev = all[i - 1];
  return (
    <div className={c.nav}>
      {prev && (
        <button
          type="button"
          className={c.prev}
          onClick={() => onGo(prev)}
          aria-label={`Previous: ${WORLD[prev].name}`}
        >
          <Icon name="back" size={18} />
        </button>
      )}
      {next && (
        <button type="button" className={c.next} onClick={() => onGo(next)}>
          <small>
            Next
            <Icon name="arrow" size={11} />
          </small>
          <AppIcon app={next} size={40} />
          <span className={c.nextName}>{WORLD[next].name}</span>
        </button>
      )}
    </div>
  );
}
