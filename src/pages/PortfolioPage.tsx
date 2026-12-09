import { Link } from "react-router-dom";
import { FEATURED, PROJECTS, type Project } from "../data/projects";
import { Cover } from "./ProjectPage";
import styles from "./PortfolioPage.module.css";

const card = (project: Project) => (
            <li key={project.slug}>
              <article className={styles.card}>
                <div className={styles.media} aria-hidden="true">
                  <Cover project={project} />
                </div>
                <div className={styles.cardBody}>
                  <div className={styles.cardHeader}>
                    <h3 className={styles.cardTitle}>{project.title}</h3>
                    {project.status && (
                      <span className={styles.badge}>{project.status}</span>
                    )}
                  </div>
                  <p className={styles.tagline}>{project.tagline}</p>
                  <ul className={styles.tech}>
                    {project.tech.map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
                  <div className={styles.cardActions}>
                    {project.playUrl && (
                      <a
                        className={styles.primaryAction}
                        href={project.playUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Play
                      </a>
                    )}
                    <Link
                      className={`${styles.secondaryAction} ${styles.viewLink}`}
                      to={`/projects/${project.slug}`}
                    >
                      View Project
                    </Link>
                  </div>
                </div>
              </article>
            </li>
);

export function PortfolioPage() {
  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <h1 className={styles.name}>AYUSH BANDOPADHYAY</h1>
        <p className={styles.specialization}>
          Software Engineer — Systems, Apps &amp; Games
        </p>
        <p className={styles.stack}>Rust · Swift · Python · TypeScript · C#</p>

        <nav className={styles.contact} aria-label="Contact links">
          <a href="#resume">Resume</a>
          <span aria-hidden="true">·</span>
          <a href="https://github.com/abj101" target="_blank" rel="noreferrer">
            GitHub
          </a>
          <span aria-hidden="true">·</span>
          <a href="https://www.linkedin.com/in/ayushbandopadhyay" target="_blank" rel="noreferrer">
            LinkedIn
          </a>
          <span aria-hidden="true">·</span>
          <a href="mailto:ayushbj1@gmail.com">Email</a>
        </nav>
      </header>

      <section className={styles.projects} aria-labelledby="projects-heading">
        <h2 id="projects-heading" className={styles.sectionTitle}>
          Projects
        </h2>

        <ul className={styles.grid}>{PROJECTS.slice(0, 4).map(card)}</ul>

        <article className={styles.featured} aria-labelledby="featured-title">
          <div className={styles.featuredMedia}>
            <Cover project={FEATURED} />
          </div>
          <div className={styles.featuredBody}>
            <h3 id="featured-title" className={styles.featuredTitle}>
              {FEATURED.title}
            </h3>
            <p className={styles.tagline}>{FEATURED.tagline}</p>
            <ul className={styles.tech}>
              {FEATURED.tech.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
            <div className={styles.featuredActions}>
              <Link className={styles.primaryAction} to="/play">
                Enter Experience
              </Link>
              <Link
                className={`${styles.secondaryAction} ${styles.viewLink}`}
                to={`/projects/${FEATURED.slug}`}
              >
                View Project
              </Link>
            </div>
          </div>
        </article>

        <ul className={styles.grid}>{PROJECTS.slice(4).map(card)}</ul>
      </section>

      <footer className={styles.footer}>
        <Link to="/about">About</Link>
        <span aria-hidden="true">·</span>
        <Link to="/contact">Contact</Link>
      </footer>
    </div>
  );
}
