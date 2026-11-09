"use client";

// The chrome that never changes while the apps around it do: one calm unit at
// the top (the group's badge, which is its own account, the app switcher
// tucked under it, and the guide line under that) and an arrow on either
// side of the screen to the app before and the app after. On a phone the
// badge stays at the top and the arrows, switcher and guide sit low, within
// thumb reach. Clicking the badge opens the account: its host, its roles and
// what this visit wrote.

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
import { AppIcon, Face, Icon } from "./art";
import { GroupAvatar } from "./avatar";
import c from "./chrome.module.css";
import { type Step, useCue, useCurrentCue } from "./guide";
import {
  GROUP,
  HOSTS,
  hostOf,
  type LogEntry,
  memberTotal,
  type Receipt,
  type Role,
  roleCounts,
  useLive,
  WORLD,
  WORLDS,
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
  const cued = useCue("badge");
  useFlipIn(ref, mode === "open");

  const members = memberTotal(state);
  const walled = mode === "walled";
  const moving = state.move.phase === "moving";
  const host = hostOf(state.hostId);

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

  if (walled) {
    return (
      <div ref={ref} className={c.badge} data-group-badge="" data-mode="walled">
        <div className={c.face}>
          <span className={c.emblem}>
            <GroupAvatar size={38} crop="circle" grey />
            <span className={c.emblemLock}>
              <Icon name="lock" size={11} />
            </span>
          </span>
          <span className={c.ident}>
            <span className={c.name}>{GROUP.name}</span>
            <span className={c.sub}>{GROUP.walledId}</span>
          </span>
        </div>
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
        aria-label={`${GROUP.name}, the group's own account: ${members} members, home host ${host.name}. Open the account`}
        data-cue={(cued && !open) || undefined}
        onClick={() => setOpen((o) => !o)}
      >
        <span className={c.emblem} data-badge-avatar="">
          <GroupAvatar size={36} crop="circle" />
        </span>
        <span className={c.ident}>
          <span className={c.name}>{GROUP.name}</span>
          <span className={c.sub}>
            <span key={`m-${members}`} className={c.roll}>
              {members}
            </span>{" "}
            members ·{" "}
            <span
              key={moving ? `to-${state.move.to}` : host.id}
              className={c.roll}
              data-moving={moving || undefined}
            >
              {moving ? `moving to ${hostOf(state.move.to).name}` : host.name}
            </span>
          </span>
        </span>
        <Icon name="caret" size={16} className={c.chev} />
      </button>
      {open && <Account onClose={() => setOpen(false)} />}
    </div>
  );
}

/* The account sheet ---------------------------------------------------------- */

const ROLE_ROWS = ["priya", "jonah", "sam", "ada"];

function Account({ onClose }: { onClose: () => void }) {
  const { state, dispatch } = useLive();
  const cue = useCurrentCue();
  const members = memberTotal(state);
  const { admins, moderators } = roleCounts(state);
  const host = hostOf(state.hostId);
  const moving = state.move.phase === "moving";
  const rows = ROLE_ROWS.map((id) => state.people.find((x) => x.id === id)).filter(
    (x) => x !== undefined,
  );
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
      <p className={c.sheetNote}>Every app on this page reads the group from this account.</p>

      <section className={c.part} aria-label="Picture">
        <div className={c.picture}>
          <GroupAvatar size={52} crop="circle" />
          <p>
            <b>The group's picture</b> is kept here too. Each app shows it cropped its own way.
          </p>
        </div>
      </section>

      <section className={c.part} aria-label="Home host">
        <p className={c.partHead}>
          Home host
          <span>
            {host.name}, {host.place} · {host.domain}
          </span>
        </p>
        <div className={c.moveRow}>
          {moving ? (
            <span className={c.moveLabel}>Moving to {hostOf(state.move.to).name}…</span>
          ) : (
            HOSTS.filter((h) => h.id !== state.hostId).map((h, i) => (
              <button
                key={h.id}
                type="button"
                className={c.chip}
                data-cue={(i === 0 && cue === "badge") || undefined}
                onClick={() => dispatch({ type: "move", to: h.id })}
              >
                Move to {h.name} <span>{h.place}</span>
              </button>
            ))
          )}
        </div>
      </section>

      <section className={c.part} aria-label="Written this visit">
        <p className={c.partHead}>
          Written this visit
          <span>
            {state.changes} {state.changes === 1 ? "change" : "changes"}, newest first
          </span>
        </p>
        {state.log.length ? (
          <LogList entries={state.log.slice(0, 5)} />
        ) : (
          <p className={c.empty}>Nothing written yet.</p>
        )}
      </section>

      <section className={c.part} aria-label="Members and roles">
        <p className={c.partHead}>
          Members and roles
          <span>
            {members} members · {admins} admins · {moderators} mods
          </span>
        </p>
        <ul className={c.roles}>
          {rows.map((x) => (
            <li key={x.id} className={c.roleRow}>
              <Face p={x} size={24} />
              <span className={c.roleName}>{x.name}</span>
              <fieldset className={c.seg}>
                <legend className={c.sr}>{x.name}'s role</legend>
                {(["member", "moderator"] as Role[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    aria-pressed={x.role === r}
                    onClick={() => dispatch({ type: "role", id: x.id, role: r })}
                  >
                    {r === "member" ? "Member" : "Moderator"}
                  </button>
                ))}
              </fieldset>
            </li>
          ))}
        </ul>
      </section>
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

// "record · create", in sentence case: "Record · create".
function kindLabel(e: LogEntry) {
  const text =
    (e.kind === "record" || e.kind === "app record") && e.op ? `${e.kind} · ${e.op}` : e.kind;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function LogList({ entries, className }: { entries: LogEntry[]; className?: string }) {
  return (
    <ol className={`${c.log} ${className ?? ""}`}>
      {entries.map((e) => (
        <li key={e.id}>
          <span className={c.kind} data-kind={e.kind}>
            {kindLabel(e)}
          </span>
          <span className={c.nsid}>{e.nsid}</span>
          <span className={c.detail}>{e.detail}</span>
        </li>
      ))}
    </ol>
  );
}

/* Moving between apps: an arrow on either side of the screen and the
   switcher. On a phone the arrows sit either side of the switcher, low where
   a thumb reaches them ------------------------------------------------------ */

// What the arrow says is next: the kind of app, since the apps' names are
// made up and mean nothing yet.
function arrowLabel(w: WorldId) {
  const kind = WORLD[w].kind;
  return w === "open" ? WORLD[w].name : kind.charAt(0).toUpperCase() + kind.slice(1);
}

function ArrowTo({
  dir,
  to,
  onGo,
}: {
  dir: 1 | -1;
  to: WorldId | undefined;
  onGo: (w: WorldId) => void;
}) {
  const cue = useCurrentCue();
  const word = dir === 1 ? "Next" : "Back";
  const cued = to !== undefined && (cue === to || (dir === 1 && cue === "next"));
  return (
    <button
      type="button"
      className={c.arrow}
      data-arrow={dir === 1 ? "next" : "back"}
      disabled={!to}
      aria-label={to ? `${word}: ${WORLD[to].name}, ${WORLD[to].kind}` : word}
      data-cue={cued || undefined}
      onClick={() => to && onGo(to)}
    >
      {to && (
        <span className={c.arrowTo}>
          <AppIcon app={to} size={32} />
          <span className={c.arrowLabel}>{arrowLabel(to)}</span>
        </span>
      )}
      <Icon name={dir === 1 ? "arrow" : "back"} size={20} />
    </button>
  );
}

export function Pager({
  current,
  onGo,
  touring,
}: {
  current: WorldId;
  onGo: (w: WorldId) => void;
  // The tour has somewhere left to go, so the current app shows its clock.
  touring: boolean;
}) {
  const i = WORLDS.indexOf(current);
  return (
    <div className={c.pager}>
      <ArrowTo dir={-1} to={WORLDS[i - 1]} onGo={onGo} />
      <Switcher current={current} onGo={onGo} touring={touring} />
      <ArrowTo dir={1} to={WORLDS[i + 1]} onGo={onGo} />
    </div>
  );
}

/* The app switcher: tucked under the badge on wide screens, docked low on a
   phone where a thumb reaches it. While the tour plays, a line under the
   current app fills until it moves on ------------------------------------- */

function Switcher({
  current,
  onGo,
  touring,
}: {
  current: WorldId;
  onGo: (w: WorldId) => void;
  touring: boolean;
}) {
  const { state } = useLive();
  const cue = useCurrentCue();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const all = refs.current.filter(Boolean) as HTMLButtonElement[];
    const i = all.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    e.preventDefault();
    e.stopPropagation();
    const step = e.key === "ArrowRight" ? 1 : -1;
    all[(i + step + all.length) % all.length]?.focus();
  };

  return (
    <nav className={c.tray} aria-label="Apps" onKeyDown={onKey}>
      {WORLDS.map((w, i) => {
        const here = current === w;
        const left = w !== "open" && state.left[w];
        return (
          <span key={w} className={c.slot}>
            {w === "open" && <span className={c.sep} aria-hidden="true" />}
            <button
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              className={c.app}
              aria-current={here ? "page" : undefined}
              aria-label={`${WORLD[w].name}, ${WORLD[w].kind}${left ? ", you left" : ""}`}
              data-left={left || undefined}
              data-cue={(cue === w && !here) || undefined}
              onClick={() => onGo(w)}
            >
              <AppIcon app={w} size={26} />
              {here && <span className={c.appName}>{WORLD[w].name}</span>}
              {here && touring && (
                <span className={c.clock} aria-hidden="true">
                  <span className={c.clockFill} />
                </span>
              )}
              {!here && (
                <span className={c.tip} aria-hidden="true">
                  {WORLD[w].name}
                </span>
              )}
            </button>
          </span>
        );
      })}
    </nav>
  );
}

/* The guide line ------------------------------------------------------------- */

// One line that says what's on screen while the tour plays, and what to try
// next once it's stopped. When something is written it says so for a moment,
// then moves on. The records themselves are in the account sheet. Beside it
// is the tour's button: pause and play while there are apps left to show,
// and play it again once it has ended outside.
export interface Tour {
  state: "playing" | "paused" | "ended";
  onToggle: () => void;
}

const TOUR_BUTTON = {
  playing: { icon: "pause", label: "Pause the tour" },
  paused: { icon: "play", label: "Play the tour" },
  ended: { icon: "replay", label: "Play the tour again" },
} as const;

export function Guide({ step, tour }: { step: Step | null; tour: Tour | null }) {
  const { state } = useLive();
  const r = state.receipt;
  const [shown, setShown] = useState<Receipt | null>(null);

  useEffect(() => {
    if (!r) return;
    // The first one waits for the walls to finish falling.
    const wait = r.first ? 1400 : 0;
    const a = window.setTimeout(() => setShown(r), wait);
    const b = window.setTimeout(() => setShown(null), wait + (r.first ? 2600 : 2200));
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, [r]);

  const done = shown && shown.key === r?.key ? shown : null;
  const key = done ? `r${done.key}` : step ? `s${step.n}${step.text}` : "none";

  return (
    <div className={c.guide} data-quiet={(!done && !step && !tour) || undefined}>
      <div className={c.guideRow}>
        {tour && (
          <button
            type="button"
            className={c.toggle}
            data-tour-toggle=""
            aria-label={TOUR_BUTTON[tour.state].label}
            onClick={tour.onToggle}
          >
            <Icon name={TOUR_BUTTON[tour.state].icon} size={16} />
          </button>
        )}
        {/* While it plays by itself the line changes every few seconds, which
            is too much to read out. */}
        <div className={c.guideSays} aria-live={tour?.state === "playing" ? "off" : "polite"}>
          {done ? (
            <p key={key} className={c.guideLine} data-kind="done">
              <span className={c.guideTick} aria-hidden="true">
                <Icon name="check" size={11} />
              </span>
              <span>{done.title}</span>
            </p>
          ) : step ? (
            <p key={key} className={c.guideLine} data-kind="step">
              {step.text}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
