"use client";

// Direction "Thread": the landing page is a group chat, and it plays on its
// own. Night Owls Book Club starts inside FriendCorp, gets its own account,
// and carries on under open sky, in whatever apps its members pick. Sketch
// copy, for Dame to rewrite.
//
// How it moves: messages arrive on a clock (see script.ts), with typing
// bubbles first, like watching a real group chat. The chat is a plain
// scrolling list: it keeps the newest message in view, and if you scroll
// back up to reread, it leaves you there and offers a way back down. Skip
// shows the rest at once; Replay starts over. The clock waits while the tab
// is hidden. With reduced motion, the whole conversation is there from the
// start, to scroll through.

import {
  type CSSProperties,
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { AUDIENCES } from "@/content/audiences";
import { CardFor, DoorCard } from "./cards";
import { AdItem, FriendCorpBanner, FriendCorpChrome, MoveItem, Sky, TermsItem } from "./chrome";
import { Avatar, Dot, GroupMark, Icon } from "./parts";
import {
  DECAY_SHARES,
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

const GROUP_NAME = "Night Owls Book Club";

const TIMED = timeline(SCRIPT);
const atOf = (id: string) => TIMED.find((t) => t.item.id === id)?.at ?? 0;
const MOVE_AT = atOf("move");
const PIN_AT = atOf("m13");
const END = TIMED[TIMED.length - 1].at;
const SPLIT = TIMED.findIndex((t) => t.item.id === "move");
const DECAY_AT = DECAY_SHARES.map((f) => f * MOVE_AT);
// Every moment something changes, in order: the clock sleeps between them.
const EVENTS = [...new Set([...TIMED.flatMap((t) => [t.start, t.at]), ...DECAY_AT])]
  .filter((x) => x > 0)
  .sort((a, b) => a - b);
// A beat before the conversation starts moving, once the page is up.
const LEAD = 0.8;
// Closer than this to the bottom, in px, counts as at the bottom.
const NEAR = 48;

const REACTION_NAMES: Record<ReactionIcon, string> = {
  heart: "heart",
  smile: "laugh",
  sad: "sad",
  sun: "sun",
};

type Live = "typing" | "shown";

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
    <div className={s.typing} aria-hidden="true">
      {person && <Avatar person={person} />}
      <span className={s.dots}>
        <i />
        <i />
        <i />
      </span>
    </div>
  );
}

