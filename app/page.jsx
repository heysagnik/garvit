import Image from 'next/image';
import Chapters from './Chapters';
import Chat from './Chat';
import Stage from './Stage';
import Wordmark from './Wordmark';

const EMAIL = 'teamgarvit@vitbhopal.ac.in';

function Chapter({ n, title, text, rows, children }) {
  return (
    <section className="chapter">
      <div className="lead">
        <span className="num">.0{n}</span>
        <h2>{title}</h2>
        <p>{text}</p>
      </div>
      <div className="side">
        <dl>
          {rows.map(([term, value]) => (
            <div key={term}><dt>{term}</dt><dd>{value}</dd></div>
          ))}
        </dl>
        {children}
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <div className="site">
      <div className="sky" aria-hidden="true" />
      <Stage />

      <header className="nav">
        <a className="brand" href="/">
          <img src="/assets/shield.png" alt="" width="30" height="33" />
          Team GarVIT
        </a>
      </header>

      <main className="rail">
        <div className="view">
        <div className="track">
        <section className="chapter intro">
          <h1>
            <span className="team">Team</span>
            <Wordmark />
            Electric ATV. Built at VIT Bhopal.
          </h1>
          <p className="hint">Scroll to look around. Drag to turn the car.</p>
        </section>

        <Chapter n={1} title="Performance" text="An off-road ATV from our E-BAJA team, made to keep moving when the road stops."
          rows={[['Top speed', '68 km/h'], ['Ground clearance', '14 in'], ['Ex-showroom', '₹9,99,999']]}>
          <p className="fine">Speed under normal operating conditions. Price before taxes and registration.</p>
        </Chapter>

        <Chapter n={2} title="Tube frame" text="Fade out the panels and wheels and this is what carries you: an open tubular roll cage around the driver."
          rows={[['Cage', 'Open tubular'], ['Tubing', 'AISI 4130 steel']]}>
          <p className="fine">The car shown is a 3D illustration, not the CAD model.</p>
        </Chapter>

        <Chapter n={3} title="After you buy" text="The people who built it look after it."
          rows={[['Pickup and drop for repairs', 'Free'], ['Support chat', '24/7'], ['Warranty', 'By email']]}>
          <a className="more" href={`mailto:${EMAIL}`}>{EMAIL}</a>
        </Chapter>

        <Chapter n={4} title="On the track" text="How the team has placed in competition."
          rows={[['E-BAJA 25 sales presentation', 'AIR 1'], ['Armageddon race', 'AIR 1'], ['Mega ATV Championship', 'AIR 3']]} />

        <section className="chapter photos">
          <div className="lead">
            <span className="num">.05</span>
            <h2>In the metal</h2>
          </div>
          <div className="shots">
            <Image loading="eager" fetchPriority="low" src="/photos/road.jpg" width={1440} height={1800} sizes="(min-width: 900px) 33vw, 100vw" alt="ATV number E11 on a tree-lined road" />
            <Image loading="eager" fetchPriority="low" src="/photos/campus.jpg" width={1440} height={1800} sizes="(min-width: 900px) 33vw, 50vw" alt="Yellow and black ATV number E42 on campus" />
            <Image loading="eager" fetchPriority="low" src="/photos/dirt.jpg" width={828} height={828} sizes="(min-width: 900px) 33vw, 50vw" alt="ATV number E23 on a dirt track" />
          </div>
        </section>
      </div>
        </div>
        {[0, 1, 2, 3, 4, 5].map(i => <i key={i} className="snap" style={{ '--i': i }} aria-hidden="true" />)}
      </main>

      <footer className="hud">
        <div className="social">
          <a href="https://www.instagram.com/teamgarvitracing_tgr/" target="_blank" rel="noopener">Instagram</a>
          <a href="https://www.linkedin.com/company/team-garvit/" target="_blank" rel="noopener">LinkedIn</a>
          <a href="https://www.youtube.com/@garvitteam4256" target="_blank" rel="noopener">YouTube</a>
        </div>
        <Chapters />
        <button className="order" type="button" popoverTarget="support">Ask support</button>
      </footer>

      <div id="support" className="popover" popover="auto">
        <Chat popover="support" />
      </div>
    </div>
  );
}
