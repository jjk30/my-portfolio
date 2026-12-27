import { experience } from "../data";
import Tools from "./Tools";

export default function Experience() {
  return (
    <section id="experience" className="wrap pad over">
      <h2>Experience</h2>
      {experience.map((job) => (
        <article key={`${job.role} ${job.company}`} className="row line">
          <div>
            <strong>{job.dates}</strong>
            <p className="mute">{job.location}</p>
          </div>
          <div>
            <h3 className="big">{job.role}</h3>
            <p className="mute org">{job.company}</p>
            <ul className="did">
              {job.bullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
            {job.tech.length > 0 && <Tools items={job.tech} />}
          </div>
        </article>
      ))}
    </section>
  );
}
