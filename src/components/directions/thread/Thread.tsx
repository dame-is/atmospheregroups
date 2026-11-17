"use client";

// Direction "Thread": the landing page is a group chat, and it plays on its
// own. Overdue Book Club starts inside FriendCorp, which doesn't support the
// standard, so nothing comes out with it: the club starts over as a group
// with an account of its own, for what should be the last time, and carries
// on under open sky in whatever apps its members pick. Sketch copy, for Dame
// to rewrite.
//
// How it moves: messages arrive on a clock (see script.ts), with typing
// bubbles first, like watching a real group chat. The chat is a plain
// scrolling list: it keeps the newest message in view, and if you scroll
// back up to reread, it leaves you there and offers a way back down. Skip
// shows the rest at once; Replay starts over. The clock waits while the tab
// is hidden. With reduced motion, the whole conversation is there from the
// start, to scroll through.
//
// The reader watches from start to finish, and nobody in the chat turns to
// them. The ways further into the site are links the members share with each
// other: the standard, pinned, and at the end a page for each audience.
//
// Where a chat app has a box to write in, this has the guide: the page's own
// line to the reader, saying what's going on and what there is to do. While
// the chat plays that's Pause, how far along it is, and Skip. When it's over,
// the conversation dims behind the pages Lena shared, so those are what's
// left to look at, and the guide says to pick one. Scrolling back up brings
// the conversation back to full strength.

