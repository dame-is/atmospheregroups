"use client";

import { useEffect, useRef, useState } from "react";
import { GROUP } from "./apps";
import o from "./owned.module.css";
import { Chapter, Icon, Mark } from "./parts";

// Who runs the group, twice. On FriendCorp the list has one name above the
// group's own people, and it can't be moved. Outside, the list is the
// group's: you're Maya, its owner, so change anyone's role or how people
// join, and the two apps beside it follow, because they read the same
// records. Copy is draft.

const PEOPLE = [
  { id: "maya", name: "Maya", bg: "#ff9274", fg: "#4a1405" },
  { id: "nia", name: "Nia", bg: "#ffd166", fg: "#4a3300" },
  { id: "priya", name: "Priya", bg: "#86d38c", fg: "#0d3b17" },
  { id: "june", name: "June", bg: "#97bcff", fg: "#0c2a66" },
  { id: "lena", name: "Lena", bg: "#d3abff", fg: "#3a1066" },
] as const;

type PersonId = (typeof PEOPLE)[number]["id"];

// The visitor plays the group's owner.
const YOU: PersonId = "maya";

const ROLES = ["Owner", "Moderator", "Member"] as const;
type Role = (typeof ROLES)[number];

const CAN: Record<Role, string> = {
  Owner: "Changes the settings, the roles and the rules",
  Moderator: "Invites people and handles reports",
  Member: "Reads and posts in the group's spaces",
};

const JOIN = [
  { id: "open", label: "Open", button: "Join", note: "Anyone can join." },
  {
    id: "ask",
    label: "Ask to join",
    button: "Ask to join",
    note: "A moderator says yes or no.",
  },
  {
    id: "invite",
    label: "Invite only",
    button: "Invite only",
    note: "Someone in the group invites you.",
  },
] as const;

type JoinId = (typeof JOIN)[number]["id"];

const START: Record<PersonId, Role> = {
  maya: "Owner",
  nia: "Moderator",
  priya: "Member",
  june: "Member",
  lena: "Member",
};

// On FriendCorp the same people have the roles FriendCorp offers.
const CORP_ROLE: Record<PersonId, string> = {
  maya: "Admin",
  nia: "Moderator",
  priya: "Member",
  june: "Member",
  lena: "Member",
};

function Face({ person }: { person: (typeof PEOPLE)[number] }) {
  return (
    <span className={o.face} style={{ background: person.bg, color: person.fg }} aria-hidden="true">
      {person.name[0]}
    </span>
  );
}

