"use client";

// Direction 5, "Live group": the landing page is a working group. One book
// club, open in five apps and its home at once, all reading one shared state.
// Sketch copy, for Dame to rewrite.

import Link from "next/link";
import { type CSSProperties, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Gather, HostTile, Marginalia, Natter, Shoebox, Sundial } from "./apps";
import { GroupMark, Icon, Num } from "./bits";
import { bricolage } from "./fonts";
import s from "./live.module.css";
import {
  APP,
  APPS,
  type AppId,
  GROUP,
  HOSTS,
  hostOf,
  LiveProvider,
  type LogEntry,
  memberTotal,
  NETWORK_ACCENT,
  readingApps,
  roleCounts,
  type State,
  useLive,
} from "./store";

export function LiveGroup() {
  return (
    <LiveProvider>
      <main className={`${s.root} ${bricolage.variable}`}>
        <Top />
        <div className={s.stage}>
          <Bento />
          <Inspector />
        </div>
        <Strip />
      </main>
    </LiveProvider>
  );
}

/* The only framing: a name, one line, and things to try. ------------------ */

function Top() {
  const { state, dispatch } = useLive();
  const point = (id: string) => {
    if (state.walled) dispatch({ type: "walled", on: false });
    requestAnimationFrame(() => {
      const el = document.getElementById(id);
      if (!el) return;
      el.scrollIntoView({ block: "nearest", behavior: "smooth" });
      el.focus({ preventScroll: true });
      el.classList.remove(s.beacon);
      void el.offsetWidth;
      el.classList.add(s.beacon);
      el.addEventListener("animationend", () => el.classList.remove(s.beacon), { once: true });
    });
  };
  const nextHost = HOSTS.find((h) => h.id !== state.hostId)?.id ?? "cedar";
  const leaveTarget = (["natter", ...APPS] as AppId[]).find((a) => state.apps[a]);
  const tries: { key: keyof State["done"]; label: string; run: () => void }[] = [
    {
      key: "invite",
      label: "Invite someone",
      run: () => {
        if (state.walled) dispatch({ type: "walled", on: false });
        if (state.inviteOpen) point("live-invite");
        else dispatch({ type: "inviteOpen", open: true });
      },
    },
    { key: "rsvp", label: "RSVP", run: () => point("live-rsvp") },
    { key: "move", label: "Move hosts", run: () => point(`live-move-${nextHost}`) },
    {
      key: "leave",
      label: "Leave an app",
      run: () => {
        if (leaveTarget) point(`leave-${leaveTarget}`);
      },
    },
  ];
  return (
    <header className={s.top}>
      <p className={s.brand}>
        <span className={s.mark} aria-hidden="true" />
        Open Social
        <span className={s.brandNote}>a proposed standard for groups on atproto</span>
        <span className={s.compare}>
          <span className={s.compareLabel}>See this group</span>
          <span className={s.segment}>
            <button
              type="button"
              aria-pressed={!state.walled}
              onClick={() => dispatch({ type: "walled", on: false })}
            >
              <span className={s.segOpen} aria-hidden="true" />
              In the open
            </button>
            <button
              type="button"
              aria-pressed={state.walled}
              onClick={() => dispatch({ type: "walled", on: true })}
            >
              <span className={s.segWalled} aria-hidden="true" />
              Inside FriendCorp
            </button>
          </span>
        </span>
      </p>
      <h1 className={s.lead}>
        One group, <em>open in five apps at once.</em>
      </h1>
      <div className={s.tryRow}>
        <span className={s.tryLabel}>You're an admin. Try it:</span>
        {tries.map((t) => (
          <button
            key={t.key}
            type="button"
            className={s.try}
            data-done={state.done[t.key]}
            onClick={t.run}
          >
            <span className={s.tryBox}>{state.done[t.key] && <Icon name="check" size={11} />}</span>
            {t.label}
          </button>
        ))}
      </div>
    </header>
  );
}

/* The bento: two rows of apps around the group itself. -------------------- */