import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { CardFor } from "./cards";
import { AdItem, FriendCorpBanner, FriendCorpChrome, MoveItem, Sky, TermsItem } from "./chrome";
import { Avatar, Dot, GroupMark, Icon } from "./parts";
import {
  DECAY_SHARES,
  JOINED_COUNT,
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

const GROUP_NAME = "Overdue Book Club";

const TIMED = timeline(SCRIPT);
const atOf = (id: string) => TIMED.find((t) => t.item.id === id)?.at ?? 0;
const MOVE_AT = atOf("move");
const PIN_AT = atOf("m13");
// When the header starts counting the new group's members: once Priya has
// said how many have joined.
const JOINED_AT = atOf("m8");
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
// What the guide says once the chat is over. Draft, for Dame to rewrite.
const PICK = "Pick the page that fits you.";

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
              className={s.bubble}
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

export function Thread() {
  const vpRef = useRef<HTMLDivElement>(null);
  const colRef = useRef<HTMLDivElement>(null);
  // Whether the chat keeps the newest message in view, and where it was
  // scrolled last, to tell the reader scrolling up from the chat scrolling
  // itself down.
  const follow = useRef(true);
  const lastTop = useRef(0);

  // Seconds into the conversation.
  const [now, setNow] = useState(0);
  const [calm, setCalm] = useState(false);
  const [paused, setPaused] = useState(false);
  const [unread, setUnread] = useState(false);
  // Whether the reader is at the newest message, or has scrolled back up.
  const [atEnd, setAtEnd] = useState(true);
  // How long is left of the wait the clock is in, kept across a pause.
  const rest = useRef<{ now: number; left: number } | null>(null);
  // With reduced motion the conversation is all there from the start, and
  // where you've scrolled to says whether the group has moved out yet.
  const [scrolledOpen, setScrolledOpen] = useState(false);

  const ended = now >= END;
  const open = calm ? scrolledOpen : now >= MOVE_AT;
  const pinned = !calm && now >= PIN_AT;
  const joined = calm ? scrolledOpen : now >= JOINED_AT;
  // The end: the conversation steps back behind the pages Lena shared.
  const focus = !calm && ended && atEnd;
  const decay = open ? 0 : DECAY_AT.filter((b) => now >= b).length;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const set = () => {
      setCalm(mq.matches);
      if (mq.matches) {
        follow.current = false;
        setAtEnd(false);
        setNow(END);
      }
    };
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);

  // The clock: sleep until the next thing happens, and wait while the tab is
  // hidden or the reader has paused.
  useEffect(() => {
    if (calm || paused) return;
    const next = EVENTS.find((x) => x > now);
    if (next === undefined) return;
    let left =
      rest.current?.now === now ? rest.current.left : (next - now + (now === 0 ? LEAD : 0)) * 1000;
    let from = 0;
    let timer = 0;
    let running = false;
    const run = () => {
      from = performance.now();
      running = true;
      timer = window.setTimeout(() => setNow(next), Math.max(0, left));
    };
    const stop = () => {
      if (!running) return;
      window.clearTimeout(timer);
      left -= performance.now() - from;
      running = false;
    };
    const onVisibility = () => {
      if (document.hidden) stop();
      else run();
    };
    if (!document.hidden) run();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop();
      rest.current = { now, left };
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [now, calm, paused]);

  // Something new arrived: keep it in view, unless the reader has scrolled
  // back up, in which case say so instead.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the chat grows
  useLayoutEffect(() => {
    const vp = vpRef.current;
    if (!vp || calm) return;
    if (follow.current) vp.scrollTo({ top: vp.scrollHeight, behavior: "smooth" });
    else if (vp.scrollHeight - vp.scrollTop - vp.clientHeight > NEAR) setUnread(true);
  }, [now, calm]);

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
    setAtEnd(calm ? gap < NEAR : follow.current);
    if (calm) {
      const move = vp.querySelector("[data-move]");
      const mid = vp.getBoundingClientRect().top + vp.clientHeight * 0.55;
      setScrolledOpen(!!move && move.getBoundingClientRect().top < mid);
    }
  };

  const toBottom = () => {
    follow.current = true;
    setUnread(false);
    setAtEnd(true);
    vpRef.current?.scrollTo({
      top: vpRef.current.scrollHeight,
      behavior: calm ? "instant" : "smooth",
    });
  };

  const skip = () => {
    follow.current = true;
    setPaused(false);
    setAtEnd(true);
    setNow(END);
  };

  const replay = () => {
    follow.current = true;
    lastTop.current = 0;
    setPaused(false);
    setUnread(false);
    setAtEnd(true);
    setNow(0);
    vpRef.current?.scrollTo({ top: 0, behavior: "instant" });
  };

  const flag = (on: boolean) => (on ? "" : undefined);

  return (
    <div
      className={s.root}
      data-mode={calm ? "static" : "live"}
      data-open={flag(open)}
      data-pinned={flag(pinned)}
      data-focus={flag(focus)}
      data-paused={flag(paused)}
      data-ad={flag(!calm && decay >= 2)}
    >
      {/* The page's heading, for screen readers: the header and the chat
          already show the group, so there's no title card in the chat. */}
      <h1 className={s.vh}>Atmospheric Groups, a proposed standard for groups on atproto</h1>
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
                  {joined && (
                    <>
                      <Dot />
                      {JOINED_COUNT} members
                    </>
                  )}
                </span>
              </span>
            </p>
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

        {/* The guide. The button on its right is one button throughout, so
            it keeps the keyboard's place when Skip turns into Replay. */}
        <div className={s.dock}>
          <div className={s.guide}>
            {calm ? (
              <p className={s.guideText} role="status">
                {atEnd ? PICK : "Scroll to read the chat."}
              </p>
            ) : ended ? (
              <p className={s.guideText} role="status">
                {PICK}
              </p>
            ) : (
              <>
                <button
                  type="button"
                  className={s.playBtn}
                  aria-label={paused ? "Play" : "Pause"}
                  onClick={() => setPaused((v) => !v)}
                >
                  <Icon name={paused ? "resume" : "pause"} />
                </button>
                <span className={s.track} aria-hidden="true">
                  <span className={s.fill} style={{ transform: `scaleX(${now / END})` }} />
                </span>
              </>
            )}
            {calm ? (
              !atEnd && (
                <button type="button" className={s.control} onClick={toBottom}>
                  Go to the end
                  <Icon name="down" />
                </button>
              )
            ) : (
              <button type="button" className={s.control} onClick={ended ? replay : skip}>
                {ended ? (
                  <>
                    <Icon name="replay" />
                    Replay
                  </>
                ) : (
                  <>
                    Skip
                    <Icon name="skip" />
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
