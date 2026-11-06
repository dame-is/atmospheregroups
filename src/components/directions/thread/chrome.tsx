import type { ReactNode } from "react";
import { Dot, GroupMark, Icon, type IconName, LampArt } from "./parts";
import { MEMBER_COUNT } from "./script";
import s from "./thread.module.css";

// FriendCorp: a made-up big platform. Its chrome is the walls around the
// chat, and all of it is decoration, hidden from screen readers. It gets
// louder the longer you stay; when the group moves out, the walls and
// everything on them fall away and the sky behind shows.

const NAV: IconName[] = ["home", "play", "shop", "people"];

// How many notifications the bell claims, as FriendCorp gets louder.
const BADGE = [null, "3", "3", "12", "12", "48", "48", "99+"];

// One of FriendCorp's additions to the rails. It slides in from the edge and
// pushes what's below it down, as these things do.
function Pop({ on, children }: { on: boolean; children: ReactNode }) {
  return (
    <div className={s.fcPop} data-on={on || undefined}>
      <div className={s.fcPopIn}>{children}</div>
    </div>
  );
}

function Stars() {
  return (
    <span className={s.fcStars}>
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} viewBox="0 0 24 24" aria-hidden="true">
          <path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9Z" />
        </svg>
      ))}
    </span>
  );
}

// `decay` is how far FriendCorp has slid: 0 when the page opens, up to
// DECAY_AT.length a while before the group moves. Each step adds one more
// thing around the chat, never in it; the chat itself stays readable.
export function FriendCorpChrome({ decay }: { decay: number }) {
  const badge = BADGE[Math.min(decay, BADGE.length - 1)];
  return (
    <div className={s.chrome} aria-hidden="true">
      <div className={s.fcBg} />
      <div className={s.fcTop}>
        <span className={s.fcLogo}>
          <span className={s.fcBlob} />
          friendcorp
        </span>
        <span className={s.fcSearch}>
          <Icon name="search" /> Search FriendCorp
        </span>
        <span className={s.fcNav}>
          {NAV.map((n) => (
            <span key={n} className={n === "people" ? s.fcNavOn : undefined}>
              <Icon name={n} />
            </span>
          ))}
        </span>
        <span className={s.fcRight}>
          <span className={s.fcBoost} data-on={decay >= 4 || undefined}>
            Boost your group
          </span>
          <span className={s.fcBell}>
            <Icon name="bell" />
            {badge && (
              <span key={badge} className={s.fcBadge}>
                {badge}
              </span>
            )}
          </span>
          <span className={s.fcMe} />
        </span>
      </div>

      <div className={`${s.fcRail} ${s.fcLeft}`}>
        <p className={s.fcHead}>Groups</p>
        <ul>
          <li>Your feed</li>
          <li>Discover</li>
          <li>Notifications</li>
        </ul>
        <p className={s.fcSub}>Your groups</p>
        <ul>
          <li className={s.fcActive}>
            <GroupMark className={s.fcMark} /> No Boys Book Club
          </li>
          <li>
            <span className={s.fcDot} /> Sam's Game Night
          </li>
          <li>
            <span className={s.fcDot} /> Austin Run Club
          </li>
        </ul>
        <Pop on={decay >= 2}>
          <div className={s.fcCard}>
            <p>
              <b>Try FriendCorp Gold</b>
              See who viewed your group.
            </p>
            <span className={s.fcBtn}>Start free trial</span>
          </div>
        </Pop>
        <Pop on={decay >= 5}>
          <div className={s.fcVideo}>
            <div className={s.fcVideoArt}>
              <LampArt />
              <span className={s.fcVideoBar}>
                <span className={s.fcVideoFill} />
              </span>
            </div>
            <p>
              <span className={s.fcTagIn}>Sponsored video</span>
              <b>Ten lamps for winter reading</b>
            </p>
          </div>
        </Pop>
      </div>

      <div className={`${s.fcRail} ${s.fcRightRail}`}>
        <Pop on={decay >= 1}>
          <p className={s.fcTag}>Sponsored</p>
          <div className={s.fcAdMini}>
            <LampArt />
            <p>
              <b>PageTurner Lamps</b>
              Read more this winter.
            </p>
          </div>
        </Pop>
        <Pop on={decay >= 3}>
          <p className={s.fcSub}>Group insights</p>
          <div className={s.fcCard}>
            <p className={s.fcReach}>
              Reach this week <b>6%</b>
            </p>
            <span className={s.fcBars}>
              {[80, 64, 52, 40, 28, 18, 9].map((h) => (
                <i key={h} style={{ transform: `scaleY(${h / 80})` }} />
              ))}
            </span>
            <span className={s.fcBtn}>Boost for $4.99</span>
          </div>
        </Pop>
        <p className={s.fcSub}>Suggested groups</p>
        <ul className={s.fcSuggest}>
          <li>
            <span className={s.fcDot} /> Speed Readers Daily <small>1.2M</small>
          </li>
          <li>
            <span className={s.fcDot} /> Lamp Enthusiasts <small>88K</small>
          </li>
          <li>
            <span className={s.fcDot} /> Book Deals Now <small>430K</small>
          </li>
        </ul>
        <Pop on={decay >= 6}>
          <div className={s.fcCard}>
            <p>
              <b>How are you liking Groups?</b>
            </p>
            <Stars />
          </div>
        </Pop>
      </div>

      <div className={s.fcToast} data-on={decay >= 7 || undefined}>
        <span className={s.fcDot} />
        <p>
          <b>Speed Readers Daily</b> invited you to join
        </p>
        <span className={s.fcBtn}>Join</span>
      </div>

      <div className={s.fcFrame} />
    </div>
  );
}