const TOP: AppId[] = ["gather", "natter", "sundial"];
const BOTTOM: AppId[] = ["marginalia", "shoebox", "host"];

function columns(apps: AppId[], sizes: number[], on: Record<AppId, boolean>) {
  return apps.map((a, i) => `minmax(0, ${on[a] ? sizes[i] : 0.36}fr)`).join(" ");
}

function Bento() {
  const { state } = useLive();
  const walled = state.walled;
  // Keep the wall on screen long enough to lift away.
  const [wall, setWall] = useState<"in" | "out" | null>(null);
  useEffect(() => {
    if (walled) {
      setWall("in");
      return;
    }
    setWall((w) => (w ? "out" : null));
    const t = window.setTimeout(() => setWall(null), 750);
    return () => window.clearTimeout(t);
  }, [walled]);
  return (
    <div className={`${s.bento} ${walled ? s.isWalled : ""}`}>
      <div
        className={s.row}
        style={{ gridTemplateColumns: columns(TOP, [1, 1.3, 1], state.apps) }}
        inert={walled}
      >
        <Gather />
        <Natter />
        <Sundial />
      </div>
      <Spine />
      <div
        className={s.row}
        style={{ gridTemplateColumns: columns(BOTTOM, [1.12, 1.06, 1.12], state.apps) }}
        inert={walled}
      >
        <Marginalia />
        <Shoebox />
        <HostTile />
      </div>
      <Wires />
      {wall && <Walled leaving={wall === "out"} />}
    </div>
  );
}

// The same group the way most groups live today: inside one company's app.
function Walled({ leaving }: { leaving: boolean }) {
  const { state, dispatch } = useLive();
  const cta = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    cta.current?.focus({ preventScroll: true });
  }, []);
  const locks = [
    ["Members", "can only be reached inside FriendCorp"],
    ["Chat, photos, events", "no way to take them with you"],
    ["Other apps", "can't read the group at all"],
    ["Moving", "not possible. If FriendCorp closes it, it's gone"],
  ];
  return (
    <div className={`${s.walled} ${leaving ? s.wallOut : ""}`}>
      <section className={s.fc} aria-label="The group inside FriendCorp">
        <header className={s.fcBar}>
          <span className={s.fcLogo} aria-hidden="true">
            f
          </span>
          <strong>FriendCorp</strong>
          <span className={s.fcGroups}>Groups</span>
          <span className={s.fcAd}>Sponsored: boost your group for $4.99</span>
        </header>
        <div className={s.fcBody}>
          <div className={s.fcGroup}>
            <span className={s.fcAvatar} aria-hidden="true">
              R
            </span>
            <span>
              <strong>{GROUP.name}</strong>
              <span>{memberTotal(state)} members · owned by FriendCorp</span>
            </span>
          </div>
          <ul className={s.fcLocks}>
            {locks.map(([k, v]) => (
              <li key={k}>
                <Icon name="lock" size={14} />
                <span>
                  <strong>{k}</strong> {v}
                </span>
              </li>
            ))}
          </ul>
          <p className={s.fcNote}>This is where most groups live today.</p>
          <button
            ref={cta}
            type="button"
            className={s.fcOut}
            onClick={() => dispatch({ type: "walled", on: false })}
          >
            Take the group outside
            <Icon name="arrow" size={15} />
          </button>
        </div>
      </section>
    </div>
  );
}

