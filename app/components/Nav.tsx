import { navLinks, RESUME_PATH } from "../data";
import NewTab from "./NewTab";
import ThemeSwitch from "./ThemeSwitch";

export default function Nav() {
  return (
    <header>
      <div className="top">
        <a href="#home" aria-label="JJ30, back to top">
          JJ30
        </a>
        <nav aria-label="Sections">
          {navLinks.map(({ label, id }) => (
            <a key={id} href={`#${id}`}>
              {label}
            </a>
          ))}
          <NewTab href={RESUME_PATH}>Resume</NewTab>
        </nav>
        <ThemeSwitch />
      </div>
    </header>
  );
}
