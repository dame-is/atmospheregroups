import { BOOK_CLUB } from "@/content/groups";
import a from "./apps.module.css";
import { Mark } from "./parts";

// One group, drawn by four kinds of app. Each is a plain stand-in for a kind
// of app people already use, in the device's own UI font. What repeats from
// one to the next is the group: its picture, its name and its 214 members.
// Sizes are in em, so a tile scales with the font size it's given (--t).

export const GROUP = { name: BOOK_CLUB.name, members: 214 } as const;

function Who({ crop, note }: { crop?: "circle" | "square"; note: string }) {
  return (
    <footer className={a.who}>
      <Mark crop={crop} className={a.whoMark} />
      <span>
        <b>{GROUP.name}</b>
        <small>{note}</small>
      </span>
    </footer>
  );
}

export function BooksApp() {
  return (
    <article className={`${a.tile} ${a.books}`}>
      <div className={a.shelf}>
        <span className={a.cover}>
          <i />
          <i />
          <i />
        </span>
        <span className={a.reading}>
          <small>Reading for Thursday</small>
          <b>Chapter nine to the end</b>
          <span className={a.progress}>
            <i />
          </span>
          <small>131 of 214 have finished</small>
        </span>
      </div>
      <Who note={`${GROUP.members} members`} />
    </article>
  );
}

export function ChatApp() {
  return (
    <article className={`${a.tile} ${a.chat}`}>
      <header className={a.chatHead}>
        <Mark className={a.whoMark} />
        <span>
          <b>{GROUP.name}</b>
          <small>{GROUP.members} members</small>
        </span>
      </header>
      <div className={a.log}>
        <p className={a.in}>
          <b>Maya</b>
          See you Thursday at 7.
        </p>
        <p className={a.out}>I&apos;ll bring snacks</p>
        <p className={`${a.in} ${a.second}`}>
          <b>Nia</b>
          Same room as last time?
        </p>
      </div>
    </article>
  );
}

export function EventsApp() {
  return (
    <article className={`${a.tile} ${a.events}`}>
      <div className={a.date}>
        <span>Thursday</span>
        <b>
          7<small className={a.ampm}>pm</small>
        </b>
      </div>
      <div className={a.eventBody}>
        <b>Book night</b>
        <small>Room B, Oak Hill Library</small>
        <span className={a.going}>
          <span className={a.faces}>
            <i />
            <i />
            <i />
          </span>
          12 going
        </span>
      </div>
      <Who crop="square" note="Hosted by the group" />
    </article>
  );
}

export function PhotosApp() {
  return (
    <article className={`${a.tile} ${a.photos}`}>
      <div className={a.grid}>
        <i />
        <i />
        <i />
        <i />
      </div>
      <Who crop="square" note="Summer picnic, 38 photos" />
    </article>
  );
}