function Message({ m, live, first }: { m: Msg; live: Live; first: boolean }) {
  const person = PEOPLE[m.from];
  const you = m.from === "you";
  const [mine, setMine] = useState(false);
  const reactions = withMine(m.reactions ?? [], mine);
  const cls = [s.item, s.msg, you ? s.you : s.them, first ? s.first : s.cont, m.big ? s.big : ""]
    .filter(Boolean)
    .join(" ");
  if (live === "typing") {
    return (
      <div className={cls} data-live="typing">
        <Typing person={you ? undefined : person} />
      </div>
    );
  }
  return (
    <div className={cls} data-live="shown">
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

function Row({ t, live, first }: { t: Timed; live: Live; first: boolean }) {
  const { item } = t;
  if (item.kind === "msg") return <Message m={item} live={live} first={first} />;
  let inner: ReactNode;
  let cls = s.line;
  switch (item.kind) {
    case "ad":
      inner = <AdItem />;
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
      data-live="shown"
      data-move={item.kind === "move" ? "" : undefined}
    >
      <div className={s.body}>{inner}</div>
    </div>
  );
}

// The conversation so far: what has arrived, and who's typing.
function Script({ now }: { now: number }) {
  const rows: ReactNode[] = [];
  TIMED.forEach((t, i) => {
    if (t.start > now) return;
    const prev = TIMED[i - 1]?.item;
    const first = !(
      prev &&
      prev.kind === "msg" &&
      t.item.kind === "msg" &&
      prev.from === t.item.from &&
      !t.item.big &&
      !prev.big
    );
    rows.push(<Row key={t.item.id} t={t} live={t.at > now ? "typing" : "shown"} first={first} />);
  });
  return (
    <>
      <div className={s.seg} data-seg="in">
        {rows.slice(0, SPLIT)}
      </div>
      {rows.length > SPLIT && (
        <div className={s.seg} data-seg="out">
          {rows.slice(SPLIT)}
        </div>
      )}
    </>
  );
}

interface Extra {
  id: number;
  door: Door;
  who: "you" | "lena";
  state: Live;
}

function ExtraRow({ e, first }: { e: Extra; first: boolean }) {
  const audience = AUDIENCES.find((a) => a.slug === e.door.slug);
  if (e.who === "you") {
    return (
      <div className={`${s.item} ${s.msg} ${s.you} ${s.first}`} data-live="shown">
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
  const cls = `${s.item} ${s.msg} ${s.them} ${first ? s.first : s.cont}`;
  if (e.state === "typing") {
    return (
      <div className={cls} data-live="typing">
        <Typing person={PEOPLE.lena} />
      </div>
    );
  }
  return (
    <div className={cls} data-live="shown">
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

export function Thread() {
  const rootRef = useRef<HTMLDivElement>(null);
  const vpRef = useRef<HTMLDivElement>(null);
  const colRef = useRef<HTMLDivElement>(null);
  const chipsRef = useRef<HTMLFieldSetElement>(null);
  const timers = useRef<number[]>([]);
  const nextId = useRef(1);
  // Whether the chat keeps the newest message in view, and where it was
  // scrolled last, to tell the reader scrolling up from the chat scrolling
  // itself down.
  const follow = useRef(true);
  const lastTop = useRef(0);

  // Seconds into the conversation.
  const [now, setNow] = useState(0);
  const [calm, setCalm] = useState(false);
  const [extras, setExtras] = useState<Extra[]>([]);
  const [sent, setSent] = useState<Door["slug"][]>([]);
  const [unread, setUnread] = useState(false);
  // With reduced motion the conversation is all there from the start, and
  // where you've scrolled to says whether the group has moved out yet.
  const [scrolledOpen, setScrolledOpen] = useState(false);

  const ended = now >= END;
  const open = calm ? scrolledOpen : now >= MOVE_AT;
  const pinned = !calm && now >= PIN_AT;
  const decay = open ? 0 : DECAY_AT.filter((b) => now >= b).length;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const set = () => {
      setCalm(mq.matches);
      if (mq.matches) {
        follow.current = false;
        setNow(END);
      }
    };
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);

  // The clock: sleep until the next thing happens, and wait while the tab is
  // hidden.
  useEffect(() => {
    if (calm) return;
    const next = EVENTS.find((x) => x > now);
    if (next === undefined) return;
    let left = (next - now + (now === 0 ? LEAD : 0)) * 1000;
    let from = 0;
    let timer = 0;
    const run = () => {
      from = performance.now();
      timer = window.setTimeout(() => setNow(next), Math.max(0, left));
    };
    const onVisibility = () => {
      window.clearTimeout(timer);
      if (document.hidden) left -= performance.now() - from;
      else run();
    };
    if (!document.hidden) run();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [now, calm]);

  // Something new arrived: keep it in view, unless the reader has scrolled
  // back up, in which case say so instead.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the chat grows
  useLayoutEffect(() => {
    const vp = vpRef.current;
    if (!vp || calm) return;
    if (follow.current) vp.scrollTo({ top: vp.scrollHeight, behavior: "smooth" });
    else if (vp.scrollHeight - vp.scrollTop - vp.clientHeight > NEAR) setUnread(true);
  }, [now, extras, calm]);

  // The chat's height also changes as fonts load and cards settle: stay at
  // the bottom through that.
  useEffect(() => {
    const vp = vpRef.current;
    const col = colRef.current;
    if (!vp || !col) return;
    const ro = new ResizeObserver(() => {
      if (follow.current) vp.scrollTo({ top: vp.scrollHeight, behavior: "smooth" });
    });
    ro.observe(col);
    return () => ro.disconnect();
  }, []);

  // Where the quick replies wrap onto a second row, keep the newest message
  // above them.
  useEffect(() => {
    const chips = chipsRef.current;
    const root = rootRef.current;
    if (!chips || !root) return;
    const ro = new ResizeObserver(() => {
      const extra = Math.max(0, chips.offsetHeight - (chips.parentElement?.offsetHeight ?? 0));
      root.style.setProperty("--chips-extra", `${extra}px`);
    });
    ro.observe(chips);
    return () => ro.disconnect();
  }, []);

  const onScroll = () => {
    const vp = vpRef.current;
    if (!vp) return;
    const gap = vp.scrollHeight - vp.scrollTop - vp.clientHeight;
    if (gap < NEAR) {
      follow.current = true;
      setUnread(false);
    } else if (vp.scrollTop < lastTop.current - 2) {
      // Only the reader scrolls up; the chat only ever scrolls itself down.
      follow.current = false;
    }
    lastTop.current = vp.scrollTop;
    if (calm) {
      const move = vp.querySelector("[data-move]");
      const mid = vp.getBoundingClientRect().top + vp.clientHeight * 0.55;
      setScrolledOpen(!!move && move.getBoundingClientRect().top < mid);
    }
  };

  const toBottom = () => {
    follow.current = true;
    setUnread(false);
    vpRef.current?.scrollTo({ top: vpRef.current.scrollHeight, behavior: "smooth" });
  };

  const skip = () => {
    follow.current = true;
    setNow(END);
  };

  const replay = () => {
    for (const t of timers.current) window.clearTimeout(t);
    timers.current = [];
    follow.current = true;
    lastTop.current = 0;
    setExtras([]);
    setSent([]);
    setUnread(false);
    setNow(0);
    vpRef.current?.scrollTo({ top: 0, behavior: "instant" });
  };

  useEffect(() => {
    const list = timers.current;
    return () => {
      for (const t of list) window.clearTimeout(t);
    };
  }, []);

  const send = useCallback(
    (door: Door) => {
      setSent((x) => (x.includes(door.slug) ? x : [...x, door.slug]));
      const id = nextId.current;
      nextId.current += 2;
      follow.current = true;
      setExtras((x) => [...x, { id, door, who: "you", state: "shown" }]);
      timers.current.push(
        window.setTimeout(
          () => setExtras((x) => [...x, { id: id + 1, door, who: "lena", state: "typing" }]),
          calm ? 0 : 450,
        ),
        window.setTimeout(
          () => setExtras((x) => x.map((e) => (e.id === id + 1 ? { ...e, state: "shown" } : e))),
          calm ? 0 : 1700,
        ),
      );
    },
    [calm],
  );

  const flag = (on: boolean) => (on ? "" : undefined);

  return (
    <div
      ref={rootRef}
      className={s.root}
      data-mode={calm ? "static" : "live"}
      data-open={flag(open)}
      data-pinned={flag(pinned)}
      data-ended={flag(ended)}
      data-ad={flag(!calm && decay >= 2)}
      style={{ "--chips-extra": "0px" } as CSSProperties}
    >
      {/* The page's heading, for screen readers: the header and the chat
          already show the group, so there's no title card in the chat. */}
      <h1 className={s.vh}>Open Social, a proposed standard for groups on atproto</h1>
      <p id="th-react-hint" className={s.vh}>
        Press to react with a heart.
      </p>
      <div className={s.stage}>
        <Sky open={open} />
        <FriendCorpChrome decay={decay} />

        <header className={s.header}>
          <div className={s.headerBg} aria-hidden="true" />
          <div className={s.headerInner}>
            <GroupMark className={s.headMark} />
            <p className={s.titles}>
              <span className={s.titleIn} aria-hidden={open}>
                <span className={s.title}>
                  <span className={s.fcName}>FriendCorp</span>
                  <Dot />
                  {GROUP_NAME}
                </span>
                <span className={s.sub}>{MEMBER_COUNT} members</span>
              </span>
              <span className={s.titleOut} aria-hidden={!open}>
                <span className={s.title}>{GROUP_NAME}</span>
                <span className={s.sub}>
                  <span className={s.own}>Its own account</span>
                  <Dot />
                  {MEMBER_COUNT} members
                </span>
              </span>
            </p>
            {!calm &&
              (ended ? (
                <button type="button" className={s.control} onClick={replay}>
                  <Icon name="replay" />
                  Replay
                </button>
              ) : (
                <button type="button" className={s.control} onClick={skip}>
                  Skip
                  <Icon name="skip" />
                </button>
              ))}
          </div>
        </header>

        <FriendCorpBanner decay={decay} />

        <a className={s.pinbar} href="/docs/" inert={!pinned}>
          <Icon name="pin" />
          <span className={s.vh}>Pinned: </span>
          <span className={s.pinText}>Read the standard</span>
          <Icon name="arrow" className={s.pinArrow} />
        </a>

        <div ref={vpRef} className={s.viewport} onScroll={onScroll}>
          <div ref={colRef} className={s.column} role="log" aria-label={`${GROUP_NAME} group chat`}>
            <Script now={now} />
            <div className={s.extras}>
              {extras.map((e, i) => (
                <ExtraRow key={e.id} e={e} first={extras[i - 1]?.who !== e.who} />
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          className={s.unread}
          data-on={flag(unread)}
          inert={!unread}
          onClick={toBottom}
        >
          New messages
          <Icon name="down" />
        </button>

        <div className={s.composer}>
          <div className={s.pill} aria-hidden="true">
            <span className={s.phIn}>Write something to the group</span>
            <span className={s.phOut}>Message {GROUP_NAME}</span>
            <span className={s.boost}>Boost $4.99</span>
            <span className={s.send}>
              <Icon name="send" />
            </span>
          </div>
          <fieldset ref={chipsRef} className={s.chips} inert={!ended}>
            <legend className={s.vh}>Quick replies</legend>
            {DOORS.map((d) => {
              const picked = sent.includes(d.slug);
              return (
                <button
                  key={d.slug}
                  type="button"
                  className={s.chip}
                  aria-pressed={picked}
                  disabled={picked}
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
  );
}
