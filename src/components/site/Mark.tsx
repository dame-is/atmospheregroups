import s from "./mark.module.css";

// The mark: a group drawn the way Liftoff draws them, as a cloud of three
// sheets of cut paper. The back sheet is the group's members, the middle one
// its roles, and the front one its account, with the account's dot in sky
// blue. src/app/icon.svg is the same drawing. Used in the site's running head
// and foot, and in Liftoff's head (src/components/directions/breakout/Frame.tsx).
export function Mark() {
  return (
    <svg className={s.mark} viewBox="1 1 22 14" aria-hidden="true">
      <g className={s.back}>
        <circle cx="5" cy="11" r="4" />
        <circle cx="11" cy="7" r="6" />
        <circle cx="18" cy="10" r="5" />
        <rect x="5" y="11" width="13" height="4" />
      </g>
      <g className={s.middle}>
        <circle cx="5.22" cy="12.04" r="2.96" />
        <circle cx="9.66" cy="9.08" r="4.44" />
        <circle cx="14.84" cy="11.3" r="3.7" />
        <rect x="5.22" y="12.04" width="9.62" height="2.96" />
      </g>
      <g className={s.front}>
        <circle cx="11.9" cy="13" r="2" />
        <circle cx="14.9" cy="11" r="3" />
        <circle cx="18.4" cy="12.5" r="2.5" />
        <rect x="11.9" y="13" width="6.5" height="2" />
        <circle className={s.dot} cx="14.9" cy="11.4" r="1.5" />
      </g>
    </svg>
  );
}
