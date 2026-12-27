import { otherProjects } from "../data";
import Logo from "./Logo";
import NewTab from "./NewTab";
import Tools from "./Tools";

export default function OtherProjects() {
  return (
    <div className="wrap pad over">
      <h3 className="intro">My other projects</h3>
      {otherProjects.map((project) => (
        <article key={project.title} className="li line">
          <h3>{project.title}</h3>
          <p>{project.desc}</p>
          <div>
            <Tools items={project.tech} />
            {project.source && (
              <NewTab href={project.source} className="src">
                <Logo name="github" />
                View source
              </NewTab>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
