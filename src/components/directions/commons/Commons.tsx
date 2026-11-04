import Link from "next/link";
import {
  AudienceCard,
  BookFlyer,
  DawnSticker,
  MemberCard,
  Note,
  Photo,
  Poster,
  PostIt,
  ProposedSticker,
  RescuePoster,
  SpecSheet,
  Ticket,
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

      <Board
        label="Notice board"
        height={90}
        mobileHeight={197}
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
        <Item at={[40, 6, -1.5]} phone={[2, 11, -1]} w={52} i={0} label="the poster">
          <Poster />
        </Item>
        <Item at={[5, 9, -3.5]} phone={[2, 87, -3]} w={27} i={2} label="the book club flyer">
          <BookFlyer />
        </Item>
        <Item at={[83, 1.5, 10]} phone={[36, 2, 12]} w={22} i={1} label="the run club sticker">
          <DawnSticker />
        </Item>
        <Item at={[99, 15, 3]} phone={[27, 92, 3]} w={29} i={3} label="the volunteer poster">
          <RescuePoster />
        </Item>
        <Item at={[10, 60, 5]} phone={[24, 156, 5]} w={31} i={4} label="the membership card">
          <MemberCard />
        </Item>
        <Item at={[112, 8.5, 6]} phone={[2, 143, -5]} w={25} i={5} label="the note">
          <Note />
        </Item>
        <Item at={[93, 64, -8]} phone={[28, 179, 6]} w={28} i={6} label="the ticket">
          <Ticket />
        </Item>
        <Item at={[119, 52, -6]} phone={[3, 164, -5]} w={23} i={7} label="the photo">
          <Photo />
        </Item>
        <Spot at={[7, 82]} phone={[4, 136]} className={s.hint}>
          <Arrowhead />
          <p>
            Everything on this board moves.
            <br />
            <span className={s.forMouse}>Pick something up.</span>
            <span className={s.forTouch}>Press and hold to pick it up.</span>
          </p>
        </Spot>
      </Board>

      <SameGroup />

      <Contrast />

      <Board label="Ways in" height={74} mobileHeight={160} className={s.closing}>
        <Spot at={[6, 6]} phone={[3, 5]} className={s.closingHead}>
          <h2>Take one.</h2>
          <p>Three ways in, and the standard on one sheet.</p>
        </Spot>
        <Item
          at={[7, 31, -4]}
          phone={[2, 27, -3]}
          w={26}
          i={0}
          label="the card for friends and family"
        >
          <AudienceCard slug="friends-and-family" />
        </Item>
        <Item at={[36, 35, 2.5]} phone={[28, 32, 3]} w={26} i={1} label="the card for organizers">
          <AudienceCard slug="organizers" />
        </Item>
        <Item at={[65, 29, -2]} phone={[14, 57, -2]} w={26} i={2} label="the card for app makers">
          <AudienceCard slug="builders" />
        </Item>
        <Item at={[100, 9, 2.5]} phone={[10, 86, 2]} w={36} i={3} label="the spec sheet">
          <SpecSheet />
        </Item>
        <Item at={[90, 1.5, -12]} phone={[1, 79, -12]} w={13} i={4} label="the proposed sticker">
          <ProposedSticker />
        </Item>
        <Item at={[72, 53, 5]} phone={[34, 126, 5]} w={19} i={5} label="the sticky note">
          <PostIt />
        </Item>
        <Spot at={[7, 62]} phone={[4, 148]} className={s.colophon}>
          <p>
            Open Social is a proposed open standard for groups on atproto. FriendCorp and every
            group on this page are made up. Draft copy.
          </p>
        </Spot>
      </Board>
    </main>
  );
}
