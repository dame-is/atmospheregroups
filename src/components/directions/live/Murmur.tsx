"use client";

// Murmur: a chat app. Deep navy and sky blue, a list of chats on the left and
// the open one on the right, like most chat apps on a computer. It reads the
// group's name, picture and members from the group's own account, so new
// members and new roles show up here on their own. On screen: the group's
// chat, a few messages, and a way to invite someone.

import { type FormEvent, useEffect, useRef, useState } from "react";
import { AppIcon, Face, Icon, Scene } from "./art";
import { BookClubPicture, GroupAvatar } from "./avatar";
import { InviteForm } from "./chrome";
import { useCue } from "./guide";
import m from "./murmur.module.css";
import { delay, Gone, Head } from "./shared";
import { type ChatLine, GROUP, memberTotal, person, type State, useLive } from "./store";
import w from "./world.module.css";

// The other chats in the list. They're only there to make it look like a chat
// app; they don't open.
const OTHER_CHATS = [
  { name: "Sam's Game Night", last: "Who's bringing snacks?", color: "#e8a400", time: "Tue" },
  { name: "Mara Ellison", last: "See you Thursday!", color: "#ff7a59", time: "Mon" },
  { name: "Austin Run Club", last: "Saturday, 7 am at the bridge", color: "#2fae6b", time: "Sun" },
  { name: "Ada Lindqvist", last: "Thanks for the book", color: "#16b3a4", time: "Fri" },
];

export function Murmur() {
  const { state } = useLive();
  return (
    <div className={`${w.world} ${m.world}`}>
      <div className={w.shell}>
        <Head
          app="murmur"
          leaveClass={m.leave}
          search="Search chats"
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
          <div className={`${m.app} ${w.rise}`} style={delay(0.15)}>
            <Chats />
            <Room />
          </div>
        )}
      </div>
    </div>
  );
}

function Chats() {
  const { state } = useLive();
  const last = state.chat.at(-1);
  const lastText = last
    ? last.kind === "sys"
      ? `${last.by === "you" ? "You" : (person(state, last.by)?.name.split(" ")[0] ?? GROUP.name)} ${last.text}`
      : last.text
    : "";
  return (
    <aside className={m.chats} aria-hidden="true">
      <p className={m.chatsHead}>Chats</p>
      <ul>
        <li data-on="">
          <span className={m.chatPic}>
            <BookClubPicture />
          </span>
          <span className={m.chatText}>
            <b>{GROUP.name}</b>
            <small>{lastText}</small>
          </span>
          <span className={m.chatTime}>{last?.time}</span>
        </li>
        {OTHER_CHATS.map((c) => (
          <li key={c.name}>
            <span className={m.chatPic} style={{ background: c.color }}>
              {c.name[0]}
            </span>
            <span className={m.chatText}>
              <b>{c.name}</b>
              <small>{c.last}</small>
            </span>
            <span className={m.chatTime}>{c.time}</span>
          </li>
        ))}
      </ul>
    </aside>
  );
}

function Room() {
  const { state, dispatch } = useLive();
  const [inviting, setInviting] = useState(false);
  const [text, setText] = useState("");
  const list = useRef<HTMLOListElement>(null);
  const members = memberTotal(state);
  const cued = useCue("invite");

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
      <header className={m.roomHead}>
        <GroupAvatar size={42} crop="circle" />
        <div className={m.roomText}>
          <h2>{GROUP.name}</h2>
          <p>
            <b key={members} className={m.bump}>
              {members}
            </b>{" "}
            members
          </p>
        </div>
        <button
          type="button"
          className={m.invite}
          aria-expanded={inviting}
          data-cue={(cued && !inviting) || undefined}
          onClick={() => setInviting((v) => !v)}
        >
          <Icon name={inviting ? "close" : "plus"} size={16} />
          {inviting ? "Close" : "Invite"}
        </button>
      </header>
      {inviting && (
        <InviteForm className={m.inviteForm} autoFocus onDone={() => setInviting(false)} />
      )}
      <ol ref={list} className={m.lines} aria-label="Messages">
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
          placeholder={`Message ${GROUP.name}`}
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
  const role = p.role === "member" ? null : p.role === "admin" ? "Admin" : "Mod";
  return (
    <li className={`${m.msg} ${mine ? m.mine : ""}`} data-same={same || undefined}>
      {!mine && (same ? <span className={m.gap} /> : <Face p={p} size={30} />)}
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
