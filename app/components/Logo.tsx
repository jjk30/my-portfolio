import { logos, type LogoName } from "../logos";

const CELL = 28;

/** Decorative logo from the sprite sheet. It always sits next to its name. */
export default function Logo({ name }: { name: LogoName }) {
  const [column, row] = logos[name];
  return (
    <i aria-hidden="true" className="lg" style={{ backgroundPosition: `${-column * CELL}px ${-row * CELL}px` }} />
  );
}
