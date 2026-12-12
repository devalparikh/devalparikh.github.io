import snapshot from "./blog/snapshot.json";
import { localPosts } from "./posts";
import { ALL_FILTER, type Collection, type Entry, type Filter } from "./types";

/**
 * /writing is the canonical home for the posts imported from deval-blog
 * (`src/content/blog`, refreshed with `npm run sync:blog`) and the few
 * maintained here (`src/content/posts`). Each one sits on
 * the shelf alongside pieces that link out to their original publishers.
 */

/**
 * The cover palette. Each name resolves to a `--cover-<name>` token in
 * globals.css. `paper` and `ink` are the site's own parchment and ink; the
 * rest are saturated riso-style colours, warmed to sit beside them.
 */
export const coverInks = [
  "paper",
  "ink",
  "ember",
  "violet",
  "teal",
  "rose",
  "lime",
  "fern",
  "cobalt",
  "saffron",
  "oxblood",
  "clay",
] as const;
export type CoverInk = (typeof coverInks)[number];

export interface CoverDesign {
  /** Uppercase headline, broken into lines by hand. */
  title: string[];
  /** Italic line under the headline. */
  subtitle: string;
  /** Flat background colour. */
  ground: CoverInk;
  /** The illustration's inks: the main one (also the headline) and an accent. */
  inks: [CoverInk, CoverInk];
  /** Small type (subtitle, corners, footer): whichever of paper or ink reads on the ground. */
  text: "paper" | "ink";
  /** Where the headline sits - the posters alternate top-left and bottom-left. */
  headline: "top" | "bottom";
  /** Tiny corner label, top right. */
  label: string;
}

export interface ShelfBook {
  /** Cover key. For on-site articles this is also the MDX filename. */
  slug: string;
  /** Filter keys - must match a `Filter.id` below. */
  categories: string[];
  cover: CoverDesign;
  /** Outbound articles have no local MDX or /writing/<slug>/ route. */
  external?: {
    title: string;
    summary: string;
    date: string;
    publisher: string;
    href: string;
  };
}

const filters: Filter[] = [
  ALL_FILTER,
  { id: "ai", label: "AI / ML" },
  { id: "fullstack", label: "Full Stack" },
  { id: "systems", label: "Systems" },
];

