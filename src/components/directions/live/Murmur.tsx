"use client";

// Murmur: a chat app. Deep navy, sky blue, a murmuration of birds in the
// corner. It reads the group's name, picture and members from the group's own
// account, so new members and new roles show up here on their own.

import { type FormEvent, useEffect, useRef, useState } from "react";
import { AppIcon, Emblem, Face, Icon, Scene } from "./art";
import { InviteForm } from "./chrome";
import m from "./murmur.module.css";
import { delay, Gone, Head } from "./shared";
import {
  type ChatLine,
  GROUP,
  goingCount,
  memberTotal,
  person,
  type State,
  useLive,
} from "./store";
import w from "./world.module.css";

// A flock, drawn once.
const BIRDS = Array.from({ length: 140 }, (_, i) => {
  const t = i / 140;
  const a = t * Math.PI * 2.4;
  const r = 120 + 180 * t + 40 * Math.sin(i * 1.7);
  return {
    x: 520 + Math.cos(a) * r * 1.3 + Math.sin(i * 2.3) * 30,
    y: 280 + Math.sin(a) * r * 0.55 + Math.cos(i * 1.1) * 26,
    r: 1.2 + ((i * 7) % 5) * 0.35,
  };
});

export function Murmur() {
  const { state } = useLive();
  return (
    <div className={`${w.world} ${m.world}`}>
      <div className={`${w.bg} ${m.bg}`} aria-hidden="true">
        <svg aria-hidden="true" className={m.flock} viewBox="0 0 1000 600">
          <g className={m.flockG}>
            {BIRDS.map((b) => (
              <circle key={`${b.x}-${b.y}`} cx={b.x} cy={b.y} r={b.r} />
            ))}
          </g>
        </svg>
      </div>
      <div className={w.shell}>
        <Head
          app="murmur"
          leaveClass={m.leave}
          brand={
            <span className={m.brand}>
              <AppIcon app="murmur" size={30} />
              <span className={m.word}>murmur</span>
            </span>
          }
        />
        {state.left.murmur ? (
          <Gone app="murmur" className={m.gone} buttonClass={m.goneButton} />
        ) : (
          <Room />
        )}
      </div>
    </div>
  );
}

function Room() {
  const { state, dispatch } = useLive();
  const [inviting, setInviting] = useState(false);
  const [text, setText] = useState("");
  const list = useRef<HTMLOListElement>(null);
  const members = memberTotal(state);
  const here = 6 + state.people.filter((x) => x.fresh).length;

  const count = state.chat.length;
  useEffect(() => {
    const el = list.current;
    if (count && el) el.scrollTop = el.scrollHeight;
  }, [count]);

  const send = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    dispatch({ type: "say", text });
    setText("");
  };

  return (
    <div className={m.room}>
      <header className={`${m.roomHead} ${w.rise}`} style={delay(0.2)}>
        <Emblem size={48} />
        <div className={m.roomText}>
          <h2>{GROUP.name}</h2>
          <p>
            <b key={members} className={m.bump}>
              {members}
            </b>{" "}
            members · <span className={m.online}>{here} here now</span>
          </p>
        </div>
        <button
          type="button"
          className={m.invite}
          aria-expanded={inviting}
          onClick={() => setInviting((v) => !v)}
        >
          <Icon name={inviting ? "close" : "plus"} size={16} />
          {inviting ? "Close" : "Invite"}
        </button>
      </header>
      {inviting && (
        <InviteForm className={m.inviteForm} autoFocus onDone={() => setInviting(false)} />
      )}
      <p className={`${m.pinned} ${w.rise}`} style={delay(0.3)}>
        <Icon name="pin" size={15} />
        <span>
          Thu 12 Nov · <i>The Overstory</i>, part two
        </span>
        <b key={goingCount(state)} className={m.bump}>
          {goingCount(state)} going
        </b>
      </p>
      <ol ref={list} className={`${m.lines} ${w.rise}`} style={delay(0.38)} aria-label="Messages">
        {state.chat.map((line, i) => (
          <Line key={line.id} line={line} state={state} prev={state.chat[i - 1]} />
        ))}
      </ol>
      <form className={m.compose} onSubmit={send}>
        <label htmlFor="murmur-say" className={m.sr}>
          Message
        </label>
        <input
          id="murmur-say"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Message Riverside Book Club"
          autoComplete="off"
        />
        <button type="submit" disabled={!text.trim()} aria-label="Send">
          <Icon name="send" size={18} />
        </button>
      </form>
    </div>
  );
}

function Line({ line, state, prev }: { line: ChatLine; state: State; prev?: ChatLine }) {
  if (line.kind === "sys") {
    const who = line.by === "group" ? GROUP.name : person(state, line.by)?.name;
    return (
      <li className={m.sys}>
        <span>
          <b>{who}</b> {line.text}
        </span>
        {line.photo !== undefined && (
          <span className={m.photo}>
            <Scene scene={line.photo} />
          </span>
        )}
      </li>
    );
  }
  const p = person(state, line.by);
  if (!p) return null;
  const mine = p.you;
  const same = prev?.kind === "msg" && prev.by === line.by;
  const role = p.role === "member" ? null : p.role === "admin" ? "admin" : "mod";
  return (
    <li className={`${m.msg} ${mine ? m.mine : ""}`} data-same={same || undefined}>
      {!mine && (same ? <span className={m.gap} /> : <Face p={p} size={34} />)}
      <div className={m.bubbleWrap}>
        {!mine && !same && (
          <span className={m.who}>
            {p.name}
            {role && <span className={m.role}>{role}</span>}
            <span className={m.time}>{line.time}</span>
          </span>
        )}
        <span className={m.bubble}>{line.text}</span>
      </div>
    </li>
  );
}
