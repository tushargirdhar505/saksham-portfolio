/**
 * Profile content, from Saksham's resume (Dec 2026).
 * All copy lives here so components never hold text.
 */

export const profile = {
  name: "Saksham Bhambri",
  role: "AI Engineer",
  location: "New Delhi, India",
  email: "sakshambhambri004@gmail.com",

  /** Hero, top row */
  focus: ["Generative AI", "RAG & LLM Apps"],
  status: "Open to AI roles",

  /** Hero, centre: line 1 cycles every 3.5 s, line 2 stays (muted + ink) */
  rotating: ["Saksham Bhambri", "AI Engineer", "Ships products", "Builds with LLMs"],
  tagline: { muted: "Ideas", ink: "into intelligence" },
  /** What screen readers hear instead of the cycling headline */
  headlineA11y: "Saksham Bhambri, AI engineer who builds and ships LLM-powered products.",

  /** Hero, bottom */
  eyebrow: "AI Engineer · New Delhi",
  statement: "Building LLM-powered products, from RAG pipelines to full-stack apps people use.",
  tags: ["LLMs", "RAG", "Agents"],

  /** TODO: ask for real URLs (the resume only has the labels) */
  links: {
    github: "",
    linkedin: "",
  },
} as const;
