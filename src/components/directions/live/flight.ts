// Flying the group's avatar from one app to the next. Each app draws it in
// its own place and crop; on a switch, a copy lifts off from where the
// avatar was, arcs across and lands exactly where the next app draws it,
// changing its crop on the way. Only the copy moves, so the apps' own layouts
// never shift.

export interface Spot {
  cx: number;
  cy: number;
  size: number;
  // Corner rounding, as a percentage of the width.
  radius: number;
  tilt: number;
}

function cropOf(el: HTMLElement) {
  return {
    radius: Number(el.dataset.radius ?? 24),
    tilt: Number(el.dataset.tilt ?? 0),
  };
}

// Where an avatar is on screen right now.
export function liveSpot(el: HTMLElement): Spot {
  const r = el.getBoundingClientRect();
  return {
    cx: r.left + r.width / 2,
    cy: r.top + r.height / 2,
    size: el.offsetWidth,
    ...cropOf(el),
  };
}

// Where an avatar will be once the app it's in has finished sliding in: its
// layout box, which transforms don't touch, added up to the layer.
export function settledSpot(el: HTMLElement, layer: HTMLElement): Spot {
  let x = 0;
  let y = 0;
  let n: HTMLElement | null = el;
  while (n && n !== layer) {
    x += n.offsetLeft;
    y += n.offsetTop;
    const parent = n.offsetParent as HTMLElement | null;
    for (let s: HTMLElement | null = n.parentElement; s && s !== parent; s = s.parentElement) {
      x -= s.scrollLeft;
      y -= s.scrollTop;
    }
    if (parent && parent !== layer) {
      x += parent.clientLeft - parent.scrollLeft;
      y += parent.clientTop - parent.scrollTop;
    }
    n = parent;
  }
  const holder = layer.offsetParent as HTMLElement | null;
  const base = holder?.getBoundingClientRect() ?? { left: 0, top: 0 };
  const w = el.offsetWidth;
  return {
    cx: base.left + layer.offsetLeft + x + w / 2,
    cy: base.top + layer.offsetTop + y + el.offsetHeight / 2,
    size: w,
    ...cropOf(el),
  };
}

// Where the flying copy is, partway through a flight.
export function midAirSpot(flight: HTMLElement): Spot {
  const r = flight.getBoundingClientRect();
  const css = getComputedStyle(flight);
  const m = new DOMMatrix(css.transform === "none" ? undefined : css.transform);
  const scale = Math.hypot(m.a, m.b) || 1;
  const radius = Number.parseFloat(css.borderTopLeftRadius);
  return {
    cx: r.left + r.width / 2,
    cy: r.top + r.height / 2,
    size: flight.offsetWidth * scale,
    radius: css.borderTopLeftRadius.endsWith("%")
      ? radius
      : (radius / Math.max(1, flight.offsetWidth)) * 100,
    tilt: (Math.atan2(m.b, m.a) * 180) / Math.PI,
  };
}

// The first visible avatar in an app, if it shows one.
export function avatarIn(scope: ParentNode | null | undefined) {
  if (!scope) return null;
  for (const el of Array.from(scope.querySelectorAll<HTMLElement>("[data-avatar]"))) {
    if (el.offsetParent !== null) return el;
  }
  return null;
}

export const FLIGHT_MS = 1000;

export function fly(flight: HTMLElement, from: Spot, to: Spot) {
  const s = flight.style;
  s.width = `${to.size}px`;
  s.height = `${to.size}px`;
  s.left = `${to.cx - to.size / 2}px`;
  s.top = `${to.cy - to.size / 2}px`;
  const k0 = from.size / to.size;
  const dx = from.cx - to.cx;
  const dy = from.cy - to.cy;
  const dist = Math.hypot(dx, dy);
  // Arc up and over: a curve through a point above the middle of the trip.
  const lift = Math.min(150, 24 + dist * 0.24);
  const qx = dx / 2;
  const qy = dy / 2 - lift;
  const sway = dx > 0 ? 7 : -7;
  const steps = 28;
  const frames: Keyframe[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const u = 1 - t;
    const bell = Math.sin(Math.PI * t);
    const x = u * u * dx + 2 * u * t * qx;
    const y = u * u * dy + 2 * u * t * qy;
    const k = (k0 + (1 - k0) * t) * (1 + 0.14 * bell);
    const rot = from.tilt * u + to.tilt * t + sway * bell;
    frames.push({
      offset: t,
      transform: `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${rot.toFixed(2)}deg) scale(${k.toFixed(4)})`,
      borderRadius: `${(from.radius * u + to.radius * t).toFixed(2)}%`,
      boxShadow: `0 ${(22 * bell).toFixed(1)}px ${(46 * bell).toFixed(1)}px rgb(6 12 30 / ${(0.42 * bell).toFixed(3)})`,
    });
  }
  return flight.animate(frames, {
    duration: FLIGHT_MS,
    easing: "cubic-bezier(0.6, 0, 0.22, 1)",
    fill: "forwards",
  });
}
