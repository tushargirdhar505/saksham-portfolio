/**
 * Content for the sections below the hero, all from Saksham's resume (Dec 2026).
 * Nothing here is invented: when the resume doesn't say it, it isn't on the site.
 */

export const about = {
  /** two-tone statement: turns from grey to ink word by word as you scroll */
  statement:
    "I'm a Computer Science (AI-ML) undergraduate who builds LLM-powered applications with RAG, LangChain and vector databases, and ships them as full-stack products with FastAPI and React.",
  detail:
    "Solid grounding in machine learning, NLP and deep learning, with Docker, AWS and CI/CD for deployment.",
  education: {
    degree: "B.Tech, Computer Science Engineering (AI-ML)",
    school: "Bharati Vidyapeeth College of Engineering (GGSIPU), New Delhi",
    dates: "2023 – 2027",
  },
  stats: [
    { value: 3, suffix: "", label: "AI products built" },
    { value: 2, suffix: "", label: "Industry roles" },
    { value: 150, suffix: "+", label: "DSA problems solved" },
  ],
} as const;

export type Project = {
  slug: string;
  title: string;
  kind: string;
  badge?: string;
  stack: string[];
  points: string[];
  /** the hand-drawn "how it works" sketch in the notebook: a chain of steps, plus an optional side branch */
  flow: string[];
  branch?: { from: number; label: string };
  /** a handwritten margin note (paraphrased from the resume) */
  note: string;
};

export const projects: Project[] = [
  {
    slug: "rag-teaching-assistant",
    title: "RAG-Based AI Teaching Assistant",
    kind: "Retrieval-Augmented Generation",
    stack: ["Python", "LangChain", "OpenAI API", "Vector DB", "NLP"],
    points: [
      "Architected a RAG pipeline that ingests academic documents into a vector database and gives context-aware answers to Data Science, ML and Deep Learning questions.",
      "Integrated OpenAI LLMs with dense text embeddings for semantic search, grounding every answer in retrieved document chunks for higher accuracy.",
      "Built modular NLP preprocessing (tokenisation, chunking, embedding generation), reducing retrieval latency and improving response consistency.",
    ],
    flow: ["Academic docs", "Chunk + embed", "Vector database", "OpenAI LLM", "Grounded answer"],
    note: "answers stay grounded in the retrieved chunks",
  },
  {
    slug: "placement-prep-platform",
    title: "Smart Placement Preparation Platform",
    kind: "Full-stack AI assistant",
    stack: ["Python", "FastAPI", "React.js", "RAG", "LLMs", "Vector DB"],
    points: [
      "An AI-powered assistant that answers students' placement questions using RAG and large language models.",
      "Full-stack: a FastAPI backend serving the LLM pipeline and a React.js frontend for real-time conversation.",
    ],
    flow: ["Student question", "React.js chat", "FastAPI backend", "RAG + LLM", "Answer, in real time"],
    note: "a real product: backend + frontend",
  },
  {
    slug: "sukoon",
    title: "SUKOON",
    kind: "AI-powered mental health platform",
    badge: "Smart India Hackathon 2025",
    stack: ["Python", "Gemini API", "NLP"],
    points: [
      "Built at Smart India Hackathon 2025: anonymous support, conversational AI and emergency assistance modules.",
      "Designed emergency helpline integration and data privacy safeguards, so the conversational AI is deployed responsibly and in line with user safety requirements.",
    ],
    flow: ["Anonymous user", "Conversational AI (Gemini)", "Support"],
    branch: { from: 1, label: "Emergency helpline" },
    note: "privacy and safety first",
  },
];

export const experience = [
  {
    company: "EiySys Pvt Ltd",
    role: "Software Developer Intern",
    dates: "Jun 2026 – Jul 2026",
    points: [
      "Developed, tested and debugged application features against project requirements, improving performance and reliability.",
      "Reviewed requirements with the team to catch edge cases before implementation, and verified fixes through functional and regression testing.",
    ],
  },
  {
    company: "Micronix Infosolution Limited",
    role: "Frontend Developer",
    where: "Remote",
    dates: "Jun 2025 – Aug 2025",
    points: [
      "Designed and built the company website from scratch, delivering a production-ready, responsive product.",
      "Worked with cross-functional teams and stakeholders to gather requirements and resolve issues across several front-end projects.",
    ],
  },
] as const;

export const highlights = [
  { title: "Smart India Hackathon 2025", text: "Built SUKOON, an AI mental health platform." },
  { title: "MLSAC tech society", text: "Active member: ML tech talks, workshops and collaborative projects." },
  { title: "LeetCode", text: "150+ data structures and algorithms problems solved." },
] as const;

export const skills = [
  {
    group: "Generative AI & LLMs",
    items: ["LLMs", "RAG", "LangChain", "LangGraph", "LlamaIndex", "Agentic AI", "Function / Tool Calling", "Prompt Engineering", "Hugging Face Transformers", "Fine-tuning (LoRA / PEFT)", "LLM Evaluation", "OpenAI API", "Gemini API"],
  },
  { group: "Vector search", items: ["Embeddings", "Semantic Search", "FAISS", "ChromaDB", "Pinecone"] },
  { group: "ML & deep learning", items: ["PyTorch", "TensorFlow", "Scikit-learn", "NLP", "Computer Vision", "Pandas", "NumPy"] },
  { group: "Programming & backend", items: ["Python", "SQL", "FastAPI", "REST APIs"] },
  { group: "Languages & web", items: ["Java", "JavaScript", "TypeScript", "React.js", "Node.js"] },
  { group: "Cloud & MLOps", items: ["AWS (EC2, S3, Lambda)", "Docker", "MLflow", "GitHub Actions", "CI/CD", "Linux", "Git"] },
  { group: "Databases & tools", items: ["MySQL", "MongoDB", "PyTest", "Postman", "Matplotlib"] },
] as const;

/** the two marquee rows in the Stack section */
export const marquee = [
  ["LLMs", "RAG", "LangChain", "LangGraph", "Agentic AI", "OpenAI API", "Gemini API", "Hugging Face", "LoRA / PEFT", "Pinecone", "FAISS"],
  ["Python", "FastAPI", "PyTorch", "TensorFlow", "React.js", "TypeScript", "Docker", "AWS", "MLflow", "MongoDB", "CI/CD"],
] as const;
