import Link from "next/link";
import {
  AudienceCard,
  BookFlyer,
  DawnSticker,
  MemberCard,
  Note,
  OpenMicPoster,
  Poster,
  PostIt,
  SpecSheet,
} from "./Artifacts";
import { Board, Item, MoveHelp, Spot } from "./Board";
import { Contrast } from "./Contrast";
import s from "./commons.module.css";
import { fontVars } from "./fonts";
import { SameGroup } from "./SameGroup";

// Commons: the landing page as a community notice board. Every group gets to
// look like itself, and everything on the board can be picked up and moved,
// the way a group's things should go wherever it goes. Copy is draft.

function Arrowhead() {
  return (
    <svg viewBox="0 0 120 70" aria-hidden="true" className={s.hintArrow}>
      <path d="M8 64 C 30 66 64 58 84 40 C 96 29 102 18 104 6" />
      <path d="M94 15 L 104 4 L 113 16" />
    </svg>
  );
}

export function Commons() {
  return (
    <main className={`${fontVars} ${s.page}`}>
      <MoveHelp />

      {/* On a phone this board shows the poster, the hint, the flyer and the
          note, one under another. The open mic poster and the membership
          card only hang on wider boards. */}
      <Board
        label="Notice board"
        height={90}
        className={s.hero}
        brand={<span className={s.dymo}>Open Social</span>}
        nav={
          <nav aria-label="The standard" className={s.nav}>
            <Link className={s.dymo} href="/docs/">
              Docs
            </Link>
            <Link className={s.dymo} href="/reference/lexicons/">
              Lexicons
            </Link>
          </nav>
        }
      >
        <Item at={[40, 6, -1.5]} phone={[1, 10, -1]} w={52} mw={54} i={0} label="the poster">
          <Poster />
        </Item>
        <Item
          at={[83, 1.5, 10]}
          phone={[35, 3.5, 12]}
          over
          w={22}
          mw={20}
          i={1}
          label="the run club sticker"
        >
          <DawnSticker />
        </Item>
        <Spot at={[101, 55]} phone={[4, 5]} className={s.hint}>
          <Arrowhead />
          <p>
            Everything on this board moves.
            <br />
            <span className={s.forMouse}>Pick something up.</span>
            <span className={s.forTouch}>Press and hold to pick it up.</span>
          </p>
        </Spot>
        <Item
          at={[5, 6, -3.5]}
          phone={[3, 5, -2.5]}
          w={27}
          mw={40}
          i={2}
          label="the book club flyer"
        >
          <BookFlyer />
        </Item>
        <Item at={[100, 13, 3]} phone={null} w={28} i={3} label="the open mic poster">
          <OpenMicPoster />
        </Item>
        <Item at={[8, 63, 4]} phone={null} w={30} i={4} label="the membership card">
          <MemberCard />
        </Item>
        <Item at={[107, 65, -4]} phone={[12, 6, 3]} w={26} mw={40} i={5} label="the note">
          <Note />
        </Item>
      </Board>

      <SameGroup />

      <Contrast />

      <Board label="Ways in" height={80} className={s.closing}>
        <Spot at={[6, 6]} phone={[3, 7]} className={s.closingHead}>
          <h2>Take one.</h2>
          <p>Three ways in, and the standard on one sheet.</p>
        </Spot>
        <Item
          at={[7, 27, -4]}
          phone={[2, 7, -2]}
          w={26}
          mw={44}
          i={0}
          label="the card for friends and family"
        >
          <AudienceCard slug="friends-and-family" />
        </Item>
        <Item
          at={[36, 31, 2.5]}
          phone={[10, 5, 2]}
          w={26}
          mw={44}
          i={1}
          label="the card for organizers"
        >
          <AudienceCard slug="community-organizers" />
        </Item>
        <Item
          at={[65, 25, -2]}
          phone={[4, 5, -1.5]}
          w={26}
          mw={44}
          i={2}
          label="the card for app makers"
        >
          <AudienceCard slug="app-makers" />
        </Item>
        <Item at={[100, 8, 2.5]} phone={[2, 8, 1.5]} w={36} mw={52} i={3} label="the spec sheet">
          <SpecSheet />
        </Item>
        <Item at={[77, 58, 5]} phone={[31, -3, 5]} w={19} mw={22} i={4} label="the sticky note">
          <PostIt />
        </Item>
        <Spot at={[7, 62]} phone={[3, 4]} className={s.colophon}>
          <p>
            Open Social is a proposed open standard for groups on atproto. FriendCorp and every
            group on this page are made up. Draft copy.
          </p>
        </Spot>
      </Board>
    </main>
  );
}
