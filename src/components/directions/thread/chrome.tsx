import { GroupMark, Icon, type IconName, LampArt } from "./parts";
import { MEMBER_COUNT } from "./script";
import s from "./thread.module.css";

// FriendCorp: a made-up big platform. Its chrome is the walls around the
// chat, and all of it is decoration, hidden from screen readers. When the
// group moves out, the walls fall away and the sky behind shows.

const NAV: IconName[] = ["home", "play", "shop", "people"];

export function FriendCorpChrome() {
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
          <span className={s.fcBoost}>Boost your group</span>
          <span className={s.fcBell}>
            <Icon name="bell" />
            <span className={s.fcBadge}>99+</span>
          </span>
          <span className={s.fcMe} />
        </span>
      </div>

      <div className={`${s.fcRail} ${s.fcLeft}`}>
        <p className={s.fcHead}>Groups</p>
        <ul>
          <li>Your feed</li>
          <li>Discover</li>
          <li>
            Notifications <b>99+</b>
          </li>
        </ul>
        <p className={s.fcSub}>Your groups</p>
        <ul>
          <li className={s.fcActive}>
            <GroupMark className={s.fcMark} /> Riverside Book Club
          </li>
          <li>
            <span className={s.fcDot} /> Elm Street Neighbors
          </li>
          <li>
            <span className={s.fcDot} /> Saturday Garden Swap
          </li>
        </ul>
        <div className={s.fcPromo}>
          <p className={s.fcTag}>Sponsored</p>
          <p>Try FriendCorp Gold. See who viewed your group.</p>
          <span className={s.fcBtn}>Start free trial</span>
        </div>
      </div>

      <div className={`${s.fcRail} ${s.fcRightRail}`}>
        <p className={s.fcTag}>Sponsored</p>
        <div className={s.fcAdMini}>
          <LampArt />
          <p>
            <b>PageTurner Lamps</b>
            Read more this winter.
          </p>
        </div>
        <p className={s.fcSub}>Group insights</p>
        <div className={s.fcInsight}>
          <p>
            Reach this week <b>6%</b>
          </p>
          <span className={s.fcBars}>
            {[80, 64, 52, 40, 28, 18, 9].map((h) => (
              <i key={h} style={{ transform: `scaleY(${h / 80})` }} />
            ))}
          </span>
          <span className={s.fcBtn}>Boost for $4.99</span>
        </div>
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
      </div>

      <div className={s.fcFrame} />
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
          <span className={s.adWhy}>Why am I seeing this?</span>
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
      <h1 className={s.kicker}>
        <span>Open Social</span> A proposed standard for groups on atproto
      </h1>
      <div className={s.startRow}>
        <GroupMark className={s.startMark} />
        <div>
          <p className={s.startName}>Riverside Book Club</p>
          <p className={s.startMeta}>
            <span className={s.inOnly}>A FriendCorp group</span>
            <span className={s.outOnly}>Its own account</span> · {MEMBER_COUNT} members · since 2017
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
      <p className={s.moveKicker}>19:31 · Maya moved the group</p>
      <p className={s.moveText}>Riverside Book Club has its own account now.</p>
      <p className={s.moveMeta}>
        {MEMBER_COUNT} members came along · 9 years of photos · same admins
      </p>
    </div>
  );
}
