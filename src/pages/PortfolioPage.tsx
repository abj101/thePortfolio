import type { ReactNode } from "react";
import { FaEnvelope, FaGithub, FaLinkedin } from "react-icons/fa";
import { Link } from "react-router-dom";
import { FEATURED, PROJECTS, type Project } from "../data/projects";
import { Cover } from "./ProjectPage";
import styles from "./PortfolioPage.module.css";

const external = { target: "_blank", rel: "noreferrer" } as const;

const view = (project: Project) => (
  <Link className={`${styles.secondaryAction} ${styles.viewLink}`} to={`/projects/${project.slug}`}>
    View Project
  </Link>
);

const card = (project: Project) => (
  <li key={project.slug}>
    <article className={styles.card}>
      <div className={styles.media} aria-hidden="true">
        <Cover project={project} />
      </div>
      <div className={styles.cardBody}>
        <div className={styles.cardHeader}>
          <h3 className={styles.cardTitle}>{project.title}</h3>
          {project.status && <span className={styles.badge}>{project.status}</span>}
        </div>
        <p className={styles.tagline}>{project.tagline}</p>
        <p className={styles.techLine}>{project.tech.join(" · ")}</p>
        <div className={styles.cardActions}>
          {project.playUrl && (
            <a className={styles.primaryAction} href={project.playUrl} {...external}>
              Play
            </a>
          )}
          {view(project)}
        </div>
      </div>
    </article>
  </li>
);

// Wide card for the headline projects; `action` is the bold link beside View Project.
const banner = (project: Project, action?: ReactNode) => (
  <article className={styles.featured} aria-labelledby={`${project.slug}-title`}>
    <div className={styles.featuredMedia}>
      <Cover project={project} />
    </div>
    <div className={styles.featuredBody}>
      <div className={styles.cardHeader}>
        <h3 id={`${project.slug}-title`} className={styles.featuredTitle}>
          {project.title}
        </h3>
        {project.status && <span className={styles.badge}>{project.status}</span>}
      </div>
      <p className={styles.featuredTagline}>{project.tagline}</p>
      {project.summary && <p className={styles.featuredSummary}>{project.summary}</p>}
      <p className={styles.techLine}>{project.tech.join(" · ")}</p>
      <div className={styles.featuredActions}>
        {action}
        {view(project)}
      </div>
    </div>
  </article>
);

const [secondHand, ...rest] = PROJECTS;
const SECOND_HAND_SUMMARY =
  "No training on the game and no access to its memory: it reads the screen, builds a model of the world, predicts what each action will do, and checks itself against what happens.";

export function PortfolioPage() {
  return (
    <div className={styles.page}>
      <header className={`${styles.hero} ${styles.topbar}`}>
        <div className={styles.intro}>
          <h1 className={styles.name}>AYUSH BANDOPADHYAY</h1>
          <p className={styles.specialization}>AI Engineer · Game Developer</p>
          <p className={styles.bio}>
            I build AI systems that see, listen and act: an agent that plays games from the screen
            alone, a voice assistant that runs entirely on your computer, a live fact-checker. I
            came to AI through making games, and I still make them.
          </p>
        </div>

        <nav className={styles.contact} aria-label="Contact links">
          <a href="#resume">Resume</a>
          <a href="https://github.com/abj101" aria-label="GitHub" title="GitHub" {...external}>
            <FaGithub aria-hidden />
          </a>
          <a
            href="https://www.linkedin.com/in/ayushbandopadhyay"
            aria-label="LinkedIn"
            title="LinkedIn"
            {...external}
          >
            <FaLinkedin aria-hidden />
          </a>
          <a href="mailto:ayushbj1@gmail.com" aria-label="Email" title="Email">
            <FaEnvelope aria-hidden />
          </a>
        </nav>
      </header>

      <section className={styles.projects} aria-labelledby="projects-heading">
        <h2 id="projects-heading" className={styles.sectionTitle}>
          Projects
        </h2>

        {banner(
          { ...secondHand, summary: SECOND_HAND_SUMMARY },
          secondHand.repoUrl && (
            <a className={styles.primaryAction} href={secondHand.repoUrl} {...external}>
              GitHub
            </a>
          ),
        )}

        <ul className={styles.grid}>{rest.slice(0, 4).map(card)}</ul>

        {banner(
          FEATURED,
          <Link className={styles.primaryAction} to="/play">
            Enter Experience
          </Link>,
        )}

        <ul className={styles.grid}>{rest.slice(4).map(card)}</ul>
      </section>

      <footer className={styles.footer}>
        <Link to="/about">About</Link>
        <span aria-hidden="true">·</span>
        <Link to="/contact">Contact</Link>
      </footer>
    </div>
  );
}
