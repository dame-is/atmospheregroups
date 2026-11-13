import { BOX } from "../breakout/copy";
import { Letters } from "../breakout/Letters";
import s from "./box.module.css";
import { NOTICES, SMALL_PRINT } from "./copy";
import { CUTS } from "./pressure";

// Liftoff's box: FriendCorp's box from Breakout, with the word shut in it and
// the sky and the field that open out behind it. Where Breakout's is opened,
// this one bursts (pressure.ts). So its frame is one drawing, not four
// planks: it swells as one, cracks, and breaks into the pieces drawn here.
// Until the script is running the four planks stand in for it, and without
// scripts the group is shown already out.
//
// Everything pressure.ts moves is marked with data-box. The lid's names, the
// floor's own small print and the word are Breakout's (its copy.ts). The
// lines that come up in the floor and the notices are Liftoff's (copy.ts).
export function Box() {
  return (
    <div className={s.box} data-box="box">
      <div className={s.sky} aria-hidden="true" />
      <div className={s.field} aria-hidden="true" />
      <div className={s.inside} data-box="inside" aria-hidden="true" />
      <svg className={s.pane} aria-hidden="true">
        <path data-box="pane" />
      </svg>
      <svg className={s.rim} aria-hidden="true">
        <path className={s.whole} data-box="rim" fillRule="evenodd" />
        <g className={s.cracks}>
          {CUTS.map((cut) => (
            <path key={cut} data-box="crack" />
          ))}
        </g>
        <g className={s.shards}>
          {CUTS.map((cut) => (
            <path key={cut} data-box="shard" />
          ))}
        </g>
      </svg>
      <div className={s.word} data-box="word" aria-hidden="true">
        <Letters text="Groups" className={s.l} />
      </div>
      <div className={s.lid} data-box="lid" aria-hidden="true">
        <span data-box="tag">{BOX.app}</span>
        <span className={s.group} data-box="tag">
          {BOX.group}
        </span>
      </div>
      <div className={s.floor} data-box="floor">
        {/* The first line is the lowest, so they go in back to front. */}
        <div className={s.more} aria-hidden="true">
          {[...SMALL_PRINT].reverse().map((line) => (
            <p key={line} data-box="line">
              {line}
            </p>
          ))}
        </div>
        <p className={s.own} data-box="own">
          {BOX.small}
        </p>
      </div>
      <div className={`${s.side} ${s.left}`} data-box="side" aria-hidden="true" />
      <div className={`${s.side} ${s.right}`} aria-hidden="true" />
      {NOTICES.map((notice) => (
        <p key={notice.text} className={s.notice} data-box="notice" aria-hidden="true">
          {notice.text}
        </p>
      ))}
    </div>
  );
}
