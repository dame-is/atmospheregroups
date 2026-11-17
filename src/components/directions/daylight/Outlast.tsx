"use client";

import { useState } from "react";
import { GROUP } from "./apps";
import u from "./outlast.module.css";
import { Chapter, Icon, type IconName, Mark } from "./parts";

// The same bad day, twice. Pick what goes wrong and see what it does to the
// group on FriendCorp, and to the same group outside. On a platform the app,
// the host and the member list are one company's, so one bad day reaches all
// of it. Outside, an app is only one of the places the group shows up, and
// the host can be changed. Copy is draft.

const DAYS = [
  { id: "none", label: "An ordinary day" },
  { id: "sold", label: "A billionaire buys the app" },
  { id: "ads", label: "The app fills with ads" },
  { id: "closed", label: "The app shuts down" },
  { id: "host", label: "The host lets the group down" },
] as const;

type Day = (typeof DAYS)[number]["id"];

const CORP: Record<Day, string> = {
  none: "Everything the group has is kept by FriendCorp.",
  sold: "The new owner sets the terms. The group takes them, or starts again somewhere else without its member list.",
  ads: "The group puts up with it, or starts again somewhere else without its member list.",
  closed: "The group ends when the app does.",
  host: "FriendCorp is the app and the host in one. There is nowhere to move the group to.",
};

const OPEN: Record<Day, string> = {
  none: "The group is kept in its own account, on a host its owners picked.",
  sold: "The group stops using that app and opens another. Its members, roles and rules are where they were.",
  ads: "The group opens a different chat app. Nobody has to join again.",
  closed: "One app is gone. The group is still on its host, and the other apps still show it.",
  host: "The owners move the group to another host. Its handle and its members go with it.",
};

// What the day does to the one app it happens to.
const HIT: Partial<Record<Day, string>> = {
  sold: "New owner",
  ads: "Full of ads",
  closed: "Shut down",
};

function Chip({
  icon,
  label,
  state,
  tag,
}: {
  icon: IconName;
  label: string;
  state?: "gone" | "new";
  tag?: string;
}) {
  return (
    <span className={u.chip} data-state={state}>
      <Icon name={state === "new" ? "check" : icon} size={17} />
      <span>{label}</span>
      {tag && <em>{tag}</em>}
    </span>
  );
}

function Post({ ad = false }: { ad?: boolean }) {
  return (
    <div className={u.post} data-ad={ad || undefined}>
      <span className={u.postHead}>
        <i />
        <span>{ad ? "Sponsored" : ""}</span>
      </span>
      <span className={u.postLine} />
      <span className={u.postLine} />
    </div>
  );
}

function Corp({ day }: { day: Day }) {
  return (
    <div className={u.corp} data-day={day}>
      <p className={u.where}>On FriendCorp</p>
      <div className={u.window} aria-hidden="true">
        <div className={u.bar}>
          <span className={u.logo}>
            <i />
            <i />
          </span>
          <b>FriendCorp</b>
          {day === "sold" && <span className={u.flag}>Under new ownership</span>}
        </div>
        {day === "sold" && (
          <div className={u.banner}>
            <span>New terms apply to every group from Monday.</span>
            <b>Accept to continue</b>
          </div>
        )}
        {day === "ads" && (
          <div className={u.banner}>
            <span>Only some members will see this group&apos;s posts.</span>
            <b>Pay to reach all {GROUP.members}</b>
          </div>
        )}
        <div className={u.group}>
          <Mark grey className={u.mark} />
          <span>
            <b>Overdue Book Cl…</b>
            <small>Group · {GROUP.members} members</small>
          </span>
          {day === "host" && (
            <span className={u.stuck}>
              <Icon name="lock" size={13} />
              Can&apos;t be moved
            </span>
          )}
        </div>
        <div className={u.feed}>
          <Post ad={day === "ads"} />
          <Post />
          <Post ad={day === "ads"} />
        </div>
        {day === "closed" && (
          <div className={u.closed}>
            <b>FriendCorp Groups is closing</b>
            <span>This group will be removed on 1 March.</span>
          </div>
        )}
      </div>
      <p className={u.outcome} data-bad={day !== "none" || undefined}>
        {day !== "none" && (
          <span className={u.verdict}>
            <Icon name="cross" size={16} />
          </span>
        )}
        {CORP[day]}
      </p>
    </div>
  );
}

function Open({ day }: { day: Day }) {
  const hit = HIT[day];
  return (
    <div className={u.open}>
      <p className={u.where}>On Atmospheric Groups</p>
      <div className={u.account}>
        <Mark className={u.markBig} />
        <span>
          <b>{GROUP.name}</b>
          <small>{GROUP.members} members, their roles and the group&apos;s rules</small>
        </span>
      </div>
      <dl className={u.rows}>
        <div>
          <dt>Kept on</dt>
          <dd>
            <Chip
              icon="host"
              label="A group host"
              state={day === "host" ? "gone" : undefined}
              tag={day === "host" ? "Left behind" : undefined}
            />
            {day === "host" && <Chip icon="host" label="Another host" state="new" />}
          </dd>
        </div>
        <div>
          <dt>Shown in</dt>
          <dd>
            <Chip icon="book" label="A books app" />
            <Chip icon="chat" label="A chat app" state={hit ? "gone" : undefined} tag={hit} />
            {hit && day !== "closed" && <Chip icon="chat" label="Another chat app" state="new" />}
            <Chip icon="calendar" label="An events app" />
            <Chip icon="image" label="A photos app" />
          </dd>
        </div>
      </dl>
      <p className={u.outcome} data-good={day !== "none" || undefined}>
        {day !== "none" && (
          <span className={u.verdict}>
            <Icon name="check" size={16} />
          </span>
        )}
        {OPEN[day]}
      </p>
    </div>
  );
}

export function Outlast() {
  const [day, setDay] = useState<Day>("none");
  return (
    <Chapter
      id="dl-outlast"
      title="Groups that outlast their apps."
      lede="Apps get bought, fill up with ads and shut down. Pick a bad day and see what it does to the same group in each place."
    >
      <fieldset className={u.days}>
        <legend>Pick a day</legend>
        {DAYS.map((d) => (
          <button
            key={d.id}
            type="button"
            aria-pressed={day === d.id}
            onClick={() => {
              setDay(d.id);
            }}
          >
            {d.label}
          </button>
        ))}
      </fieldset>
      <div className={u.stage} aria-live="polite">
        <Corp day={day} />
        <Open day={day} />
      </div>
    </Chapter>
  );
}