function Spine() {
  const { state } = useLive();
  const walled = state.walled;
  const moving = state.move.phase === "moving";
  const last = state.pulses.at(-1);
  const apps = readingApps(state);
  return (
    <div className={s.spine} inert={walled}>
      <div className={s.coreWrap}>
        <div className={`${s.core} ${moving ? s.coreMoving : ""}`} data-core="">
          {last && (
            <span
              key={last.id}
              className={s.coreGlow}
              style={{ "--c": last.from ? APP[last.from].accent : NETWORK_ACCENT } as CSSProperties}
              aria-hidden="true"
            />
          )}
          <GroupMark size={34} />
          <span className={s.coreText}>
            <strong>{GROUP.name}</strong>
            <span className={s.coreMeta}>
              {moving ? (
                `moving to ${hostOf(state.move.to).name}…`
              ) : (
                <>
                  home {hostOf(state.hostId).name}
                  <span className={s.coreDid}> · {GROUP.shortDid}</span>
                </>
              )}
            </span>
          </span>
          <span className={s.coreStats}>
            <span title="Members">
              <Icon name="people" size={13} />
              <Num value={memberTotal(state)} />
              <span className={s.coreUnit}>members</span>
            </span>
            <span title="Apps reading it">
              <Icon name="apps" size={13} />
              <Num value={apps} />
              <span className={s.coreUnit}>apps</span>
            </span>
          </span>
        </div>
        {state.notice && (
          <p key={state.notice.key} className={s.notice}>
            <strong>Your group doesn't live in any one app.</strong> {state.notice.text}
          </p>
        )}
      </div>
    </div>
  );
}

/* Fine lines from every app to the group, and a pulse along them. --------- */

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Geo {
  w: number;
  h: number;
  core: Box;
  tiles: Partial<Record<AppId, Box>>;
}

const ALL: AppId[] = [...TOP, ...BOTTOM];

function link(t: Box, core: Box, sideX?: number) {
  const cx = core.x + core.w / 2;
  const cy = core.y + core.h / 2;
  const top = t.y + t.h / 2 < cy;
  const edge = top ? t.y + t.h : t.y;
  if (cx > t.x + 40 && cx < t.x + t.w - 40) {
    const from = top ? core.y : core.y + core.h;
    return { d: `M ${cx} ${from} V ${edge}`, x: cx, y: edge };
  }
  const tx = Math.min(Math.max(sideX ?? t.x + t.w / 2, t.x + 30), t.x + t.w - 30);
  const dir = tx < cx ? -1 : 1;
  const start = dir < 0 ? core.x : core.x + core.w;
  const r = Math.min(14, Math.abs(edge - cy));
  const v = top ? -1 : 1;
  return {
    d: `M ${start} ${cy} H ${tx - dir * r} Q ${tx} ${cy} ${tx} ${cy + v * r} V ${edge}`,
    x: tx,
    y: edge,
  };
}

