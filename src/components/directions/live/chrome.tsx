"use client";

// The chrome that never changes while the apps around it do, kept to one
// calm unit at the top: the group's badge (its own account), the app
// switcher tucked under it, and the guide line under that. Clicking the
// badge opens the account: its host, its roles and what this visit wrote.

import Link from "next/link";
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
import c from "./chrome.module.css";
import { STEPS, type Step, useCue, useCurrentCue } from "./guide";
import { GroupMark } from "./mark";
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
  const changes = state.changes;
  const tick = state.receipt?.key;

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
            <GroupMark size={38} crop="round" grey />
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
        aria-label={`${GROUP.name}, the group's own account: ${members} members, home host ${host.name}, ${changes} ${changes === 1 ? "change" : "changes"} written this visit. Open the account`}
        data-cue={(cued && !open) || undefined}
        onClick={() => setOpen((o) => !o)}
      >
        <span className={c.emblem} data-badge-mark="">
          <GroupMark size={36} crop="round" />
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
        <span className={c.tally}>
          <span key={`tick-${tick}`} className={c.tick} data-on={tick ? "" : undefined}>
            <Icon name="check" size={11} />
          </span>
          <span key={`n-${changes}`} className={c.roll}>
            {changes}
          </span>{" "}
          {changes === 1 ? "change" : "changes"}
          <Icon name="caret" size={14} className={c.chev} />
        </span>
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
      <p className={c.sheetNote}>
        Every app on this page reads this account. None of them holds the group.
      </p>

      <section className={c.part} aria-label="Picture">
        <div className={c.picture}>
          <GroupMark size={52} crop="round" />
          <p>
            <b>The group's picture</b> is kept here too. Each app shows it cropped its own way.{" "}
            <Link href="/studio/" className={c.pictureLink}>
              Make one for your group
            </Link>
          </p>
        </div>
      </section>

      <section className={c.part} aria-label="Home host">
        <p className={c.partHead}>
          Home host
          <span>
            {host.name}, {host.place} · <span className={c.mono}>{host.domain}</span>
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
                data-cue={(i === 0 && (cue === "badge" || cue === "move")) || undefined}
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

/* The app switcher, tucked under the badge ------------------------------------ */

export function Switcher({ current, onGo }: { current: WorldId; onGo: (w: WorldId) => void }) {
  const { state } = useLive();
  const cue = useCurrentCue();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  // After a move every app checks in, one after another.
  const checkIn = state.receipt?.checkIn ? state.receipt.key : null;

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
              {!here && (
                <span className={c.tip} aria-hidden="true">
                  {WORLD[w].name}
                </span>
              )}
              {checkIn !== null && w !== "open" && (
                <span
                  key={checkIn}
                  className={c.checked}
                  data-left={left || undefined}
                  style={{ animationDelay: `${0.15 + i * 0.18}s` }}
                  aria-hidden="true"
                >
                  <Icon name={left ? "close" : "check"} size={9} />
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

// What one write amounts to, in a few words: "1 call, 2 records".
function summary(entries: LogEntry[]) {
  const app = entries.find((e) => e.kind === "app");
  if (app) return app.detail;
  const counts = new Map<string, number>();
  for (const e of entries) {
    const label =
      e.kind === "migration"
        ? e.nsid.endsWith("importRepo")
          ? "repo import"
          : "DID update"
        : e.kind;
    counts.set(label, (counts.get(label) ?? 0) + (e.n ?? 1));
  }
  return [...counts]
    .map(([k, n]) => `${n.toLocaleString("en-US")} ${k}${n === 1 ? "" : "s"}`)
    .join(", ");
}

// The guide's line under the badge. When something is written it shows a
// one-line confirmation for a moment, then the next step.
export function Guide({ step }: { step: Step | null }) {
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
    <div className={c.guide} aria-live="polite" data-quiet={(!done && !step) || undefined}>
      {done ? (
        <p key={key} className={c.guideLine} data-kind="done">
          <span className={c.guideTick} aria-hidden="true">
            <Icon name="check" size={11} />
          </span>
          <span>{done.title}</span>
          <span className={c.guideMeta}>{summary(done.entries)}</span>
        </p>
      ) : step ? (
        <p key={key} className={c.guideLine} data-kind="step">
          {step.n > 0 && (
            <span className={c.guideNum}>
              <span className={c.sr}>Step </span>
              {step.n}
              <span aria-hidden="true">/</span>
              <span className={c.sr}> of </span>
              {STEPS}
            </span>
          )}
          <span>{step.text}</span>
        </p>
      ) : null}
    </div>
  );
}
