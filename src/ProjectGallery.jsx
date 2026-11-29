import { useEffect, useRef, useState } from 'react';

const scrollSceneQuery = '(min-width: 768px) and (min-height: 740px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';
const stackedLayoutQuery = '(max-width: 700px)';
const scrollTravelRatio = 1.35;

const projects = [
  {
    id: 'stms',
    title: 'STMS',
    type: 'Procurement platform',
    summary: 'From purchase requests to tender awards in one workflow.',
    technologies: ['ASP.NET Core MVC', 'EF Core', 'SQL Server'],
    image: 'stms',
    imageAlt: 'STMS procurement platform home page',
    detailImage: 'tender',
    detailImageAlt: 'Tender details and progress in the STMS workspace',
    description: 'Sourcing & Tender Management System connects purchase approvals, tender publication, supplier bids, evaluations, and award decisions in one application.',
    details: [
      'Convert approved purchase requests into tenders and invite eligible suppliers.',
      'Accept itemized bids, draft submissions, and supporting documents before deadlines.',
      'Run technical and financial evaluations, committee voting, and award recording.',
      'Manage access across seven roles using ASP.NET Core Identity and tender-specific permissions.',
    ],
    links: [
      { label: 'Live demo', href: 'https://stms-khasawneh.runasp.net/' },
      { label: 'GitHub repository', href: 'https://github.com/M-Khasawneh/STMS' },
    ],
  },
  {
    id: 'triplus',
    title: 'Triplus',
    type: 'Graduation project',
    summary: 'A tourism booking platform for travelers and tour companies.',
    technologies: ['React', 'Laravel', 'MySQL'],
    image: 'triplus',
    imageAlt: 'Triplus tourism platform welcome page',
    description: 'A tourism platform with dedicated workflows for travelers, tour companies, and administrators.',
    details: [
      'Travelers browse destinations and travel packages, manage bookings, and leave reviews.',
      'Tour companies manage their listings, offers, and reservations.',
      'Administrators manage accounts and moderate platform content.',
    ],
    links: [{ label: 'GitHub repository', href: 'https://github.com/M-Khasawneh/Graduation-Project' }],
  },
  {
    id: 'mirhal',
    title: 'Mirhal',
    type: 'Car rental marketplace',
    status: 'In development',
    summary: 'Compare rental prices and reserve vehicles in one place.',
    technologies: ['ASP.NET Core MVC', 'EF Core', 'SQL Server'],
    description: 'A car rental marketplace currently in development, with dedicated workflows for customers, rental companies, and administrators.',
    details: [
      'Customers will find available vehicles, compare prices, and reserve a car.',
      'Rental companies will manage vehicles, pricing, and reservations.',
      'Administrators will review company documents and oversee marketplace operations.',
    ],
    links: [],
  },
];

function ProjectStatus({ status }) {
  return status ? <p className="gallery-status">{status}</p> : null;
}

function ProjectArt({ project, assets }) {
  return (
    <div className={`gallery-art gallery-art--${project.id}`}>
      {project.image ? (
        <figure className="gallery-window">
          <div className="gallery-window-bar" aria-hidden="true"><i /><i /><i /></div>
          <img src={assets[project.image]} alt={project.imageAlt} loading="lazy" />
        </figure>
      ) : (
        <div className="gallery-mirhal" aria-hidden="true">
          <i /><i /><i />
          <span lang="ar" dir="rtl">مرحال</span>
        </div>
      )}
      <ProjectStatus status={project.status} />
    </div>
  );
}

