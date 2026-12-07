"use client";

import { motion } from "motion/react";
import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import type { Project } from "@/content/sections";
import { EASE_OUT } from "@/lib/motion";
import { Sketch } from "./Sketch";
import s from "./ProjectDialog.module.css";

/**
 * A project card, opened: a large paper card over the page with what was
 * built, a hand-drawn sketch of how it works, the stack and a margin note.
 * Native <dialog>: Esc closes it, focus stays inside, the page behind is inert.
 */
export function ProjectDialog({
  project,
  n,
  onClose,
}: {
  project: Project | null;
  n: number;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current!;
    const root = document.documentElement;
    if (project && !d.open) d.showModal();
    if (!project && d.open) d.close();
    // lets CSS swap the custom cursor for the normal one (the dialog sits above it)
    if (project) root.dataset.modal = "";
    else delete root.dataset.modal;
    return () => {
      delete root.dataset.modal;
    };
  }, [project]);

  return (
    <dialog
      ref={ref}
      className={s.dialog}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()} // click on the backdrop
      aria-labelledby="project-title"
    >
      {project && (
        <motion.article
          key={project.slug}
          className={s.card}
          data-tone={(n - 1) % 3}
          initial={{ opacity: 0, y: 60, rotate: -2, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
          transition={{ duration: 0.6, ease: EASE_OUT }}
        >
          <button type="button" className={s.close} onClick={onClose} aria-label="Close project" autoFocus>
            <X className="size-4" strokeWidth={1.75} />
          </button>

          <header className={s.head}>
            <p className={s.no}>
              Project {String(n).padStart(2, "0")}
              {project.badge && <span className={s.badge}>{project.badge}</span>}
            </p>
            <h3 id="project-title" className={s.title}>
              {project.title}
            </h3>
            <p className={s.kind}>{project.kind}</p>
          </header>

          <div className={s.body}>
            <section>
              <p className={s.hand}>What I built</p>
              <ul className={s.points}>
                {project.points.map((pt) => (
                  <li key={pt}>
                    <span className={s.check} aria-hidden="true">
                      ✓
                    </span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
              <p className={s.label}>Built with</p>
              <ul className={s.stack}>
                {project.stack.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </section>

            <aside>
              <p className={s.hand}>How it works</p>
              <Sketch flow={project.flow} branch={project.branch} />
              <p className={s.note}>※ {project.note}</p>
            </aside>
          </div>
        </motion.article>
      )}
    </dialog>
  );
}
