"use client";

// Six tiles, five apps and the group's home. Each one is drawn as if a
// different team made it, and each reads the same group from the store.

import { type CSSProperties, type FormEvent, useEffect, useRef, useState } from "react";
import a from "./apps.module.css";
import { Avatar, GroupMark, Icon, Num, PhotoArt } from "./bits";
import {
  GROUP,
  HOSTS,
  hostOf,
  memberTotal,
  type Person,
  type Role,
  roleCounts,
  type State,
  SUGGESTED,
  useLive,
} from "./store";
import { Tile } from "./Tile";

function byId(state: State, id?: string) {
  return state.people.find((p) => p.id === id);
}

/* Gather: the member list. ------------------------------------------------ */

const ROLE_CLASS: Record<Role, string> = {
  admin: a.roleAdmin,
  moderator: a.roleMod,
  member: a.roleMember,
};

export function Gather() {
  const { state, dispatch } = useLive();
  return (
    <Tile
      app="gather"
      className={a.gather}
      brand={
        <span className={a.gatherBrand}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="8.5" cy="12" r="5.5" fill="#c99cf0" />
            <circle cx="15.5" cy="12" r="5.5" fill="#8a46c4" style={{ mixBlendMode: "multiply" }} />
            <circle cx="12" cy="7.5" r="3" fill="#ff9fc0" />
          </svg>
          gather
        </span>
      }
    >
      <div className={a.gHead}>
        <GroupMark size={32} />
        <span className={a.gTitle}>
          <strong>{GROUP.name}</strong>
          <span>
            <Num value={memberTotal(state)} /> members
          </span>
        </span>
        <button
          type="button"
          id="live-invite"
          className={a.gInvite}
          aria-expanded={state.inviteOpen}
          onClick={() => dispatch({ type: "inviteOpen", open: !state.inviteOpen })}
        >
          <Icon name="plus" size={14} />
          Invite
        </button>
      </div>
      {state.inviteOpen && <InviteForm />}
      <ul className={a.roster} aria-label="Members">
        {state.people.map((p) => (
          <li key={p.id} className={p.fresh ? a.fresh : undefined}>
            <Avatar person={p} size={30} />
            <span className={a.who}>
              <strong>{p.you ? "You" : p.name}</strong>
              <span>{p.note}</span>
            </span>
            <RoleControl person={p} />
          </li>
        ))}
        <li className={a.more}>and {state.hidden.total} more</li>
      </ul>
    </Tile>
  );
}

function RoleControl({ person }: { person: Person }) {
  const { dispatch } = useLive();
  const label =
    person.role === "moderator" ? "Moderator" : person.role === "admin" ? "Admin" : "Member";
  if (person.you) {
    return <span className={`${a.role} ${ROLE_CLASS[person.role]}`}>{label}</span>;
  }
  return (
    <span className={`${a.role} ${a.roleSelect} ${ROLE_CLASS[person.role]}`}>
      <select
        value={person.role}
        aria-label={`Role for ${person.name}`}
        onChange={(e) => dispatch({ type: "role", id: person.id, role: e.target.value as Role })}
      >
        <option value="admin">Admin</option>
        <option value="moderator">Moderator</option>
        <option value="member">Member</option>
      </select>
      <Icon name="caret" size={12} />
    </span>
  );
}

function InviteForm() {
  const { state, dispatch } = useLive();
  const [name, setName] = useState("");
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    input.current?.focus();
  }, []);
  const taken = new Set(state.people.map((p) => p.name));
  const picks = SUGGESTED.filter((n) => !taken.has(n)).slice(0, 3);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    dispatch({ type: "invite", name });
  };
  return (
    <form className={a.gForm} onSubmit={submit}>
      <div className={a.gField}>
        <input
          ref={input}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Name or handle"
          aria-label="Who to invite"
          autoComplete="off"
          maxLength={40}
        />
        <button type="submit" className={a.gSend} disabled={!name.trim()}>
          Send invite
        </button>
        <button
          type="button"
          className={a.gClose}
          aria-label="Close invite"
          onClick={() => dispatch({ type: "inviteOpen", open: false })}
        >
          <Icon name="close" size={14} />
        </button>
      </div>
      {picks.length > 0 && (
        <div className={a.gSuggest}>
          <span>People you know</span>
          {picks.map((n) => (
            <button key={n} type="button" onClick={() => dispatch({ type: "invite", name: n })}>
              <Icon name="plus" size={11} />
              {n}
            </button>
          ))}
        </div>
      )}
    </form>
  );
}

