import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowDown, ArrowDownToLine, ArrowUpRight } from 'lucide-react';
import {
  siBootstrap, siCss, siDotnet, siGit, siGithub, siHtml5, siJavascript,
  siLaravel, siMysql, siReact, siTailwindcss,
} from 'simple-icons';
import ProjectGallery from './ProjectGallery.jsx';
import Credential from './Credential.jsx';

const github = 'https://github.com/M-Khasawneh';
const linkedin = 'https://www.linkedin.com/in/mohammad-khasawneh/';
const email = 'mailto:m.khasawneh.a@gmail.com';
const legacySections = new Map([['home', 'top'], ['experience', 'training'], ['services', 'skills']]);
const sections = [
  ['About', '#about'],
  ['Projects', '#projects'],
  ['Skills', '#skills'],
  ['Training', '#training'],
  ['Contact', '#contact'],
];
const skillGroups = [
  ['Frontend', ['React', 'JavaScript', 'HTML5', 'CSS3', 'Tailwind CSS', 'Bootstrap']],
  ['Backend', ['C#', '.NET', 'ASP.NET Core MVC', 'Entity Framework Core', 'LINQ', 'Laravel']],
  ['Data', ['SQL Server', 'MySQL', 'Relational modeling']],
  ['Tools', ['Git', 'GitHub', 'Visual Studio', 'VS Code', 'SSMS']],
];
const skillIcons = {
  '.NET': siDotnet, Bootstrap: siBootstrap, CSS3: siCss, Git: siGit,
  GitHub: siGithub, HTML5: siHtml5, JavaScript: siJavascript, Laravel: siLaravel,
  MySQL: siMysql, React: siReact, 'Tailwind CSS': siTailwindcss,
};

function SkillBadge({ skill }) {
  const [showLogo, setShowLogo] = useState(false);
  const icon = skillIcons[skill];
  if (!icon) return <span className="skill-chip">{skill}</span>;

  return (
    <button type="button" className="skill-chip skill-chip--logo" aria-label={`${skill} logo`}
      aria-pressed={showLogo} onClick={() => setShowLogo(!showLogo)} style={{ '--skill-color': `#${icon.hex}` }}
    >
      <span>{skill}</span>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icon.path} /></svg>
    </button>
  );
}

