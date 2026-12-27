import NewTab from "./NewTab";

export default function References() {
  return (
    <section className="wrap pad over refs">
      <div className="row">
        <h2>References</h2>
        <div className="did">
          <div>
            <NewTab href="https://www.iit.edu/directory/people/won-jae-yi">Professor Won-Jae Yi</NewTab>
            <p>
              Associate Teaching Professor of Electrical and Computer Engineering
              <br />
              Illinois Institute of Technology
            </p>
          </div>
          <p className="mute">
            3301 S Dearborn St, Chicago, IL 60616
            <br />
            Email: wyi3@iit.edu
            <br />
            Phone: (312) 567-3327
            <br />
            Office: Seigel Hall 316
          </p>
        </div>
      </div>
    </section>
  );
}