/* Natter: the chat. -------------------------------------------------------- */

export function Natter() {
  const { state, dispatch } = useLive();
  const [text, setText] = useState("");
  const list = useRef<HTMLOListElement>(null);
  const lines = state.chat.length;
  useEffect(() => {
    const el = list.current;
    if (el && lines) el.scrollTo({ top: el.scrollHeight });
  }, [lines]);
  const m1 = state.meetings[0];
  const send = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    dispatch({ type: "say", text });
    setText("");
  };
  return (
    <Tile
      app="natter"
      className={a.natter}
      brand={
        <span className={a.natterBrand}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M4 6.5A3.5 3.5 0 0 1 7.5 3h9A3.5 3.5 0 0 1 20 6.5v6a3.5 3.5 0 0 1-3.5 3.5H11l-4.5 4v-4A3.5 3.5 0 0 1 4 12.5Z"
              fill="#3aa6f5"
            />
            <circle cx="9.5" cy="9.5" r="1.3" fill="#0d1626" />
            <circle cx="14.5" cy="9.5" r="1.3" fill="#0d1626" />
          </svg>
          natter
        </span>
      }
    >
      <div className={a.nChannel}>
        <span className={a.nHash}>#</span>
        <strong>book-club</strong>
        <span className={a.nCount}>
          <Icon name="people" size={13} />
          <Num value={memberTotal(state)} />
        </span>
      </div>
      <div className={a.nPin}>
        <Icon name="pin" size={13} />
        <span>
          {m1.weekday} {m1.day} {m1.month} · The Overstory
        </span>
        <span className={a.nGoing}>
          <Num value={m1.base + m1.going.length} /> going
        </span>
      </div>
      <ol className={a.nList} ref={list} aria-label="Messages in #book-club">
        {state.chat.map((line) => {
          const p = byId(state, line.by);
          const name = p?.you ? "You" : (p?.name ?? "Someone");
          if (line.kind === "sys") {
            return (
              <li key={line.id} className={a.nSys}>
                <Icon
                  name={line.photo ? "photo" : line.text.startsWith("joined") ? "in" : "shield"}
                  size={13}
                />
                <span>
                  <strong>{name}</strong> {line.text}
                </span>
                {line.photo !== undefined && (
                  <span className={a.nThumb}>
                    <PhotoArt seed={line.photo} />
                  </span>
                )}
              </li>
            );
          }
          return (
            <li key={line.id} className={a.nMsg}>
              {p && <Avatar person={p} size={26} />}
              <div>
                <span className={a.nWho}>
                  <strong style={{ color: p?.you ? "#ffffff" : p?.color }}>{name}</strong>
                  {p && p.role !== "member" && (
                    <span className={a.nBadge}>{p.role === "admin" ? "admin" : "mod"}</span>
                  )}
                  <time>{line.time}</time>
                </span>
                <p>{line.text}</p>
              </div>
            </li>
          );
        })}
      </ol>
      <form className={a.nComposer} onSubmit={send}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Message #book-club"
          aria-label="Message #book-club"
          autoComplete="off"
          maxLength={140}
        />
        <button type="submit" aria-label="Send" disabled={!text.trim()}>
          <Icon name="send" size={15} />
        </button>
      </form>
    </Tile>
  );
}

/* Sundial: the calendar. --------------------------------------------------- */