// Where there's no room for rails, FriendCorp's latest addition lands in one
// banner just under the group's header instead, one at a time. It covers the
// top of the chat a little, which is the point.
const BANNERS: { at: number; tag?: string; text: ReactNode; btn?: string }[] = [
  {
    at: 2,
    text: (
      <>
        <b>Try FriendCorp Gold.</b> See who viewed your group.
      </>
    ),
    btn: "Try free",
  },
  {
    at: 4,
    text: (
      <>
        <b>Boost your group.</b> Reach more members for $4.99.
      </>
    ),
    btn: "Boost",
  },
  { at: 5, tag: "Sponsored video", text: <b>Ten lamps for winter reading</b> },
  { at: 6, text: <b>How are you liking Groups?</b>, btn: "Rate" },
  {
    at: 7,
    text: (
      <>
        <b>Speed Readers Daily</b> invited you to join
      </>
    ),
    btn: "Join",
  },
];

export function FriendCorpBanner({ decay }: { decay: number }) {
  const b = [...BANNERS].reverse().find((x) => decay >= x.at);
  return (
    <div className={s.fcBanner} aria-hidden="true">
      {b && (
        <div key={b.at} className={s.fcBannerIn}>
          <p>
            {b.tag && <span className={s.fcTagIn}>{b.tag}</span>}
            {b.text}
          </p>
          {b.btn && <span className={s.fcBtn}>{b.btn}</span>}
        </div>
      )}
    </div>
  );
}

function Cloud({ className }: { className: string }) {
  return (
    <svg
      className={`${s.cloud} ${className}`}
      viewBox="0 0 200 64"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M18 60c-9 0-15-6-15-13s7-13 16-12c2-11 12-18 23-15 5-12 17-19 31-17 13 2 22 11 24 23 4-4 10-6 16-5 9 1 15 8 15 16 9-2 18 3 20 11 2 7-3 12-10 12Z"
        fill="#fff"
      />
    </svg>
  );
}

// The open sky behind everything, with the field at the bottom.
export function Sky() {
  return (
    <div className={s.sky} aria-hidden="true">
      <div className={s.haze} />
      <div className={s.sun} />
      <Cloud className={s.cloudA} />
      <Cloud className={s.cloudB} />
      <Cloud className={s.cloudC} />
      <svg
        className={s.field}
        viewBox="0 0 1440 200"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M0 58 C 240 30, 520 40, 760 52 S 1200 36, 1440 44 V200 H0Z" fill="#cdeab4" />
        <path d="M0 92 C 300 66, 640 76, 940 88 S 1300 74, 1440 80 V200 H0Z" fill="#97d27f" />
        <path
          d="M0 132 C 360 110, 760 118, 1080 128 S 1360 120, 1440 122 V200 H0Z"
          fill="#58b465"
        />
      </svg>
    </div>
  );
}

// Things FriendCorp put into the group's chat. They don't come along: after
// the move they fade back, and the people's messages around them stay.

export function AdItem() {
  return (
    <div className={`${s.fcItem} ${s.ad}`}>
      <div className={s.fcInner}>
        <p className={s.adHead}>
          <span className={s.adLogo}>PT</span>
          <span>
            <b>PageTurner Lamps</b>
            <span>Sponsored</span>
          </span>
        </p>
        <div className={s.adArt}>
          <LampArt />
        </div>
        <p className={s.adText}>Book clubs read more with better light. 30% off this week.</p>
        <span className={s.adBtn} aria-hidden="true">
          Shop now
        </span>
      </div>
    </div>
  );
}

export function NudgeItem() {
  return (
    <div className={`${s.fcItem} ${s.nudge}`}>
      <div className={s.fcInner}>
        <span className={s.nudgeIcon}>
          <Icon name="chart" />
        </span>
        <p>
          <b>Only 6% of members saw Maya's post.</b> Boost it for $4.99?
        </p>
        <span className={s.adBtn} aria-hidden="true">
          Boost post
        </span>
      </div>
    </div>
  );
}

export function TermsItem() {
  return (
    <div className={`${s.fcItem} ${s.terms}`}>
      <div className={s.fcInner}>
        <span className={s.nudgeIcon}>
          <Icon name="info" />
        </span>
        <p>FriendCorp updated its terms. Groups and their photos now belong to FriendCorp.</p>
        <span className={s.adBtn} aria-hidden="true">
          OK
        </span>
      </div>
    </div>
  );
}

export function StartItem() {
  return (
    <div className={s.start}>
      <h1 className={s.intro}>
        <span>Open Social</span> A proposed standard for groups on atproto
      </h1>
      <div className={s.startRow}>
        <GroupMark className={s.startMark} />
        <div>
          <p className={s.startName}>No Boys Book Club</p>
          <p className={s.startMeta}>
            <span className={s.inOnly}>A FriendCorp group</span>
            <span className={s.outOnly}>Its own account</span>
            <Dot />
            {MEMBER_COUNT}&nbsp;members
            <Dot />
            since&nbsp;2017
          </p>
        </div>
      </div>
    </div>
  );
}

export function MoveItem() {
  return (
    <div className={s.move}>
      <span className={s.moveRing}>
        <Icon name="check" />
      </span>
      <p className={s.moveText}>No Boys Book Club has its own account now.</p>
      <p className={s.moveMeta}>
        {MEMBER_COUNT}&nbsp;members came along
        <Dot />
        9&nbsp;years of photos
        <Dot />
        same&nbsp;admins
      </p>
    </div>
  );
}