/** A value that lights up for a moment when it changes. */
function Fresh({ v, className }: { v: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const prev = useRef(v);
  useEffect(() => {
    if (prev.current === v) return;
    prev.current = v;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    ref.current?.animate(
      [
        {
          backgroundColor: "rgb(255 210 74 / 0.95)",
          boxShadow: "0 0 0 4px rgb(255 210 74 / 0.95)",
        },
        { backgroundColor: "rgb(255 210 74 / 0)", boxShadow: "0 0 0 4px rgb(255 210 74 / 0)" },
      ],
      { duration: 1200, easing: "ease-out" },
    );
  }, [v]);
  return (
    <span ref={ref} className={`${o.fresh} ${className ?? ""}`}>
      {v}
    </span>
  );
}

function CorpList() {
  const [tries, setTries] = useState(0);
  return (
    <div className={o.corp}>
      <p className={o.where}>On FriendCorp</p>
      <ul className={o.list}>
        <li className={o.top} key={tries} data-shake={tries > 0 || undefined}>
          <span className={o.corpLogo} aria-hidden="true">
            <i />
            <i />
          </span>
          <span className={o.who}>
            <b>FriendCorp Inc.</b>
            <small>Sets the rules, keeps the member list, can close the group</small>
          </span>
          <span className={o.tag}>
            <Icon name="lock" size={13} />
            Owner
          </span>
        </li>
        {PEOPLE.map((p) => (
          <li key={p.id}>
            <Face person={p} />
            <span className={o.who}>
              <b>{p.name}</b>
              {p.id === "maya" && <small>For as long as FriendCorp allows</small>}
            </span>
            <span className={o.tag}>{CORP_ROLE[p.id]}</span>
          </li>
        ))}
      </ul>
      <div className={o.corpFoot}>
        <button
          type="button"
          className={o.remove}
          onClick={() => {
            setTries((t) => t + 1);
          }}
        >
          Remove FriendCorp as owner
        </button>
        <p role="status">{tries > 0 ? "FriendCorp can't be removed from its own platform." : ""}</p>
      </div>
    </div>
  );
}

export function Owned() {
  const [roles, setRoles] = useState(START);
  const [join, setJoin] = useState<JoinId>("ask");
  const mode = JOIN.find((j) => j.id === join) ?? JOIN[0];

  return (
    <Chapter
      id="dl-owned"
      tone="sky"
      title="Groups that are owned and managed by their people, not by their platform."
      lede="On a platform there is always one more name on the list, above the people who run the group. With Atmospheric Groups the list is the group's own. Change a role or how people join, and watch the apps follow."
    >
      <div className={o.stage}>
        <CorpList />

        <div className={o.open}>
          <p className={o.where}>On Atmospheric Groups</p>
          <ul className={o.list}>
            {PEOPLE.map((p) => (
              <li key={p.id}>
                <Face person={p} />
                <span className={o.who}>
                  <b>{p.name}</b>
                  <small>{CAN[roles[p.id]]}</small>
                </span>
                {p.id === YOU ? (
                  <span className={o.yours}>{roles[p.id]}</span>
                ) : (
                  <span className={o.pick}>
                    <select
                      value={roles[p.id]}
                      aria-label={`${p.name}'s role`}
                      onChange={(ev) => {
                        const role = ev.target.value as Role;
                        setRoles((r) => ({ ...r, [p.id]: role }));
                      }}
                    >
                      {ROLES.map((r) => (
                        <option key={r}>{r}</option>
                      ))}
                    </select>
                    <Icon name="caret" size={15} />
                  </span>
                )}
              </li>
            ))}
          </ul>
          <fieldset className={o.join}>
            <legend>How people join</legend>
            <div className={o.seg}>
              {JOIN.map((j) => (
                <label key={j.id}>
                  <input
                    type="radio"
                    name="dl-join"
                    checked={join === j.id}
                    onChange={() => {
                      setJoin(j.id);
                    }}
                  />
                  <span>{j.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <p className={o.note}>
            You&apos;re Maya in this sketch. What you change is kept in the group&apos;s own
            account, and every app reads it from there.
          </p>
        </div>

        <div className={o.apps}>
          <figure className={o.app}>
            <div className={`${o.tile} ${o.chat}`}>
              <header>
                <Mark className={o.mark} />
                <span className={o.chatWho}>
                  <b>{GROUP.name}</b>
                  <small>{GROUP.members} members</small>
                </span>
              </header>
              <ul>
                {PEOPLE.map((p) => (
                  <li key={p.id}>
                    <Face person={p} />
                    <span>{p.name}</span>
                    {roles[p.id] !== "Member" && <Fresh v={roles[p.id]} className={o.badge} />}
                  </li>
                ))}
              </ul>
            </div>
            <figcaption>In a chat app</figcaption>
          </figure>
          <figure className={o.app}>
            <div className={`${o.tile} ${o.events}`}>
              <Mark crop="square" className={o.markBig} />
              <b>{GROUP.name}</b>
              <small>
                {GROUP.members} members. <Fresh v={mode.note} />
              </small>
              <span className={o.joinBtn} data-mode={join}>
                {join === "invite" && <Icon name="lock" size={14} />}
                <Fresh v={mode.button} />
              </span>
            </div>
            <figcaption>In an events app</figcaption>
          </figure>
        </div>
      </div>
    </Chapter>
  );
}
