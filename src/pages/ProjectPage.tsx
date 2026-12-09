import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { findProject, type Project } from "../data/projects";
import styles from "./PortfolioPage.module.css";

export function Cover({ project }: { project: Project }) {
  const cover = project.images?.[0];
  return cover ? (
    <img className={styles.cover} src={cover} alt={`${project.title} cover`} />
  ) : (
    <span className={styles.mediaPlaceholder}>Clip</span>
  );
}

// ponytail: native HLS only (Chrome, Safari, Edge); Firefox gets a poster linking out. Add hls.js if that matters.
const canPlayHls = document.createElement("video").canPlayType("application/vnd.apple.mpegurl") !== "";

function Trailer({ project }: { project: Project }) {
  const { src, poster } = project.trailer!;
  if (!canPlayHls) {
    return (
      <a href={project.playUrl} target="_blank" rel="noreferrer">
        <img className={`${styles.cover} ${styles.slide}`} src={poster} alt={`${project.title} trailer (opens Steam)`} />
      </a>
    );
  }
  return (
    <video
      className={`${styles.cover} ${styles.slide}`}
      src={src}
      poster={poster}
      controls
      preload="none"
      aria-label={`${project.title} trailer`}
    />
  );
}

function Slideshow({ project }: { project: Project }) {
  const [i, setI] = useState(0);
  const images = project.images ?? [];
  const n = images.length;
  if (n < 2) return <Cover project={project} />;
  return (
    <div className={styles.slideshow}>
      <img
        className={`${styles.cover} ${styles.slide}`}
        src={images[i]}
        alt={`${project.title} screenshot ${i + 1} of ${n}`}
      />
      <div className={styles.slideControls}>
        <button type="button" onClick={() => setI((i - 1 + n) % n)} aria-label="Previous screenshot">
          ←
        </button>
        <span>
          {i + 1} / {n}
        </span>
        <button type="button" onClick={() => setI((i + 1) % n)} aria-label="Next screenshot">
          →
        </button>
      </div>
    </div>
  );
}

export function ProjectPage() {
  const project = findProject(useParams().slug);

  if (!project) {
    return (
      <div className={styles.page}>
        <p>Project not found.</p>
        <Link className={styles.secondaryAction} to="/portfolio">
          ← All projects
        </Link>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <Link className={styles.secondaryAction} to="/portfolio">
        ← All projects
      </Link>

      <header className={styles.hero}>
        <div className={styles.cardHeader}>
          <h1 className={styles.name}>{project.title}</h1>
          {project.status && <span className={styles.badge}>{project.status}</span>}
        </div>
        <p className={styles.specialization}>{project.tagline}</p>
        <p className={styles.stack}>{project.role}</p>
        <ul className={styles.tech}>
          {project.tech.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      </header>

      <section className={styles.projects}>
        <div className={styles.featuredMedia}>
          {project.trailer ? (
            <Trailer project={project} />
          ) : (
            <Slideshow key={project.slug} project={project} />
          )}
        </div>
        <p className={styles.tagline}>{project.summary}</p>

        <h2 className={styles.sectionTitle}>Highlights</h2>
        <ul className={styles.tagline}>
          {project.highlights.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>

        <div className={styles.cardActions}>
          {project.playUrl?.startsWith("/") && (
            <Link className={styles.primaryAction} to={project.playUrl}>
              Play
            </Link>
          )}
          {project.playUrl?.startsWith("http") && (
            <a className={styles.primaryAction} href={project.playUrl} target="_blank" rel="noreferrer">
              Play
            </a>
          )}
          {project.repoUrl && (
            <a className={styles.secondaryAction} href={project.repoUrl} target="_blank" rel="noreferrer">
              Source on GitHub
            </a>
          )}
        </div>
      </section>
    </div>
  );
}