export function Sundial() {
  const { state, dispatch } = useLive();
  const [m1, m2, m3] = state.meetings;
  const going = m1.going.includes("you");
  const [lead, next] = [...state.picks].sort((x, y) => y.votes - x.votes);
  const faces = m1.going
    .map((id) => byId(state, id))
    .filter((p): p is Person => Boolean(p))
    .slice(-5);
  return (
    <Tile
      app="sundial"
      className={a.sundial}
      brand={
        <span className={a.sunBrand}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 16a7 7 0 0 1 14 0Z" fill="#fff4e6" />
            <path
              d="M12 4.5v2.2M5.9 7.4l1.5 1.5M18.1 7.4l-1.5 1.5M3 16h18"
              stroke="#fff4e6"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
          Sundial
        </span>
      }
    >
      <div className={a.sCard}>
        <div className={a.sDate}>
          <span>{m1.weekday}</span>
          <strong>{m1.day}</strong>
          <span>{m1.month}</span>
        </div>
        <div className={a.sInfo}>
          <span className={a.sKicker}>Next meeting</span>
          <strong className={a.sTitle}>{m1.title}</strong>
          <span className={a.sPlace}>{m1.place}</span>
          <span className={a.sGoing}>
            <span className={a.sStack}>
              {faces.map((p) => (
                <Avatar key={p.id} person={p} size={22} ring="#fff9f3" />
              ))}
            </span>
            <span>
              <Num value={m1.base + m1.going.length} /> going
            </span>
          </span>
        </div>
      </div>
      <button
        type="button"
        id="live-rsvp"
        className={`${a.sRsvp} ${going ? a.sRsvpOn : ""}`}
        aria-pressed={going}
        onClick={() => dispatch({ type: "rsvp" })}
      >
        {going ? (
          <>
            <Icon name="check" size={14} /> You're going
          </>
        ) : (
          "RSVP, I'm going"
        )}
      </button>
      <ul className={a.sList}>
        <li>
          <span className={a.sMini}>
            {m2.day} {m2.month}
          </span>
          <span className={a.sLine}>
            December pick: <em key={lead.id}>{lead.title}</em>
          </span>
          <span key={`${lead.votes}-${next.votes}`} className={a.sTally}>
            {lead.votes} to {next.votes}
          </span>
        </li>
        <li>
          <span className={a.sMini}>
            {m3.day} {m3.month}
          </span>
          <span className={a.sLine}>{m3.title}</span>
        </li>
      </ul>
    </Tile>
  );
}

/* Marginalia: the reading list. -------------------------------------------- */

