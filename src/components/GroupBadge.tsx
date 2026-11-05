import type { CSSProperties } from "react";
import type { ExampleGroup } from "@/content/groups";
import s from "./GroupBadge.module.css";
import { Icon } from "./Icon";

// A group as a little cluster of people with its name underneath, the way
// groups appear floating in the sky.
export function GroupBadge({
  group,
  className,
  style,
}: {
  group: ExampleGroup;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div className={`${s.badge} ${className ?? ""}`} style={style}>
      <div className={s.faces} aria-hidden="true">
        {group.people.map((p, i) => (
          <span key={p.initial + p.color} style={{ "--c": p.color, "--i": i } as CSSProperties}>
            {p.initial}
          </span>
        ))}
      </div>
      <div className={s.tag}>
        <Icon name={group.icon} size={16} />
        <strong>{group.name}</strong>
        <span>{group.detail}</span>
      </div>
    </div>
  );
}
