import { Fragment } from "react";
import p from "./Sketch.module.css";

/**
 * A "how it works" sketch, drawn as if by hand in the notebook: boxes with
 * uneven corners, each tilted a little, joined by wobbly arrows. Optional
 * dashed side branch (e.g. the emergency helpline in SUKOON).
 */
export function Sketch({ flow, branch }: { flow: string[]; branch?: { from: number; label: string } }) {
  return (
    <ol className={p.sketch} aria-label={`How it works: ${flow.join(", then ")}${branch ? `; ${flow[branch.from]} also connects to ${branch.label}` : ""}`}>
      {flow.map((step, i) => (
        <Fragment key={step}>
          {i > 0 && <Arrow />}
          <li className={p.step} style={{ rotate: `${[-1.2, 0.9, -0.6, 1.1, -0.8][i % 5]}deg` }}>
            <span className={p.box} data-shape={i % 3}>
              {step}
            </span>
            {branch && branch.from === i && (
              <span className={p.branch}>
                <svg viewBox="0 0 60 16" aria-hidden="true">
                  <path d="M2 8 C 16 3, 30 13, 50 7" />
                  <path d="M44 2 L 52 7 L 45 13" />
                </svg>
                <span className={p.box} data-shape="dashed">
                  {branch.label}
                </span>
              </span>
            )}
          </li>
        </Fragment>
      ))}
    </ol>
  );
}

function Arrow() {
  return (
    <li className={p.arrow} aria-hidden="true">
      <svg viewBox="0 0 16 26">
        <path d="M8 1 C 5 8, 11 14, 8 23" />
        <path d="M3 17 L 8 24 L 13 17" />
      </svg>
    </li>
  );
}
