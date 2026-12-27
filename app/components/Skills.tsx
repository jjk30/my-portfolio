import { skillGroups } from "../data";
import Logo from "./Logo";
import Tools from "./Tools";

export default function Skills() {
  return (
    <section id="skills" className="wrap pad over">
      <h2>Technical Skills</h2>
      {skillGroups.map((group) => (
        <div key={group.title} className="row line">
          <h3>
            {group.title}
            {group.logo && <Logo name={group.logo} />}
          </h3>
          <Tools items={group.skills} className={group.inline ? "grid inline" : "grid"} />
        </div>
      ))}
    </section>
  );
}
