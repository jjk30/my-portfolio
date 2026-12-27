import localFont from "next/font/local";
import About from "./components/About";
import Certifications from "./components/Certifications";
import Chip from "./components/chip/Chip";
import Contact from "./components/Contact";
import Experience from "./components/Experience";
import GitHub from "./components/GitHub";
import Hero from "./components/Hero";
import Nav from "./components/Nav";
import OtherProjects from "./components/OtherProjects";
import Projects from "./components/Projects";
import References from "./components/References";
import Skills from "./components/Skills";
import Stats from "./components/Stats";
import "./home.css";

const geist = localFont({
  src: "./fonts/geist.woff2",
  weight: "100 900",
  variable: "--font-geist",
  display: "swap",
  adjustFontFallback: false, // home.css names the fallbacks; Geist has no arrow, so "→" uses the system one
});

export default function Home() {
  return (
    <div className={`home ${geist.variable}`}>
      <Nav />
      <Chip />
      <main>
        <Hero />
        <Projects />
        <Stats />
        <OtherProjects />
        <GitHub />
        <About />
        <Skills />
        <Experience />
        <Certifications />
        <References />
      </main>
      <Contact />
    </div>
  );
}
