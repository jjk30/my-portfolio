import { featuredProjects, type FeaturedProject, type ProjectLink } from "../data";
import Logo from "./Logo";
import NewTab from "./NewTab";
import Tools from "./Tools";

const LINK_CLASS = { button: "pill", source: "src", text: undefined };

function ActionLink({ link }: { link: ProjectLink }) {
  return (
    <NewTab href={link.href} className={LINK_CLASS[link.kind]}>
      {link.kind === "source" && <Logo name="github" />}
      {link.label}
    </NewTab>
  );
}

function Feature({ project }: { project: FeaturedProject }) {
  return (
    <article>
      <div className="copy over">
        <h3>{project.title}</h3>
        {project.desc.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        <Tools items={project.tech} />
        <div className="acts">
          {project.links.map((link) => (
            <ActionLink key={link.href} link={link} />
          ))}
        </div>
        {project.orderBook && (
          <p className="mute glonly" id="book" aria-live="polite">
            Simulated order book. Tap it to send an order.
          </p>
        )}
      </div>
    </article>
  );
}

/** Each article pulls its own layer out of the 3D chip as it scrolls into view. */
export default function Projects() {
  return (
    <section id="projects">
      <h2 className="over">Projects</h2>
      {featuredProjects.map((project) => (
        <Feature key={project.title} project={project} />
      ))}
    </section>
  );
}
