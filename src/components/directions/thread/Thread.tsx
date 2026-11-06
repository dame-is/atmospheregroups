"use client";

// Direction "Thread": the landing page is a group chat, and scroll is time.
// No Boys Book Club starts inside FriendCorp, gets its own account, and
// carries on under open sky, in whatever apps its members pick. Sketch copy,
// for Dame to rewrite.
//
// How it moves: a tall track holds a sticky stage the size of the screen.
// Scroll position says which messages have arrived. The engine writes each
// message's state (hidden, typing, shown) to a data attribute, and slides the
// column so the newest message sits just above the composer, like a real chat.
// Only opacity and transform animate. With reduced motion, the chat is a plain
// page with every message present.

import {
  type CSSProperties,
  memo,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { AUDIENCES } from "@/content/audiences";
import { CardFor, DoorCard } from "./cards";
import {
  AdItem,
  FriendCorpBanner,
  FriendCorpChrome,
  MoveItem,
  NudgeItem,
  Sky,
  TermsItem,
} from "./chrome";
import { Avatar, Dot, GroupMark, Icon } from "./parts";
import {
  DECAY_AT,
  DOORS,
  type Door,
  type Line,
  MEMBER_COUNT,
  type Msg,
  PEOPLE,
  type Reaction,
  type ReactionIcon,
  SCRIPT,
  type Timed,
  timeline,
} from "./script";
import s from "./thread.module.css";

const { timed: TIMED, total: TOTAL } = timeline(SCRIPT);
const atOf = (id: string) => TIMED.find((t) => t.item.id === id)?.at ?? 0;
const MOVE_AT = atOf("move");
const PIN_AT = atOf("m27");
const END_AT = TIMED[TIMED.length - 1].at;
const SPLIT = TIMED.findIndex((t) => t.item.id === "move");
// Space between the newest message and the composer.
const BOTTOM_GAP = 22;

const REACTION_NAMES: Record<ReactionIcon, string> = {
  heart: "heart",
  smile: "laugh",
  sad: "sad",
  sun: "sun",
};

type LiveState = "hidden" | "typing" | "shown";

type Attrs = { "data-at": number; "data-from"?: number; "data-live": LiveState };

function withMine(list: Reaction[], mine: boolean) {
  const out = list.map((r) => ({ ...r, mine: false }));
  if (!mine) return out;
  const heart = out.find((r) => r.icon === "heart");
  if (heart) {
    heart.count += 1;
    heart.mine = true;
  } else out.push({ icon: "heart", count: 1, mine: true });
  return out;
}

function Typing({ person }: { person?: (typeof PEOPLE)[keyof typeof PEOPLE] }) {
  return (
    <div className={s.typing} data-typing="" aria-hidden="true">
      {person && <Avatar person={person} />}
      <span className={s.dots}>
        <i />
        <i />
        <i />
      </span>
    </div>
  );
}

function Message({ m, attrs, first }: { m: Msg; attrs: Attrs; first: boolean }) {
  const person = PEOPLE[m.from];
  const you = m.from === "you";
  const [mine, setMine] = useState(false);
  const reactions = withMine(m.reactions ?? [], mine);
  const cls = [s.item, s.msg, you ? s.you : s.them, first ? s.first : s.cont, m.big ? s.big : ""]
    .filter(Boolean)
    .join(" ");
  return (
    <div className={cls} {...attrs}>
      {attrs["data-from"] !== undefined && <Typing person={you ? undefined : person} />}
      <div className={s.body}>
        {!you && <div className={s.gutter}>{first && <Avatar person={person} />}</div>}
        <div className={s.content}>
          {first && (
            <p className={s.meta}>
              <span className={s.name}>{person.name}</span>
              <time className={s.time}>{m.time}</time>
            </p>
          )}
          {m.text ? (
            <button
              type="button"
              className={m.big ? s.quote : s.bubble}
              aria-pressed={mine}
              aria-describedby="th-react-hint"
              onClick={() => setMine((v) => !v)}
            >
              {m.text}
            </button>
          ) : null}
          {m.card && (
            <div className={s.cardWrap}>
              <CardFor card={m.card} />
            </div>
          )}
          {reactions.length > 0 && (
            <ul className={s.reactions} aria-label="Reactions">
              {reactions.map((r) => (
                <li
                  key={`${r.icon}-${r.mine}`}
                  className={r.mine ? `${s.react} ${s.mine}` : s.react}
                >
                  <Icon name={r.icon} />
                  <span>{r.count}</span>
                  <span className={s.vh}>
                    {" "}
                    {REACTION_NAMES[r.icon]}
                    {r.mine ? ", including yours" : ""}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function SystemLine({ line }: { line: Line }) {
  if (line.kind === "date") return <p className={s.date}>{line.text}</p>;
  return (
    <p className={s.system}>
      {line.icon && <Icon name={line.icon} />}
      {line.text}
    </p>
  );
}

function Row({ t, first }: { t: Timed; first: boolean }) {
  const { item } = t;
  const attrs: Attrs = {
    "data-at": t.at,
    "data-from": t.typeFrom ?? undefined,
    "data-live": t.at === 0 ? "shown" : "hidden",
  };
  if (item.kind === "msg") return <Message m={item} attrs={attrs} first={first} />;
  let inner: ReactNode;
  let cls = s.line;
  switch (item.kind) {
    case "ad":
      inner = <AdItem />;
      cls = s.fcRow;
      break;
    case "nudge":
      inner = <NudgeItem />;
      cls = s.fcRow;
      break;
    case "terms":
      inner = <TermsItem />;
      cls = s.fcRow;
      break;
    case "move":
      inner = <MoveItem />;
      cls = s.moveRow;
      break;
    default:
      inner = <SystemLine line={item} />;
  }
  return (
    <div
      className={`${s.item} ${cls}`}
      {...attrs}
      data-move={item.kind === "move" ? "" : undefined}
    >
      <div className={s.body}>{inner}</div>
    </div>
  );
}

// The scripted conversation never re-renders after the first paint, so the
// engine's writes to data-live stay put.
const Script = memo(function Script() {
  const rows = TIMED.map((t, i) => {
    const prev = TIMED[i - 1]?.item;
    const first = !(
      prev &&
      prev.kind === "msg" &&
      t.item.kind === "msg" &&
      prev.from === t.item.from &&
      !t.item.big &&
      !prev.big
    );
    return <Row key={t.item.id} t={t} first={first} />;
  });
  return (
    <>
      <div className={s.seg} data-seg="in">
        {rows.slice(0, SPLIT)}
      </div>
      <div className={s.seg} data-seg="out">
        {rows.slice(SPLIT)}
      </div>
    </>
  );
});

interface Extra {
  id: number;
  door: Door;
  who: "you" | "lena";
  state: "typing" | "shown";
}

function ExtraRow({ e, first }: { e: Extra; first: boolean }) {
  const audience = AUDIENCES.find((a) => a.slug === e.door.slug);
  if (e.who === "you") {
    return (
      <div className={`${s.item} ${s.msg} ${s.you} ${s.first}`} data-extra="" data-live="shown">
        <div className={s.body}>
          <div className={s.content}>
            <p className={s.meta}>
              <span className={s.name}>You</span>
              <time className={s.time}>now</time>
            </p>
            <p className={s.bubble}>{e.door.said}</p>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div
      className={`${s.item} ${s.msg} ${s.them} ${first ? s.first : s.cont}`}
      data-extra=""
      data-live={e.state}
    >
      <Typing person={PEOPLE.lena} />
      <div className={s.body}>
        <div className={s.gutter}>
          <Avatar person={PEOPLE.lena} />
        </div>
        <div className={s.content}>
          <p className={s.meta}>
            <span className={s.name}>Lena</span>
            <time className={s.time}>now</time>
          </p>
          <p className={s.bubble}>{e.door.reply}</p>
          {audience && (
            <div className={s.cardWrap}>
              <DoorCard door={e.door} title={audience.door.title} text={audience.door.text} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface Engine {
  refresh: () => void;
}

export function Thread() {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const vpRef = useRef<HTMLDivElement>(null);
  const colRef = useRef<HTMLDivElement>(null);
  const chipsRef = useRef<HTMLFieldSetElement>(null);
  const pinRef = useRef<HTMLAnchorElement>(null);
  const headInRef = useRef<HTMLSpanElement>(null);
  const headOutRef = useRef<HTMLSpanElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const reducedRef = useRef(false);
  const timers = useRef<number[]>([]);
  const nextId = useRef(1);
  const [extras, setExtras] = useState<Extra[]>([]);
  const [sent, setSent] = useState<Door["slug"][]>([]);
  // How far FriendCorp has slid, from the scroll: see DECAY_AT.
  const [decay, setDecay] = useState(0);
  // Whether the group has moved out, for the sky behind.
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    const vp = vpRef.current;
    const col = colRef.current;
    const chips = chipsRef.current;
    if (!root || !track || !vp || !col || !chips) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = mq.matches;
    reducedRef.current = reduced;
    root.dataset.mode = reduced ? "static" : "live";

    const els = Array.from(col.querySelectorAll<HTMLElement>("[data-at]"));
    const at = els.map((e) => Number(e.dataset.at));
    const from = els.map((e) => (e.dataset.from === undefined ? null : Number(e.dataset.from)));
    const states = els.map((e) => (e.dataset.live ?? "hidden") as LiveState);
    const tops = els.map(() => 0);
    const bottoms = els.map(() => 0);
    const typingH = els.map(() => 0);
    const moveEl = col.querySelector<HTMLElement>("[data-move]");
    const pinIndex = TIMED.findIndex((t) => t.item.id === "m27");

    let vpH = 1;
    let scrollable = 1;
    let extraAnchor: number | null = null;
    // How far the quick replies reach above the composer when they wrap.
    let chipsExtra = 0;
    let y = 0;
    let target = 0;
    let raf = 0;
    let pending = 0;
    let lastT = 0;
    let ready = false;
    const flags: Record<string, boolean> = {};

    const setFlag = (name: string, on: boolean) => {
      if (flags[name] === on) return;
      flags[name] = on;
      root.toggleAttribute(`data-${name}`, on);
      if (name === "open") {
        setOpen(on);
        headInRef.current?.setAttribute("aria-hidden", String(on));
        headOutRef.current?.setAttribute("aria-hidden", String(!on));
      }
      if (name === "ended") chips.inert = !on;
      if (name === "pinned" && pinRef.current) pinRef.current.inert = !on;
    };

    const typingBottom = (el: HTMLElement) => {
      const t = el.querySelector<HTMLElement>("[data-typing]");
      return t ? el.offsetTop + t.offsetTop + t.offsetHeight : el.offsetTop + el.offsetHeight;
    };

    const measure = () => {
      vpH = vp.clientHeight;
      scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      for (let i = 0; i < els.length; i++) {
        const el = els[i];
        tops[i] = el.offsetTop;
        bottoms[i] = el.offsetTop + el.offsetHeight;
        typingH[i] = typingBottom(el) - el.offsetTop;
      }
      chipsExtra = Math.max(0, chips.offsetHeight - (chips.parentElement?.offsetHeight ?? 0));
      const ex = col.querySelectorAll<HTMLElement>("[data-extra]");
      const last = ex[ex.length - 1];
      extraAnchor = last
        ? last.dataset.live === "typing"
          ? typingBottom(last)
          : last.offsetTop + last.offsetHeight
        : null;
    };

    const progress = () => {
      const top = track.getBoundingClientRect().top;
      return Math.min(1, Math.max(0, -top / scrollable)) * TOTAL;
    };

    const write = () => {
      col.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
    };

    const frame = (now: number) => {
      const dt = lastT ? Math.min(48, now - lastT) : 16;
      lastT = now;
      y += (target - y) * (1 - Math.exp(-dt / 105));
      if (Math.abs(target - y) < 0.3) y = target;
      write();
      if (y !== target) raf = requestAnimationFrame(frame);
      else {
        raf = 0;
        lastT = 0;
      }
    };

    const update = () => {
      if (reduced) {
        const mid = window.innerHeight * 0.55;
        setFlag("open", !!moveEl && moveEl.getBoundingClientRect().top < mid);
        setFlag("pinned", els[pinIndex] ? els[pinIndex].getBoundingClientRect().top < mid : true);
        setFlag("ended", true);
        setFlag("begun", true);
        if (!ready) {
          ready = true;
          root.toggleAttribute("data-ready", true);
        }
        return;
      }
      const p = progress();
      let last = 0;
      let lastState: LiveState = "shown";
      for (let i = 0; i < els.length; i++) {
        const tf = from[i];
        const st: LiveState = p >= at[i] ? "shown" : tf !== null && p >= tf ? "typing" : "hidden";
        if (st !== states[i]) {
          states[i] = st;
          els[i].dataset.live = st;
        }
        if (st !== "hidden") {
          last = i;
          lastState = st;
        }
      }
      setFlag("open", p >= MOVE_AT);
      setFlag("pinned", p >= PIN_AT);
      setDecay(DECAY_AT.filter((b) => p >= b).length);
      // Narrow screens show FriendCorp's nags in a banner over the chat (from
      // the second one on); the chat fades out above it rather than peek.
      setFlag("ad", p >= DECAY_AT[1] && p < MOVE_AT);
      setFlag("ended", p >= END_AT);
      setFlag("begun", p > 0.3);

      let anchor = lastState === "typing" ? tops[last] + typingH[last] : bottoms[last];
      if (flags.ended && extraAnchor !== null) anchor = Math.max(anchor, extraAnchor);
      // Until the reader scrolls, keep the start of the history in view. At
      // the end, the newest message sits above the quick replies.
      const room = vpH - BOTTOM_GAP - (flags.ended ? chipsExtra : 0);
      target = flags.begun ? Math.min(0, room - anchor) : 0;
      if (!ready) {
        y = target;
        write();
        ready = true;
        root.toggleAttribute("data-ready", true);
      } else if (!raf) raf = requestAnimationFrame(frame);
    };

    // Scroll and resize share one frame; a resize also asks for a measure.
    let needMeasure = false;
    const schedule = () => {
      if (!pending)
        pending = requestAnimationFrame(() => {
          pending = 0;
          if (needMeasure) {
            needMeasure = false;
            measure();
          }
          update();
        });
    };

    const remeasure = () => {
      measure();
      update();
    };

    // Tabbing to a message that hasn't arrived, or has scrolled out of view,
    // moves time to it.
    const scrollToBeat = (b: number) => {
      const top = track.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top + (b / TOTAL) * scrollable + 2, behavior: "instant" });
    };
    const onFocus = (e: FocusEvent) => {
      if (reduced || !(e.target instanceof Element)) return;
      const el = e.target.closest<HTMLElement>("[data-at]");
      if (!el) return;
      const i = els.indexOf(el);
      if (i < 0) return;
      if (progress() < at[i] || tops[i] + y < 0) scrollToBeat(at[i]);
    };

    const onMotion = () => {
      reduced = mq.matches;
      reducedRef.current = reduced;
      root.dataset.mode = reduced ? "static" : "live";
      if (reduced) col.style.transform = "";
      else ready = false;
      remeasure();
    };

    const ro = new ResizeObserver(() => {
      needMeasure = true;
      schedule();
    });
    ro.observe(vp);
    ro.observe(col);
    ro.observe(track);
    ro.observe(chips);

    remeasure();
    engineRef.current = { refresh: remeasure };
    window.addEventListener("scroll", schedule, { passive: true });
    col.addEventListener("focusin", onFocus);
    mq.addEventListener("change", onMotion);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", schedule);
      col.removeEventListener("focusin", onFocus);
      mq.removeEventListener("change", onMotion);
      cancelAnimationFrame(raf);
      cancelAnimationFrame(pending);
      engineRef.current = null;
    };
  }, []);

  // New replies change where the newest message is.
  useEffect(() => {
    if (extras.length) engineRef.current?.refresh();
  }, [extras]);

  useEffect(() => {
    const list = timers.current;
    return () => {
      for (const t of list) window.clearTimeout(t);
    };
  }, []);

  const send = useCallback((door: Door) => {
    setSent((x) => (x.includes(door.slug) ? x : [...x, door.slug]));
    const id = nextId.current;
    nextId.current += 2;
    const fast = reducedRef.current;
    setExtras((x) => [...x, { id, door, who: "you", state: "shown" }]);
    timers.current.push(
      window.setTimeout(
        () => setExtras((x) => [...x, { id: id + 1, door, who: "lena", state: "typing" }]),
        fast ? 0 : 450,
      ),
      window.setTimeout(
        () => setExtras((x) => x.map((e) => (e.id === id + 1 ? { ...e, state: "shown" } : e))),
        fast ? 0 : 1700,
      ),
    );
  }, []);

  return (
    <div ref={rootRef} className={s.root}>
      {/* The page's heading, for screen readers: the header and the chat
          already show the group, so there's no title card in the chat. */}
      <h1 className={s.vh}>Open Social, a proposed standard for groups on atproto</h1>
      <p id="th-react-hint" className={s.vh}>
        Press to react with a heart.
      </p>
      <div ref={trackRef} className={s.track} style={{ "--beats": TOTAL } as CSSProperties}>
        <div className={s.stage}>
          <Sky open={open} />
          <FriendCorpChrome decay={decay} />

          <header className={s.header}>
            <div className={s.headerBg} aria-hidden="true" />
            <div className={s.headerInner}>
              <GroupMark className={s.headMark} />
              <p className={s.titles}>
                <span ref={headInRef} className={s.titleIn}>
                  <span className={s.title}>
                    <span className={s.fcName}>FriendCorp</span>
                    <Dot />
                    No Boys Book Club
                  </span>
                  <span className={s.sub}>{MEMBER_COUNT} members</span>
                </span>
                <span ref={headOutRef} className={s.titleOut} aria-hidden="true">
                  <span className={s.title}>No Boys Book Club</span>
                  <span className={s.sub}>
                    <span className={s.own}>Its own account</span>
                    <Dot />
                    {MEMBER_COUNT} members
                  </span>
                </span>
              </p>
            </div>
          </header>

          <FriendCorpBanner decay={decay} />

          <a ref={pinRef} className={s.pinbar} href="/docs/" inert>
            <Icon name="pin" />
            <span className={s.vh}>Pinned: </span>
            <span className={s.pinText}>Read the standard</span>
            <Icon name="arrow" className={s.pinArrow} />
          </a>

          <div ref={vpRef} className={s.viewport}>
            <div
              ref={colRef}
              className={s.column}
              role="log"
              aria-label="No Boys Book Club group chat"
            >
              <Script />
              <div className={s.extras}>
                {extras.map((e, i) => (
                  <ExtraRow key={e.id} e={e} first={extras[i - 1]?.who !== e.who} />
                ))}
              </div>
            </div>
          </div>

          <div className={s.composer}>
            <div className={s.pill} aria-hidden="true">
              <span className={s.hint}>
                <Icon name="down" /> Scroll to read the chat
              </span>
              <span className={s.phIn}>Write something to the group</span>
              <span className={s.phOut}>Message No Boys Book Club</span>
              <span className={s.boost}>Boost $4.99</span>
              <span className={s.send}>
                <Icon name="send" />
              </span>
            </div>
            <fieldset ref={chipsRef} className={s.chips} inert>
              <legend className={s.vh}>Quick replies</legend>
              {DOORS.map((d) => {
                const done = sent.includes(d.slug);
                return (
                  <button
                    key={d.slug}
                    type="button"
                    className={s.chip}
                    aria-pressed={done}
                    disabled={done}
                    onClick={() => send(d)}
                  >
                    {d.chip}
                  </button>
                );
              })}
            </fieldset>
          </div>
        </div>
      </div>
    </div>
  );
}