export const shelf: ShelfBook[] = [
  {
    slug: "building-with-jev",
    categories: ["ai", "fullstack", "systems"],
    cover: {
      title: ["Building", "with Jev"],
      subtitle: "Use cases and implementation architectures",
      ground: "cobalt",
      text: "paper",
      inks: ["paper", "lime"],
      headline: "bottom",
      label: "Field guide",
    },
  },
  {
    slug: "transformer-basics-prefill-and-decode",
    categories: ["ai"],
    cover: {
      title: ["Transformer", "basics"],
      subtitle: "Prefill, decode, and the KV cache",
      ground: "teal",
      text: "paper",
      inks: ["paper", "saffron"],
      headline: "top",
      label: "Primer",
    },
  },
  {
    slug: "jev-and-system-one-models",
    categories: ["ai"],
    cover: {
      title: ["System", "one"],
      subtitle: "Jev and fast judgment inside software",
      ground: "lime",
      text: "ink",
      inks: ["cobalt", "ink"],
      headline: "bottom",
      label: "Models",
    },
  },
  {
    slug: "multi-agent-systems-scale-thought-in-parallel",
    categories: ["ai", "systems"],
    cover: {
      title: ["Multi-", "agent"],
      subtitle: "Systems scale thought in parallel",
      ground: "violet",
      text: "paper",
      inks: ["lime", "paper"],
      headline: "bottom",
      label: "Agents",
    },
  },
  {
    slug: "durable-execution-vs-atomic-execution",
    categories: ["systems"],
    cover: {
      title: ["Durable", "/ atomic"],
      subtitle: "What survives a crash, and what commits at once",
      ground: "rose",
      text: "ink",
      inks: ["oxblood", "ink"],
      headline: "top",
      label: "Systems",
    },
  },
  {
    slug: "speculative-decoding",
    categories: ["ai"],
    cover: {
      title: ["Speculative", "decoding"],
      subtitle: "Draft ahead, verify together",
      ground: "fern",
      text: "paper",
      inks: ["saffron", "paper"],
      headline: "top",
      label: "Inference",
    },
  },
  {
    slug: "compound-engineering",
    categories: ["ai", "fullstack"],
    cover: {
      title: ["Compound", "engineering"],
      subtitle: "My self-improving remote agent setup",
      ground: "ember",
      text: "paper",
      inks: ["paper", "ink"],
      headline: "bottom",
      label: "Practice",
    },
  },
  {
    slug: "vision-action-transformers-vla-wam",
    categories: ["ai"],
    cover: {
      title: ["Vision", "action"],
      subtitle: "VATs, VLAs, and world-action models",
      ground: "saffron",
      text: "ink",
      inks: ["ink", "clay"],
      headline: "bottom",
      label: "Robotics",
    },
  },
  {
    slug: "graphrag-architecture",
    categories: ["ai"],
    external: {
      title: "Building a 6x Faster GraphRAG: Typed Graphs, FAISS, and Two-Phase Retrieval",
      publisher: "Rolodex",
      date: "2025-03",
      summary: "Faster indexing for GitHub repos with typed graphs.",
      href: "https://rolodex.dev/blog/custom-graphrag-architecture",
    },
    cover: {
      title: ["6× faster", "GraphRAG"],
      subtitle: "Typed graphs and two-phase retrieval",
      ground: "ink",
      text: "paper",
      inks: ["lime", "paper"],
      headline: "top",
      label: "Retrieval",
    },
  },
  {
    slug: "visualizing-backpropagation",
    categories: ["ai"],
    external: {
      title: "Visualizing Backpropagation in Neural Network Training at Any Scale",
      publisher: "Towards Data Science",
      date: "2022-01-14",
      summary: "Tracking loss and error across epochs in HiPlot.",
      href: "https://towardsdatascience.com/visualizing-backpropagation-in-neural-network-training-2647f5977fdb",
    },
    cover: {
      title: ["Visualizing", "backprop"],
      subtitle: "Neural network training in HiPlot",
      ground: "paper",
      text: "ink",
      inks: ["cobalt", "ember"],
      headline: "bottom",
      label: "Training",
    },
  },
  {
    slug: "realtime-nlp-chat",
    categories: ["fullstack", "ai"],
    external: {
      title: "Building a Real Time Chat Application with NLP Capabilities",
      publisher: "Towards Data Science",
      date: "2021-06-01",
      summary: "Reading the tone of a message as it arrives.",
      href: "https://towardsdatascience.com/building-a-real-time-chat-application-with-nlp-super-powers-ce800e19cb2b",
    },
    cover: {
      title: ["Real-time", "chat"],
      subtitle: "Reading tone and sentiment with NLP",
      ground: "oxblood",
      text: "paper",
      inks: ["paper", "saffron"],
      headline: "top",
      label: "Language",
    },
  },
];

const postsBySlug = new Map([...snapshot.posts, ...localPosts].map((post) => [post.slug, post]));

/** Shelf books newest first, as plain rows - for the home page and site search. */
const bookEntries: Entry[] = shelf
  .map((book) => {
    const post = book.external ?? postsBySlug.get(book.slug);
    if (!post) throw new Error(`Shelf book "${book.slug}" is not in the deval-blog snapshot or src/content/posts. Run npm run sync:blog -- --add tech/${book.slug}.`);
    return { book, post };
  })
  .sort((a, b) => b.post.date.localeCompare(a.post.date))
  .map(({ book, post }) => ({
    id: book.slug,
    title: post.title,
    summary: post.summary,
    categories: book.categories,
    badge: book.external?.publisher,
    href: book.external?.href ?? `/writing/${book.slug}/`,
  }));

export const writing: Collection = {
  id: "writing",
  title: "Writing",
  description: "Explainers on models, agents, and the systems around them.",
  filters,
  entries: bookEntries,
};