function PageHeader({ resume }) {
  return (
    <header className="site-header">
      <div className="scroll-progress" aria-hidden="true" />
      <div className="shell header-layout">
        <a href="#top" className="monogram" aria-label="Home"><span>MK</span><span aria-hidden="true">.</span></a>
        <nav aria-label="Main navigation">
          {sections.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
        </nav>
        <a id="CV" className="resume-link" href={resume} download="Mohammad_Khasawneh_CV.pdf">Resume <ArrowDownToLine size={15} aria-hidden="true" /></a>
      </div>
    </header>
  );
}

function locateSpotlight(event) {
  if (event.pointerType !== 'mouse') return;
  const target = event.currentTarget;
  const bounds = target.getBoundingClientRect();
  target.style.setProperty('--spot-x', `${event.clientX - bounds.left}px`);
  target.style.setProperty('--spot-y', `${event.clientY - bounds.top}px`);
}

function Hero({ portrait }) {
  return (
    <section id="top" className="hero" aria-labelledby="hero-title">
      <div className="shell hero-layout">
        <div className="hero-copy">
          <p className="eyebrow hero-role">Full-stack developer</p>
          <h1 id="hero-title"><span>Mohammad</span> <span>Khasawneh<span className="name-period" aria-hidden="true">.</span></span></h1>
          <p className="hero-intro">I build web applications with <strong>.NET and React</strong>, from sourcing and tenders to travel booking.</p>
          <div className="hero-actions">
            <a className="action action-solid" href="#projects">View projects <ArrowDown size={17} aria-hidden="true" /></a>
            <a className="action action-plain" href="#contact">Get in touch <ArrowUpRight size={16} aria-hidden="true" /></a>
          </div>
        </div>
        <figure className="portrait">
          <div className="portrait-frame" onPointerMove={locateSpotlight}>
            <img src={portrait} width="900" height="1350" alt="Portrait of Mohammad Khasawneh" fetchPriority="high" />
            <div className="portrait-tone" aria-hidden="true" />
            <div className="portrait-focus" aria-hidden="true" />
          </div>
          <figcaption className="eyebrow"><span>Amman, Jordan</span><a href={github}>GitHub <ArrowUpRight size={13} aria-hidden="true" /></a></figcaption>
        </figure>
      </div>
    </section>
  );
}

function About({ portrait }) {
  return (
    <section className="about-scene scene-light" id="about" aria-labelledby="about-title">
      <div className="about-stage">
        <div className="shell about-layout">
          <div className="about-copy" data-reveal>
            <p className="eyebrow section-label">About me</p>
            <h2 id="about-title">Built around<br />real workflows<span>.</span></h2>
            <p>I’m a Computer Science graduate based in Amman. I build responsive interfaces, model relational data, and write the authorization rules that keep each user in the right workflow.</p>
            <a href="#training" className="text-link">Education and training <ArrowUpRight size={16} aria-hidden="true" /></a>
          </div>
          <Credential portrait={portrait} />
        </div>
      </div>
    </section>
  );
}

function SkillsAndTraining() {
  return (
    <div className="scene-light">
      <section className="shell skills" id="skills" aria-labelledby="skills-title">
        <div className="split-heading" data-reveal>
          <p className="eyebrow section-label">Skills</p>
          <h2 id="skills-title">My technical stack<span>.</span></h2>
        </div>
        <div className="stack-grid" data-reveal>
          {skillGroups.map(([label, skills]) => (
            <article key={label}>
              <h3>{label}</h3>
              <ul>{skills.map((skill) => <li key={skill}><SkillBadge skill={skill} /></li>)}</ul>
            </article>
          ))}
        </div>
      </section>
      <section className="shell training" id="training" aria-labelledby="training-title">
        <div className="split-heading" data-reveal>
          <h2 id="training-title">Education<br />&amp; training<span>.</span></h2>
        </div>
        <div className="training-list" data-reveal>
          <article>
            <p className="eyebrow">2022 – 2026</p>
            <div><h3>Bachelor of Computer Science</h3><p>Al-Balqa Applied University</p></div>
          </article>
          <article>
            <p className="eyebrow">2 months</p>
            <div><h3>Training at Coders</h3><p>C#, .NET, ASP.NET MVC, Entity Framework, and SQL.</p></div>
          </article>
        </div>
      </section>
    </div>
  );
}

function prepareEmail(event) {
  event.preventDefault();
  const values = new FormData(event.currentTarget);
  const message = encodeURIComponent(values.get('message').trim());
  const subject = encodeURIComponent(values.get('subject').trim());
  window.location.assign(`${email}?subject=${subject}&body=${message}`);
}

function Contact() {
  return (
    <footer id="contact" aria-labelledby="contact-title">
      <div className="shell">
        <div className="contact-layout" data-reveal>
          <div>
            <p className="eyebrow">Available for junior full-stack roles</p>
            <h2 id="contact-title">Let’s talk<span>.</span></h2>
            <a className="action action-plain" href={email}>Email me directly <ArrowUpRight size={17} aria-hidden="true" /></a>
          </div>
          <form className="contact-form" id="contact-form" onSubmit={prepareEmail}>
            <label htmlFor="contact-subject">Subject</label>
            <input id="contact-subject" name="subject" required maxLength={140} />
            <label htmlFor="contact-message">Message</label>
            <textarea id="contact-message" name="message" required maxLength={2000} rows={4} />
            <button className="action action-solid" type="submit">Open email draft <ArrowUpRight size={17} aria-hidden="true" /></button>
          </form>
        </div>
        <div className="footer-line">
          <small>© {new Date().getFullYear()} Mohammad Khasawneh</small>
          <nav aria-label="Footer navigation">
            <a href={github}>GitHub <ArrowUpRight size={13} aria-hidden="true" /></a>
            <a href={linkedin}>LinkedIn <ArrowUpRight size={13} aria-hidden="true" /></a>
            <a href="#top">Back to top ↑</a>
          </nav>
        </div>
      </div>
    </footer>
  );
}

function usePageMotion() {
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const progress = document.querySelector('.scroll-progress');
    const update = () => {
      const availableScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (availableScroll > 0) progress.style.setProperty('--progress', window.scrollY / availableScroll);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    const reveal = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        target.classList.remove('awaiting-reveal');
        reveal.unobserve(target);
      }
    }, { rootMargin: '0px 0px -8% 0px' });
    if (!reducedMotion.matches) {
      for (const item of document.querySelectorAll('[data-reveal]')) {
        if (item.getBoundingClientRect().top < innerHeight) continue;
        item.classList.add('awaiting-reveal');
        reveal.observe(item);
      }
    }
    return () => {
      reveal.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);
}

function App({ assets }) {
  usePageMotion();
  useEffect(() => {
    function restoreSection(initial = false) {
      const requested = window.location.hash.slice(1);
      const alias = legacySections.get(requested);
      if (!initial && !alias) return;
      if (alias) window.history.replaceState(window.history.state, '', `#${alias}`);
      document.getElementById(alias ?? requested)?.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
    const restoreLegacySection = () => restoreSection();
    restoreSection(true);
    window.addEventListener('hashchange', restoreLegacySection);
    return () => window.removeEventListener('hashchange', restoreLegacySection);
  }, []);

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <PageHeader resume={assets.resume} />
      <main id="main">
        <Hero portrait={assets.portrait} />
        <About portrait={assets.portrait} />
        <ProjectGallery assets={assets} />
        <SkillsAndTraining />
      </main>
      <Contact />
    </>
  );
}

const assets = JSON.parse(document.getElementById('portfolio-assets').textContent);
createRoot(document.getElementById('root')).render(<App assets={assets} />);