function Wires() {
  const { state } = useLive();
  const [geo, setGeo] = useState<Geo | null>(null);
  const svg = useRef<SVGSVGElement>(null);

  // The svg measures the bento it sits in. Its own ref is set before this
  // runs; a ref on the parent would not be yet.
  useLayoutEffect(() => {
    const el = svg.current?.parentElement;
    if (!el) return;
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const b = el.getBoundingClientRect();
        const coreEl = el.querySelector<HTMLElement>("[data-core]");
        if (!coreEl) return;
        const box = (r: DOMRect): Box => ({
          x: r.left - b.left,
          y: r.top - b.top,
          w: r.width,
          h: r.height,
        });
        const tiles: Geo["tiles"] = {};
        for (const t of el.querySelectorAll<HTMLElement>("[data-tile]")) {
          tiles[t.dataset.tile as AppId] = box(t.getBoundingClientRect());
        }
        setGeo({ w: b.width, h: b.height, core: box(coreEl.getBoundingClientRect()), tiles });
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    for (const n of el.querySelectorAll("[data-tile], [data-core]")) ro.observe(n);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  // Tiles on the same side share one fork off the spine.
  const links = new Map<AppId, ReturnType<typeof link>>();
  if (geo) {
    const { core } = geo;
    const centers = { left: [] as number[], right: [] as number[] };
    for (const app of ALL) {
      const t = geo.tiles[app];
      if (!t) continue;
      const c = t.x + t.w / 2;
      if (c < core.x) centers.left.push(c);
      else if (c > core.x + core.w) centers.right.push(c);
    }
    const mean = (xs: number[]) =>
      xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : undefined;
    const left = mean(centers.left);
    const right = mean(centers.right);
    for (const app of ALL) {
      const t = geo.tiles[app];
      if (!t) continue;
      const c = t.x + t.w / 2;
      links.set(app, link(t, core, c < core.x ? left : c > core.x + core.w ? right : undefined));
    }
  }
  const moving = state.move.phase === "moving";

  return (
    <svg
      ref={svg}
      className={s.wires}
      width={geo?.w ?? 0}
      height={geo?.h ?? 0}
      viewBox={geo ? `0 0 ${geo.w} ${geo.h}` : undefined}
      aria-hidden="true"
    >
      {ALL.map((app) => {
        const l = links.get(app);
        if (!l) return null;
        const on = state.apps[app];
        return (
          <path
            key={app}
            d={l.d}
            className={`${s.wire} ${on ? "" : s.wireOff} ${moving && on ? s.wireMoving : ""}`}
          />
        );
      })}
      {state.pulses.map((p) => {
        const color = p.from ? APP[p.from].accent : NETWORK_ACCENT;
        const origin = p.from ? links.get(p.from) : undefined;
        return (
          <g key={p.id} style={{ "--c": color } as CSSProperties}>
            {origin && (
              <>
                <path d={origin.d} pathLength={100} className={`${s.glow}`} />
                <path d={origin.d} pathLength={100} className={`${s.comet} ${s.cometIn}`} />
              </>
            )}
            {p.to.map((app) => {
              const l = links.get(app);
              if (!l) return null;
              const delay = { "--delay": origin ? "0.36s" : "0s" } as CSSProperties;
              return (
                <g key={app} style={delay}>
                  <path d={l.d} pathLength={100} className={s.glow} />
                  <path d={l.d} pathLength={100} className={s.comet} />
                </g>
              );
            })}
          </g>
        );
      })}
      {ALL.map((app) => {
        const l = links.get(app);
        if (!l) return null;
        const on = state.apps[app];
        return (
          <rect
            key={app}
            x={l.x - 9}
            y={l.y - 3}
            width={18}
            height={6}
            rx={3}
            className={on ? s.port : s.portOff}
            style={{ "--c": APP[app].accent } as CSSProperties}
          />
        );
      })}
    </svg>
  );
}

/* The network side: what the group is, and what your changes wrote. ------- */

function Inspector() {
  const { state } = useLive();
  const { admins, moderators } = roleCounts(state);
  const moving = state.move.phase === "moving";
  const walled = state.walled;
  const apps = walled ? 0 : readingApps(state);
  const flash = state.seq > 0 ? s.flash : undefined;
  const latest = state.log[0];
  const members = memberTotal(state).toLocaleString("en-US");
  const rows: [string, string][] = walled
    ? [
        ["group", GROUP.name],
        ["did", "none"],
        ["home", "FriendCorp's servers"],
        ["members", `${members}, kept by FriendCorp`],
        ["roles", "FriendCorp decides"],
      ]
    : [
        ["group", GROUP.name],
        ["did", GROUP.shortDid],
        ["home", moving ? `→ ${hostOf(state.move.to).domain}` : hostOf(state.hostId).domain],
        ["members", members],
        ["roles", `${admins} admin · ${moderators} mod`],
      ];
  return (
    <aside
      className={`${s.aside} ${walled ? s.asideWalled : ""}`}
      aria-label="The group on the network"
    >
      <section className={s.inspector}>
        <h2 className={s.asideHead}>
          <span>Inspector</span>
          {walled ? (
            <span className={s.offDot}>closed</span>
          ) : (
            <span className={s.liveDot}>live</span>
          )}
        </h2>
        <dl className={s.kv}>
          {rows.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd key={v} className={k === "group" || k === "did" ? undefined : flash}>
                {v}
              </dd>
            </div>
          ))}
        </dl>
        <h3 className={s.appsHead}>
          <span>Apps reading it</span>
          <span>
            {apps} of {APPS.length}
          </span>
        </h3>
        <ul className={s.apps}>
          {APPS.map((app) => {
            const on = state.apps[app] && !walled;
            const sync = state.sync[app];
            return (
              <li
                key={app}
                className={on ? undefined : walled ? s.appBlocked : s.appOff}
                style={{ "--c": APP[app].accent } as CSSProperties}
              >
                <span className={s.appSwatch} />
                <span className={s.appName}>{APP[app].name.toLowerCase()}</span>
                <span className={s.appKind}>{KIND[app]}</span>
                <span
                  key={sync?.key ?? 0}
                  className={`${s.appState} ${sync && on ? s.appPing : ""}`}
                >
                  {walled ? "blocked" : on ? "reading" : "left"}
                </span>
              </li>
            );
          })}
        </ul>
      </section>
      <section className={s.log}>
        <h2 className={s.asideHead}>
          <span>What just happened</span>
          <span>
            {state.log.length
              ? `${state.log.length} record${state.log.length === 1 ? "" : "s"}`
              : ""}
          </span>
        </h2>
        {walled ? (
          <p className={`${s.empty} ${s.emptyWalled}`}>
            Nothing. FriendCorp keeps the group's data to itself, so no other app can read it.
          </p>
        ) : state.log.length === 0 ? (
          <p className={s.empty}>
            Change something in any app. The records it writes to the network show up here.
          </p>
        ) : (
          <ol className={s.logList}>
            {state.log.map((e) => (
              <Entry key={e.id} entry={e} />
            ))}
          </ol>
        )}
      </section>
      <p className={s.sr} aria-live="polite">
        {latest ? `${latest.verb} ${latest.nsid}. ${latest.detail}` : ""}
      </p>
    </aside>
  );
}

