// An experiment, for trying the opening two ways: playing on its own, as it
// has, or scrolled through, with the box squeezed and burst as far as the
// page has been scrolled (Liftoff.tsx). It sits in the running head, and in
// the menu on a narrow screen. Take it out once the opening has settled on one.

export type Drive = "play" | "scroll";

const DRIVES: { drive: Drive; label: string }[] = [
  { drive: "play", label: "Autoplay" },
  { drive: "scroll", label: "Scroll" },
];

export function OpeningSwitch({
  value,
  onChange,
  className,
}: {
  value: Drive;
  onChange: (drive: Drive) => void;
  className?: string;
}) {
  return (
    <fieldset className={className} aria-label="How the opening plays">
      {DRIVES.map(({ drive, label }) => (
        <button
          key={drive}
          type="button"
          aria-pressed={value === drive}
          onClick={() => onChange(drive)}
        >
          {label}
        </button>
      ))}
    </fieldset>
  );
}
