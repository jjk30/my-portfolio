import { RESUME_PATH } from "../data";

export default function Hero() {
  return (
    <section id="home">
      <h1>
        <small>Hi, I&apos;m</small>Jishnu Janardanan
      </h1>
      {/* On phones, the space kept for the 3D chip. */}
      <div id="spot" aria-hidden="true" />
      <div className="low over">
        <div>
          <p>
            <strong>Software Engineer | B.S. in Computer Engineering from Illinois Institute of Technology</strong>
          </p>
          <p className="mute">
            Building scalable applications with React and AWS. Passionate about clean code and delivering great user experiences.
          </p>
        </div>
        <div>
          <p className="mute glonly" id="hint">
            Grab the chip to spin it. Scroll to open it.
          </p>
          <div className="acts">
            <a className="pill" href="#contact">
              Get in Touch
            </a>
            <a href={RESUME_PATH} download="Jishnu_Janardanan_Resume.pdf">
              Download Resume
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