const KIND: Record<AppId, string> = {
  gather: "members",
  natter: "chat",
  sundial: "calendar",
  marginalia: "books",
  shoebox: "photos",
  host: "home",
};

function Entry({ entry: e }: { entry: LogEntry }) {
  const color = e.app ? APP[e.app].accent : NETWORK_ACCENT;
  const dot = e.nsid.includes(".") && !e.nsid.includes(" ") && !e.nsid.startsWith("did:");
  const cut = dot ? e.nsid.lastIndexOf(".") + 1 : 0;
  return (
    <li className={s.entry} style={{ "--app": color } as CSSProperties}>
      <span className={s.entryTop}>
        <span className={s.verb} data-verb={e.verb}>
          {e.verb}
        </span>
        <span className={s.via}>
          {e.app ? APP[e.app].name.toLowerCase() : "network"} · {e.by}
        </span>
        <time>{e.time}</time>
      </span>
      <span className={s.nsid}>
        {e.nsid.slice(0, cut)}
        <b>{e.nsid.slice(cut)}</b>
      </span>
      <span className={s.detail}>{e.detail}</span>
    </li>
  );
}

/* Where to go next, as a status bar under the workspace. ------------------ */

function Strip() {
  return (
    <nav className={s.strip} aria-label="Open Social">
      <p className={s.stripIntro}>
        <GroupMark size={18} className={s.stripMark} />
        <span>
          <b>Open Social</b> gives a group its own account on the open network. Any app can read it.
        </span>
      </p>
      <span className={s.stripGroup}>
        <span className={s.stripLabel}>For</span>
        <Link href="/for/friends-and-family/" className={s.stripLink}>
          Friends &amp; family
        </Link>
        <Link href="/for/organizers/" className={s.stripLink}>
          Organizers
        </Link>
        <Link href="/for/builders/" className={s.stripLink}>
          App makers
        </Link>
      </span>
      <span className={s.stripGroup}>
        <span className={s.stripLabel}>Standard</span>
        <Link href="/docs/" className={s.stripLink}>
          Read the docs
          <Icon name="arrow" size={13} />
        </Link>
        <Link href="/reference/lexicons/" className={s.stripLink}>
          Lexicons
        </Link>
      </span>
    </nav>
  );
}