export function Marginalia() {
  const { state, dispatch } = useLive();
  const max = Math.max(...state.picks.map((p) => p.votes));
  return (
    <Tile
      app="marginalia"
      className={a.marg}
      brand={
        <span className={a.margBrand}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M7 3.5h10v17l-5-3.6-5 3.6Z" fill="#23824c" />
          </svg>
          Marginalia
        </span>
      }
    >
      <div className={a.mNow}>
        <div className={a.mCover} aria-hidden="true">
          <span>The Over&shy;story</span>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 21V11" stroke="#f3ead2" strokeWidth="1.4" />
            <circle cx="12" cy="8" r="5" fill="#f3ead2" opacity="0.9" />
          </svg>
        </div>
        <div className={a.mNowInfo}>
          <span className={a.mKicker}>Now reading</span>
          <strong>The Overstory</strong>
          <span className={a.mAuthor}>Richard Powers</span>
          <span className={a.mBar}>
            <span style={{ width: "56%" }} />
          </span>
          <span className={a.mMeta}>
            Chapter 9 of 16 · <Num value={memberTotal(state)} /> readers
          </span>
        </div>
      </div>
      <div className={a.mVote}>
        <span className={a.mKicker}>Vote for December</span>
        <ul>
          {state.picks.map((p) => {
            const mine = state.myVote === p.id;
            return (
              <li key={p.id}>
                <button
                  type="button"
                  className={mine ? a.mMine : undefined}
                  aria-pressed={mine}
                  onClick={() => dispatch({ type: "vote", id: p.id })}
                  style={{ "--w": `${(p.votes / max) * 100}%` } as CSSProperties}
                >
                  <span className={a.mPick}>
                    <span className={a.mPickTitle}>{p.title}</span>
                    <span className={a.mPickAuthor}>{p.author}</span>
                  </span>
                  <span className={a.mVotes}>
                    {mine && <Icon name="check" size={12} />}
                    <Num value={p.votes} />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </Tile>
  );
}

/* Shoebox: the photos. ----------------------------------------------------- */

export function Shoebox() {
  const { state, dispatch } = useLive();
  return (
    <Tile
      app="shoebox"
      className={a.shoe}
      brand={
        <span className={a.shoeBrand}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3" y="6" width="18" height="5" rx="1.5" fill="#ffc83d" />
            <rect x="4.5" y="10" width="15" height="10" rx="1.5" fill="#f2a900" />
            <rect x="9.5" y="13" width="5" height="2" rx="1" fill="#fff6d6" />
          </svg>
          shoebox
        </span>
      }
    >
      <div className={a.shHead}>
        <span className={a.shTitle}>
          <strong>Summer reading picnic</strong>
          <span>
            <Num value={state.photoTotal} /> photos · shared with <Num value={memberTotal(state)} />
          </span>
        </span>
        <button
          type="button"
          id="live-photo"
          className={a.shAdd}
          onClick={() => dispatch({ type: "photo" })}
        >
          <Icon name="plus" size={14} />
          Add photo
        </button>
      </div>
      <ul className={a.shGrid} aria-label="Photos">
        {state.photos.slice(0, 8).map((ph) => (
          <li key={ph.id} className={ph.fresh ? a.shFresh : undefined}>
            <PhotoArt seed={ph.seed} />
          </li>
        ))}
      </ul>
    </Tile>
  );
}

/* Home: where the group lives. --------------------------------------------- */

export function HostTile() {
  const { state, dispatch } = useLive();
  const { phase, to } = state.move;
  const moving = phase === "moving";
  const at = moving ? to : state.hostId;
  const index = HOSTS.findIndex((h) => h.id === at);
  const home = hostOf(state.hostId);
  const dest = hostOf(to);
  const { admins, moderators } = roleCounts(state);
  return (
    <Tile
      app="host"
      className={a.host}
      brand={
        <span className={a.hostBrand}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 11.2 12 4.5l8 6.7V20H4Z" fill="#2f6fe0" />
            <rect x="10" y="14" width="4" height="6" rx="1" fill="#e9f2ff" />
          </svg>
          home
          <span className={a.hostSub}>where the group lives</span>
        </span>
      }
    >
      <div className={a.hTop}>
        <span className={a.hDomain}>{moving ? `→ ${dest.domain}` : home.domain}</span>
        <span className={a.hHint}>Move to another host</span>
      </div>
      <div className={a.hSlots} style={{ "--i": index } as CSSProperties}>
        {HOSTS.map((h) => {
          const isHome = h.id === state.hostId && !moving;
          const isDest = moving && h.id === to;
          const body = (
            <>
              <span className={a.hSocket} />
              <strong>{h.name}</strong>
              <span className={a.hPlace}>{h.place}</span>
              <span className={a.hTag}>
                {isHome
                  ? "Home"
                  : isDest
                    ? "Moving in"
                    : h.id === state.hostId
                      ? "Leaving"
                      : "Move here"}
              </span>
            </>
          );
          const idle = isHome || moving;
          return (
            <button
              key={h.id}
              type="button"
              id={`live-move-${h.id}`}
              className={`${a.hSlot} ${isHome ? a.hHome : a.hPick} ${isDest ? a.hDest : ""}`}
              aria-disabled={idle || undefined}
              aria-label={isHome ? `${h.name}, the group's home now` : undefined}
              onClick={() => {
                if (!idle) dispatch({ type: "move", to: h.id });
              }}
            >
              {body}
            </button>
          );
        })}
        <span className={`${a.hToken} ${moving ? a.hHop : ""}`} aria-hidden="true">
          <GroupMark size={30} />
        </span>
      </div>
      <dl
        className={`${a.hCarry} ${state.done.move && !moving ? a.hCarryCheck : ""}`}
        key={state.hostId}
      >
        <div>
          <dt>Members</dt>
          <dd>
            <Num value={memberTotal(state)} />
          </dd>
        </div>
        <div>
          <dt>Admins</dt>
          <dd>
            <Num value={admins} />
          </dd>
        </div>
        <div>
          <dt>Mods</dt>
          <dd>
            <Num value={moderators} />
          </dd>
        </div>
      </dl>
      <div className={a.hFoot}>
        {moving ? (
          <>
            <span className={a.hProgress}>
              <span key={state.move.key} />
            </span>
            <span className={a.hStatus}>
              Copying {state.records.toLocaleString("en-US")} records to {dest.name}
            </span>
          </>
        ) : (
          <span className={a.hId}>
            <span>{GROUP.shortDid}</span>
            <span className={a.hKeeps}>stays the same</span>
          </span>
        )}
      </div>
    </Tile>
  );
}
