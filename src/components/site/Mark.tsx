import s from "./mark.module.css";

// The mark: a box with one wall missing, and the group, a square of signal
// orange, just out of it. The same as Liftoff's running head.
export function Mark() {
  return <span className={s.mark} aria-hidden="true" />;
}
