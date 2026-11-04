"use client";

import { useEffect, useRef, useState } from "react";
import g from "./samegroup.module.css";

// One group, drawn by six different apps. The record on the left is the
// group; each app draws it its own way. Change the record and every one of
// them changes with it.

const SLOTS = [
  { day: "Thursday", short: "Thu", big: "7", ampm: "pm", place: "Room B" },
  { day: "Friday", short: "Fri", big: "6:30", ampm: "pm", place: "the café" },
  { day: "Saturday", short: "Sat", big: "10", ampm: "am", place: "Riverside Park" },
] as const;

type Slot = (typeof SLOTS)[number];

interface Data {
  name: string;
  members: number;
  slot: Slot;
}

function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join("") || "G"
  );
}

/** A value that flashes when it changes, like fresh ink. */
function Ink({ v }: { v: string | number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const prev = useRef(v);
  useEffect(() => {
    if (prev.current === v) return;
    prev.current = v;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    ref.current?.animate(
      [
        {
          backgroundColor: "rgb(255 72 176 / 0.55)",
          boxShadow: "0 0 0 3px rgb(255 72 176 / 0.55)",
        },
        { backgroundColor: "rgb(255 72 176 / 0)", boxShadow: "0 0 0 3px rgb(255 72 176 / 0)" },
      ],
      { duration: 1100, easing: "ease-out" },
    );
  }, [v]);
  return (
    <span ref={ref} className={g.ink}>
      {v}
    </span>
  );
}

function Zine({ name, members, slot }: Data) {
  return (
    <article className={g.zine}>
      <span className={g.staple} />
      <p className={g.zineLabel}>
        <Ink v={name} />
      </p>
      <p className={g.zineBig}>
        we are{" "}
        <span className={g.circled}>
          <Ink v={members} />
          <svg viewBox="0 0 100 50" aria-hidden="true" preserveAspectRatio="none">
            <path d="M8 26 C 6 8 60 2 88 12 C 102 18 96 40 60 45 C 30 49 4 42 10 22 C 14 12 30 8 44 7" />
          </svg>
        </span>{" "}
        now.
      </p>
      <p>
        next meeting: <Ink v={`${slot.day.toLowerCase()}, ${slot.big} ${slot.ampm}`} />,{" "}
        <Ink v={slot.place.toLowerCase()} />.
      </p>
      <p className={g.zineAside}>bring the book. or don&apos;t.</p>
    </article>
  );
}

function AppCard({ name, members, slot }: Data) {
  return (
    <article className={g.app}>
      <div className={g.appCover}>
        <span className={g.appAvatar}>
          <Ink v={initials(name)} />
        </span>
      </div>
      <div className={g.appBody}>
        <h3>
          <Ink v={name} />
        </h3>
        <p className={g.appMeta}>
          <span className={g.faces} aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
          <Ink v={members} /> members
        </p>
        <p className={g.appEvent}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <rect x="2" y="3" width="12" height="11" rx="2.5" />
            <path d="M2 6.5h12M5.5 1.5v3M10.5 1.5v3" />
          </svg>
          <Ink v={`${slot.short}, ${slot.big}:00 ${slot.ampm}`.replace(":30:00", ":30")} />
          <span className={g.dot}>·</span>
          <Ink v={slot.place} />
        </p>
        <span className={g.appBtn}>Going</span>
      </div>
    </article>
  );
}

function Chat({ name, members, slot }: Data) {
  return (
    <article className={g.chat}>
      <header className={g.chatHead}>
        <span className={g.chatAvatar}>{initials(name)}</span>
        <span>
          <b>
            <Ink v={name} />
          </b>
          <small>
            <Ink v={members} /> members
          </small>
        </span>
      </header>
      <p className={g.chatPin}>
        Pinned · <Ink v={`${slot.short} ${slot.big} ${slot.ampm}, ${slot.place}`} />
      </p>
      <div className={g.chatLog}>
        <p className={g.bubbleIn}>
          <b>Maya</b>
          See you <Ink v={slot.day} /> at <Ink v={`${slot.big} ${slot.ampm}`} />. Chapter nine to
          the end.
        </p>
        <p className={g.bubbleOut}>I&apos;ll bring snacks</p>
        <p className={g.bubbleIn}>
          <b>Sam</b>
          me too
        </p>
      </div>
    </article>
  );
}

function Classified({ name, members, slot }: Data) {
  return (
    <article className={g.paper}>
      <p className={g.paperHead}>
        <span>Clubs &amp; Societies</span>
        <span>B7</span>
      </p>
      <div className={g.paperCols}>
        <div className={g.paperFill} aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
        <div className={g.ad}>
          <h3>
            <Ink v={name} />
          </h3>
          <p>
            <Ink v={members} /> members and room for more. Meets <Ink v={`${slot.day}s`} />,{" "}
            <Ink v={`${slot.big} ${slot.ampm}`} />, <Ink v={slot.place} />. All welcome. Ask for
            Maya.
          </p>
        </div>
      </div>
    </article>
  );
}

const FLOWER = (() => {
  const pts: string[] = [];
  const n = 9;
  for (let k = 0; k < n; k++) {
    const t0 = (Math.PI * 2 * k) / n - Math.PI / 2;
    const t1 = (Math.PI * 2 * (k + 0.5)) / n - Math.PI / 2;
    const t2 = (Math.PI * 2 * (k + 1)) / n - Math.PI / 2;
    const p = (t: number, r: number) =>
      `${(Math.cos(t) * r).toFixed(1)} ${(Math.sin(t) * r).toFixed(1)}`;
    if (k === 0) pts.push(`M${p(t0, 84)}`);
    pts.push(`Q${p(t1, 112)} ${p(t2, 84)}`);
  }
  return `${pts.join(" ")} Z`;
})();

function Sticker({ name, members, slot }: Data) {
  return (
    <article className={g.stick}>
      <svg viewBox="-120 -120 240 240" aria-hidden="true">
        <path d={FLOWER} fill="#fbf7ee" stroke="#fbf7ee" strokeWidth="16" strokeLinejoin="round" />
        <path d={FLOWER} fill="#ffc72c" />
        <circle r="66" fill="none" stroke="#ff48b0" strokeWidth="2.5" strokeDasharray="2 6" />
      </svg>
      <div className={g.stickText}>
        <span className={g.stickName}>
          <Ink v={name} />
        </span>
        <span className={g.stickNum}>
          <Ink v={members} /> strong
        </span>
        <span className={g.stickWhen}>
          <Ink v={`${slot.short} ${slot.big} ${slot.ampm}`} />
        </span>
      </div>
    </article>
  );
}

function Calendar({ name, members, slot }: Data) {
  return (
    <article className={g.cal}>
      <span className={g.calRings} aria-hidden="true">
        <i />
        <i />
      </span>
      <p className={g.calDay}>
        <Ink v={slot.day} />
      </p>
      <p className={g.calBig}>
        <Ink v={slot.big} />
        <small>{slot.ampm}</small>
      </p>
      <p className={g.calName}>
        <Ink v={name} />
      </p>
      <p className={g.calMeta}>
        <Ink v={slot.place} /> · <Ink v={members} /> invited
      </p>
    </article>
  );
}

const APPS = [
  { key: "zine", label: "in a zine maker", View: Zine },
  { key: "app", label: "in a group app", View: AppCard },
  { key: "chat", label: "in a chat app", View: Chat },
  { key: "paper", label: "in the local paper", View: Classified },
  { key: "sticker", label: "in a sticker app", View: Sticker },
  { key: "cal", label: "in a calendar", View: Calendar },
];

export function SameGroup() {
  const [name, setName] = useState("Riverside Book Club");
  const [members, setMembers] = useState(214);
  const [slotIndex, setSlotIndex] = useState(0);
  const data: Data = { name: name.trim() || "Your group", members, slot: SLOTS[slotIndex] };

  return (
    <section className={g.section} aria-labelledby="commons-same">
      <div className={g.inner}>
        <div className={g.side}>
          <h2 id="commons-same" className={g.title}>
            Same group,
            <br /> every app.
          </h2>
          <p className={g.lede}>
            The group is one record on the open network. Each app draws it its own way. The people
            and the plans stay put.
          </p>

          <form className={g.record} onSubmit={(e) => e.preventDefault()}>
            <p className={g.recordHead}>
              <span>The group record</span>
              <span>group.opensocial</span>
            </p>
            <label className={g.row}>
              <span className={g.key}>Name</span>
              <input
                className={g.input}
                value={name}
                maxLength={30}
                spellCheck={false}
                onChange={(e) => {
                  setName(e.target.value);
                }}
              />
            </label>
            <div className={g.row}>
              <span className={g.key}>Members</span>
              <output className={g.val}>{members}</output>
              <button
                type="button"
                className={g.btn}
                onClick={() => {
                  setMembers((m) => m + 1);
                }}
              >
                Someone joins
              </button>
            </div>
            <div className={g.row}>
              <span className={g.key}>Next</span>
              <output className={g.val}>
                {data.slot.short} {data.slot.big} {data.slot.ampm}
              </output>
              <button
                type="button"
                className={g.btn}
                onClick={() => {
                  setSlotIndex((i) => (i + 1) % SLOTS.length);
                }}
              >
                Move it
              </button>
            </div>
            <div className={g.row}>
              <span className={g.key}>Host</span>
              <output className={g.val}>Maya</output>
            </div>
            <p className={g.recordNote}>Change the record. Every app on the right keeps up.</p>
          </form>
        </div>

        <ul className={g.cards}>
          {APPS.map(({ key, label, View }) => (
            <li key={key} className={g.card} data-app={key}>
              <figure>
                <View {...data} />
                <figcaption>{label}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
