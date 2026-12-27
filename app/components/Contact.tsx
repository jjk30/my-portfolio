import { EMAIL, GITHUB_URL, LINKEDIN_URL, RESUME_PATH } from "../data";
import CopyEmail from "./CopyEmail";
import Logo from "./Logo";

const [EMAIL_NAME, EMAIL_HOST] = EMAIL.split("@");
const NEW_TAB = { target: "_blank", rel: "noopener noreferrer" };

function GmailIcon() {
  return (
    <svg viewBox="0 0 256 193" aria-hidden="true">
      <path
        fill="#4285f4"
        d="M58.200 192V93.100L27.500 65.100 0 49.500v125.100C0 184.300 7.800 192 17.500 192z"
      />
      <path
        fill="#34a853"
        d="M197.800 192h40.700c9.700 0 17.500-7.900 17.500-17.500V49.500l-31.200 17.800-27 25.800z"
      />
      <path
        fill="#ea4335"
        d="m58.200 93.100-4.200-38.700 4.200-37L128 69.900l69.800-52.500 4.700 35-4.700 40.700L128 145.500z"
      />
      <path
        fill="#fbbc04"
        d="M197.800 17.500v75.600L256 49.500V26.200c0-21.600-24.600-33.900-41.900-20.900z"
      />
      <path
        fill="#c5221f"
        d="m0 49.500 26.800 20.100 31.400 23.500V17.500L41.900 5.200C24.600-7.700 0 4.700 0 26.200z"
      />
    </svg>
  );
}

function LineIcon({ path }: { path: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  );
}

const PHONE =
  "M21 16.500v3a2 2 0 0 1-2.200 2A18 18 0 0 1 2.500 5.200 2 2 0 0 1 4.500 3h3a2 2 0 0 1 2 1.700c.1 1 .3 1.900.6 2.700a2 2 0 0 1-.4 2.100l-1.200 1.200a15 15 0 0 0 4.800 4.800l1.200-1.200a2 2 0 0 1 2.100-.4c.8.3 1.700.5 2.700.6a2 2 0 0 1 1.700 2z";
const DOCUMENT = "M14 2.500H6.500a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8zM14 2.500V8h5.500M8.500 13h7M8.500 17h5";

/** The rows match the five tiles in public/design/contact.webp, in the same order. */
export default function Contact() {
  return (
    <footer id="contact">
      <div className="reach">
        <div className="over">
          <h2>Get in Touch</h2>
          <ul className="ways">
            <li>
              <a href={`mailto:${EMAIL}`}>
                <GmailIcon />
                <span>Email</span>
                <b id="email">
                  {EMAIL_NAME}
                  <wbr />@{EMAIL_HOST}
                </b>
              </a>
              <CopyEmail />
            </li>
            <li>
              <a href="tel:+13128520631">
                <LineIcon path={PHONE} />
                <span>Phone</span>
                <b>+1 (312)-852-0631</b>
              </a>
            </li>
            <li>
              <a href={LINKEDIN_URL} {...NEW_TAB}>
                <Logo name="linkedin" />
                <span>LinkedIn</span>
                <b>jishnu-janardanan</b>
              </a>
            </li>
            <li>
              <a href={GITHUB_URL} {...NEW_TAB}>
                <Logo name="github" />
                <span>GitHub</span>
                <b>jjk30</b>
              </a>
            </li>
            <li>
              <a href={RESUME_PATH} download="Jishnu_Janardanan_Resume.pdf">
                <LineIcon path={DOCUMENT} />
                <span>Resume</span>
                <b>Download PDF</b>
              </a>
            </li>
          </ul>
        </div>
        <div id="orbit" />
      </div>
      <div className="ends over">
        <span className="from">
          <i className="us" aria-hidden="true" />
          Chicago, IL, U.S.A (Authorized to Work)
        </span>
        <span className="from">
          <i className="ae" aria-hidden="true" />
          UAE Golden Visa holder
        </span>
        <span className="mute">© 2026 Jishnu Janardanan</span>
      </div>
    </footer>
  );
}
