import { hostOf, type Project } from "@/content/projects";
import s from "./screen.module.css";

// A project's picture: its screenshot, or until the team adds one, a window
// drawn in flat color with the host in its bar and one of the made-up groups
// inside. Either way it stands on the horizon, the sky over the field, the
// way the groups stand out in the open on the landing page.
//
// `ground` moves the horizon: "high" puts more field under the window.

export function Picture({
  project,
  ground = "low",
  className,
}: {
  project: Project;
  ground?: "low" | "high";
  className?: string;
}) {
  return (
    <div className={`${s.picture} ${ground === "high" ? s.high : ""} ${className ?? ""}`}>
      <div className={s.window}>
        <Screen project={project} />
      </div>
    </div>
  );
}

// The horizon and a window still to be filled, outlined in dashes, for a
// place on the landing page that no project has taken yet.
export function Empty({
  ground = "low",
  className,
}: {
  ground?: "low" | "high";
  className?: string;
}) {
  return (
    <div
      className={`${s.picture} ${ground === "high" ? s.high : ""} ${className ?? ""}`}
      aria-hidden="true"
    >
      <div className={s.window}>
        <div className={s.empty}>
          <span className={s.plus} />
        </div>
      </div>
    </div>
  );
}

// The horizon and an empty window, the size of a stamp, for a row of them in
// a line of text.
export function Stamp({ ground = "low" }: { ground?: "low" | "high" }) {
  return <span className={`${s.stamp} ${ground === "high" ? s.high : ""}`} aria-hidden="true" />;
}

export function Screen({ project }: { project: Project }) {
  const { image, sketch, group } = project.screen;
  if (image) {
    return (
      // biome-ignore lint/performance/noImgElement: a static export, without the image optimizer
      <img
        className={s.image}
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        loading="lazy"
      />
    );
  }

  const host = hostOf(project);
  return (
    <div
      className={s.screen}
      role="img"
      aria-label={`A drawing of ${host}, showing ${group.name}, a made-up group. It stands in for a screenshot.`}
    >
      <div className={s.frame}>
        <div className={s.bar}>
          <span className={s.url}>{host}</span>
        </div>
        {sketch !== "desktop" && (
          <div className={s.group}>
            <span className={s.dot} />
            <span className={s.groupName}>{group.name}</span>
            <span className={s.count}>{group.detail}</span>
          </div>
        )}
        {sketch === "photos" && <Photos />}
        {sketch === "host" && <Host />}
        {sketch === "desktop" && <Desktop name={group.name} />}
      </div>
    </div>
  );
}

// A group's pool of photos.
function Photos() {
  return (
    <div className={s.photos}>
      <span className={s.tall} data-tone="sky" />
      <span data-tone="paper" />
      <span data-tone="field" />
      <span data-tone="signal" />
      <span className={s.wide} data-tone="paper" />
      <span data-tone="pale" />
    </div>
  );
}

const ROLES = [
  { role: "Owner", tone: "sky", w: 38 },
  { role: "Moderator", tone: "field", w: 30 },
  { role: "Staff", tone: "signal", w: 44 },
  { role: "Member", tone: "paper", w: 26 },
  { role: "Member", tone: "pale", w: 34 },
];

// A host's page for a group: its members and the roles they hold.
function Host() {
  return (
    <div className={s.host}>
      <div className={s.tabs}>
        <span data-on>Members</span>
        <span>Roles</span>
        <span>Spaces</span>
        <span>Rules</span>
        <span>Invites</span>
      </div>
      <div className={s.members}>
        {ROLES.map((r, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: a fixed drawing
          <div key={i} className={s.member}>
            <span className={s.face} data-tone={r.tone} />
            <span className={s.line} style={{ width: `${r.w}%` }} />
            <span className={s.role}>{r.role}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const APPS = [
  { name: "Photos", tone: "paper" },
  { name: "Events", tone: "sky" },
  { name: "Board", tone: "paper" },
  { name: "Chat", tone: "signal" },
  { name: "Reading", tone: "paper" },
  { name: "Members", tone: "paper" },
];

// A group's desktop of apps, with an invite arriving as a disc.
function Desktop({ name }: { name: string }) {
  return (
    <div className={s.desktop}>
      <span className={s.desktopName}>{name}</span>
      <div className={s.icons}>
        {APPS.map((a) => (
          <span key={a.name} className={s.icon}>
            <span className={s.tile} data-tone={a.tone} />
            {a.name}
          </span>
        ))}
      </div>
      <span className={s.disc} />
    </div>
  );
}