export default function ProjectGallery({ assets }) {
  const section = useRef(null);
  const scene = useRef(null);
  const track = useRef(null);
  const scrollScene = useRef(null);
  const dialog = useRef(null);
  const opener = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [stacked, setStacked] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);

  useEffect(() => {
    const container = section.current;
    const frame = scene.current;
    const gallery = track.current;
    const desktop = window.matchMedia(scrollSceneQuery);
    const compact = window.matchMedia(stackedLayoutQuery);
    let animationFrame = 0;

    const sync = () => {
      const maxScroll = gallery.scrollWidth - gallery.clientWidth;
      const position = gallery.scrollLeft;
      const cards = Array.from(gallery.children);
      const closest = cards.reduce((best, card, index) => {
        const distance = Math.abs(position - Math.min(maxScroll, card.offsetLeft));
        return distance < best.distance ? { distance, index } : best;
      }, { distance: Infinity, index: 0 });
      setActiveIndex(closest.index);
    };

    const scrollSceneOffset = () => {
      const { inset, startPadding, travel, width } = scrollScene.current;
      const distance = inset - container.getBoundingClientRect().top - startPadding;
      return Math.max(0, Math.min(1, distance / travel)) * width;
    };

    const paint = () => {
      animationFrame = 0;
      if (scrollScene.current) gallery.scrollLeft = scrollSceneOffset();
    };

    const updatePosition = () => {
      if (scrollScene.current && !animationFrame) animationFrame = window.requestAnimationFrame(paint);
    };

    const measure = () => {
      setStacked(compact.matches);
      const width = gallery.scrollWidth - gallery.clientWidth;
      const inset = Number.parseFloat(window.getComputedStyle(frame).top);
      const startPadding = Number.parseFloat(window.getComputedStyle(container).paddingBlockStart);
      const travel = Math.ceil(width * scrollTravelRatio);
      const canPin = desktop.matches && width > 0 && frame.offsetHeight + inset + 16 <= window.innerHeight;

      scrollScene.current = canPin ? { width, travel, inset, startPadding } : null;
      container.classList.toggle('gallery--scroll-scene', canPin);
      if (canPin) {
        container.style.setProperty('--gallery-travel', `${travel}px`);
        updatePosition();
      } else {
        container.style.removeProperty('--gallery-travel');
      }
      sync();
    };

    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    gallery.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('scroll', updatePosition, { passive: true });
    window.addEventListener('resize', measure);
    desktop.addEventListener('change', measure);
    measure();

    return () => {
      window.cancelAnimationFrame(animationFrame);
      observer.disconnect();
      gallery.removeEventListener('scroll', sync);
      window.removeEventListener('scroll', updatePosition);
      window.removeEventListener('resize', measure);
      desktop.removeEventListener('change', measure);
      container.classList.remove('gallery--scroll-scene');
      container.style.removeProperty('--gallery-travel');
      scrollScene.current = null;
    };
  }, []);

  useEffect(() => {
    if (selectedProject && !dialog.current.open) dialog.current.showModal();
  }, [selectedProject]);

  function goTo(index, immediate = false) {
    const card = track.current.children[index];
    if (!card) return;

    const behavior = immediate || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
    const pinned = scrollScene.current;
    if (pinned) {
      const { inset, startPadding, travel, width } = pinned;
      const start = window.scrollY + section.current.getBoundingClientRect().top + startPadding - inset;
      const progress = Math.min(card.offsetLeft, width) / width;
      window.scrollTo({ top: start + progress * travel, behavior });
      return;
    }

    track.current.scrollTo({ left: card.offsetLeft, behavior });
  }

  function keepCardInView(event) {
    if (!scrollScene.current) return;
    const card = event.target.closest('.gallery-card');
    if (!card) return;
    const viewport = event.currentTarget.getBoundingClientRect();
    const target = event.target.getBoundingClientRect();
    if (target.left < viewport.left || target.right > viewport.right) {
      goTo(Array.prototype.indexOf.call(track.current.children, card), true);
    }
  }

  function onTrackKeyDown(event) {
    if (event.target !== event.currentTarget) return;
    switch (event.key) {
      case 'ArrowLeft':
        event.preventDefault();
        goTo(activeIndex - 1);
        break;
      case 'ArrowRight':
        event.preventDefault();
        goTo(activeIndex + 1);
        break;
      case 'Home':
        event.preventDefault();
        goTo(0);
        break;
      case 'End':
        event.preventDefault();
        goTo(projects.length - 1);
        break;
    }
  }

  function closeDetails() {
    setSelectedProject(null);
    opener.current?.focus({ preventScroll: true });
  }

  return (
    <section className="gallery" id="projects" ref={section} aria-labelledby="gallery-title">
      <div className="shell gallery-scene" ref={scene}>
        <div className="gallery-heading">
          <h2 id="gallery-title">Selected work<span>.</span></h2>
          <div className="gallery-controls">
            <span className="gallery-position" aria-live="polite">{activeIndex + 1} / {projects.length}</span>
            <button type="button" aria-label="Previous project" aria-controls="gallery-track" disabled={activeIndex === 0} onClick={() => goTo(activeIndex - 1)}>←</button>
            <button type="button" aria-label="Next project" aria-controls="gallery-track" disabled={activeIndex === projects.length - 1} onClick={() => goTo(activeIndex + 1)}>→</button>
          </div>
        </div>

        <div
          className="gallery-track"
          id="gallery-track"
          ref={track}
          role="region"
          aria-label="Project gallery"
          tabIndex={stacked ? undefined : 0}
          onKeyDown={stacked ? undefined : onTrackKeyDown}
          onFocusCapture={keepCardInView}
        >
          {projects.map((project) => (
            <article className="gallery-card" id={`project-${project.id}`} key={project.id}>
              <ProjectArt assets={assets} project={project} />
              <div className="gallery-card-copy">
                <div>
                  <p className="gallery-type">{project.type}</p>
                  <h3>{project.title}</h3>
                </div>
                <p className="gallery-summary">{project.summary}</p>
                <ul className="gallery-tags" aria-label="Technologies">
                  {project.technologies.map((technology) => <li key={technology}>{technology}</li>)}
                </ul>
                <button type="button" className="gallery-details" aria-label={`Project details for ${project.title}`} onClick={(event) => {
                  opener.current = event.currentTarget;
                  setSelectedProject(project);
                }}>Project details <span aria-hidden="true">↗</span></button>
              </div>
            </article>
          ))}
        </div>
      </div>

      <dialog className="gallery-dialog" ref={dialog} aria-labelledby="gallery-dialog-title" onClose={closeDetails} onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current.close();
      }}>
        {selectedProject && (
          <div className="gallery-dialog-content">
            <button type="button" className="gallery-close" aria-label="Close project details" onClick={() => dialog.current.close()}>×</button>
            <p className="gallery-type">{selectedProject.type}</p>
            <h2 id="gallery-dialog-title">{selectedProject.title}</h2>
            <ProjectStatus status={selectedProject.status} />
            <p className="gallery-summary">{selectedProject.description}</p>
            {selectedProject.detailImage && <img className="gallery-dialog-image" src={assets[selectedProject.detailImage]} alt={selectedProject.detailImageAlt} />}
            <ul className="gallery-dialog-list">
              {selectedProject.details.map((detail) => <li key={detail}>{detail}</li>)}
            </ul>
            {selectedProject.links.length > 0 && (
              <div className="gallery-dialog-links">
                {selectedProject.links.map(({ label, href }) => <a href={href} key={href}>{label} <span aria-hidden="true">↗</span></a>)}
              </div>
            )}
          </div>
        )}
      </dialog>
    </section>
  );
}
