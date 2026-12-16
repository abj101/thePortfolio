import { useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { findProject, type Project, type Section } from "../data/projects";
import styles from "./PortfolioPage.module.css";

export function Cover({ project }: { project: Project }) {
  const cover = project.thumb ?? project.images?.[0];
  return cover ? (
    <img className={styles.cover} src={cover} alt={`${project.title} cover`} />
  ) : (
    <span className={styles.mediaPlaceholder}>{project.title}</span>
  );
}

// ponytail: native HLS only (Chrome, Safari, Edge); Firefox gets a poster linking out. Add hls.js if that matters.
const canPlayHls = document.createElement("video").canPlayType("application/vnd.apple.mpegurl") !== "";
const isVideo = (src: string) => /\.(mp4|m3u8)$/.test(src);

// Projects without hand-written sections get two: the trailer (if any) by the overview, a gallery of every image by the other.
function sectionsOf(p: Project): readonly Section[] {
  if (p.sections) return p.sections;
  const gallery = (p.images ?? []).map((src, i) => ({ src, caption: p.captions?.[i] }));
  return [
    { heading: "Overview", body: p.summary, ...(p.trailer ? { media: [p.trailer.src] } : { gallery }) },
    { heading: "What I built", bullets: p.highlights, ...(p.trailer && { gallery }) },
  ];
}

function Media({ src, project, onOpen }: { src: string; project: Project; onOpen: (src: string) => void }) {
  if (isVideo(src)) {
    const poster = project.trailer?.src === src ? project.trailer.poster : undefined;
    if (src.endsWith(".m3u8") && !canPlayHls) {
      return (
        <a href={project.playUrl} target="_blank" rel="noreferrer">
          <img src={poster} alt={`${project.title} trailer (opens externally)`} />
        </a>
      );
    }
    return <video src={src} poster={poster} controls playsInline preload={src.endsWith(".mp4") ? "metadata" : "none"} aria-label={`${project.title} video`} />;
  }
  return (
    <button type="button" onClick={() => onOpen(src)} aria-label="Enlarge image">
      <img src={src} alt={`${project.title}: ${src.split("/").pop()}`} loading="lazy" />
    </button>
  );
}

function Gallery({ items, title, onOpen }: { items: NonNullable<Section["gallery"]>; title: string; onOpen: (src: string) => void }) {
  const [i, setI] = useState(0);
  const n = items.length;
  if (!n) return null;
  const { src, caption } = items[i];
  return (
    <figure className={styles.gallery}>
      <button type="button" onClick={() => onOpen(src)} aria-label="Enlarge image">
        <img src={src} alt={caption ?? `${title} screenshot ${i + 1}`} />
      </button>
      {(n > 1 || caption) && <figcaption>
        {n > 1 && <button type="button" onClick={() => setI((i - 1 + n) % n)} aria-label="Previous image">←</button>}
        <span>{caption} {n > 1 && <small>{i + 1} / {n}</small>}</span>
        {n > 1 && <button type="button" onClick={() => setI((i + 1) % n)} aria-label="Next image">→</button>}
      </figcaption>}
    </figure>
  );
}

export function ProjectPage() {
  const project = findProject(useParams().slug);
  const dialog = useRef<HTMLDialogElement>(null);
  const big = useRef<HTMLImageElement>(null);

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

  const open = (src: string) => {
    big.current!.src = src;
    dialog.current!.showModal();
  };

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
          {project.siteUrl && (
            <a className={styles.secondaryAction} href={project.siteUrl} target="_blank" rel="noreferrer">
              Website
            </a>
          )}
          {project.repoUrl && (
            <a className={styles.secondaryAction} href={project.repoUrl} target="_blank" rel="noreferrer">
              Source on GitHub
            </a>
          )}
        </div>
      </header>

      {sectionsOf(project).map((section) => (
        <section key={`${project.slug}-${section.heading}`} className={styles.detailSection}>
          <div className={styles.detailText}>
            <h2 className={styles.sectionTitle}>{section.heading}</h2>
            {section.body && <p className={styles.tagline}>{section.body}</p>}
            {section.bullets && (
              <ul className={styles.tagline}>
                {section.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            )}
          </div>
          {!!section.gallery?.length && (
            <div className={styles.detailMedia}>
              <Gallery items={section.gallery} title={project.title} onOpen={open} />
            </div>
          )}
          {!!section.media?.length && (
            <div className={styles.detailMedia}>
              {section.media.map((src) => (
                <Media key={src} src={src} project={project} onOpen={open} />
              ))}
            </div>
          )}
        </section>
      ))}

      <dialog ref={dialog} className={styles.lightbox} onClick={() => dialog.current!.close()}>
        <img ref={big} alt="" />
      </dialog>
    </div>
  );
}
