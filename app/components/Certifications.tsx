import Image from "next/image";
import { certifications, featuredCertification as featured } from "../data";
import Logo from "./Logo";
import NewTab from "./NewTab";

export default function Certifications() {
  return (
    <section id="certifications" className="wrap pad over">
      <h2>Certifications</h2>
      <article className="nv">
        <Image src="/design/badge.webp" width={200} height={200} alt={featured.badgeAlt} unoptimized />
        <div>
          <h3>{featured.title}</h3>
          <p>{featured.desc}</p>
          <NewTab href={featured.link}>Verify Credential</NewTab>
        </div>
      </article>
      <div>
        {certifications.map((cert) => (
          <article key={cert.title} className="li cert line">
            <div className="who">
              <Logo name={cert.logo} />
              <div>
                <h3>{cert.title}</h3>
                <p className="mute">{cert.issuer}</p>
              </div>
            </div>
            <p>{cert.desc}</p>
            <div>
              <NewTab href={cert.link}>{cert.linkText ?? "Verify Credential"}</NewTab>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
