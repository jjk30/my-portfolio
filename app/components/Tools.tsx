import type { Tool } from "../data";
import Logo from "./Logo";

/** A list of tools, each with its logo when it has one. */
export default function Tools({ items, className = "tech" }: { items: Tool[]; className?: string }) {
  return (
    <ul className={className}>
      {items.map(({ name, logo }) => (
        <li key={name}>
          {logo && <Logo name={logo} />}
          <span>{name}</span>
        </li>
      ))}
    </ul>
  );
}
