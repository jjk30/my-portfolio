import Image from "next/image";

const SCHOOL = "Illinois Institute of Technology logo";

export default function About() {
  return (
    <section id="about" className="wrap pad over">
      <div className="me">
        <div className="ph">
          <Image
            src="/design/portrait.webp"
            alt="Jishnu Janardanan, in an olive overshirt and white T-shirt"
            width={1006}
            height={1058}
            unoptimized // already a small WebP
          />
        </div>
        <div>
          <h2>About Me</h2>
          <p className="say">
            I am a Computer Engineering graduate from Illinois Institute of Technology (May 2026). I like building things that work well and look good.
          </p>
          <p className="mute">
            When I am not coding or designing systems, you will find me watching cricket, playing basketball, or checking out new sneaker drops.
          </p>
          <div className="edu">
            {/* One file for each theme: CSS shows the matching one, and only that one loads. */}
            <Image className="l" src="/design/iit0.webp" width={549} height={122} alt={SCHOOL} unoptimized />
            <Image className="d" src="/design/iit1.webp" width={549} height={122} alt={SCHOOL} unoptimized />
            <p>
              <strong>B.S. Computer Engineering</strong>
              <br />
              <span className="mute">Illinois Institute of Technology, May 2026</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
