export type DifficultyTag = "Easy" | "Medium" | "Hard";

export interface InterviewQuestion {
  id: string;
  question: string;
  difficulty: DifficultyTag;
  // Lowercase keywords used to score answers heuristically.
  keywords: string[];
  // A short ideal-answer hint shown in feedback.
  idealHint: string;
}

export interface Topic {
  id: string;
  name: string;
  tagline: string;
  emoji: string;
  questions: InterviewQuestion[];
}

export const TOPICS: Topic[] = [
  {
    id: "react",
    name: "React.js",
    tagline: "Components, hooks, state & performance",
    emoji: "⚛️",
    questions: [
      {
        id: "react-1",
        question: "What is the Virtual DOM in React and why does it matter for performance?",
        difficulty: "Easy",
        keywords: ["virtual dom", "diff", "reconciliation", "render", "tree", "actual dom", "performance"],
        idealHint:
          "An in-memory tree that React diffs against the previous render to compute the minimal set of real DOM updates (reconciliation), avoiding expensive layout/paint work.",
      },
      {
        id: "react-2",
        question: "Explain the difference between useState and useReducer. When would you pick useReducer?",
        difficulty: "Easy",
        keywords: ["usestate", "usereducer", "state", "action", "dispatch", "complex", "transition"],
        idealHint:
          "useState is for simple, independent values. useReducer centralizes complex state transitions and multiple related updates via a (state, action) reducer — better for finite states or when next state depends on prior state.",
      },
      {
        id: "react-3",
        question: "How does the useEffect dependency array work? Give an example of a stale-closure bug.",
        difficulty: "Medium",
        keywords: ["useeffect", "dependency", "array", "stale", "closure", "cleanup", "rerender"],
        idealHint:
          "Effects re-run when any dependency changes. Omitting a value the effect reads creates a stale closure — it captures the old value forever. Always list every reactive value, or use a ref/functional updater.",
      },
      {
        id: "react-4",
        question: "What problem do useMemo and useCallback solve, and when are they actually worth using?",
        difficulty: "Medium",
        keywords: ["usememo", "usecallback", "memoize", "reference", "rerender", "expensive", "memo"],
        idealHint:
          "They cache values/functions across renders to keep referential equality stable. Worth it for genuinely expensive computations or when passing props to React.memo children — otherwise they add overhead.",
      },
      {
        id: "react-5",
        question: "How would you lift state up vs. use Context vs. reach for a state library like Zustand or Redux?",
        difficulty: "Medium",
        keywords: ["lift", "state", "context", "redux", "zustand", "global", "prop drilling", "store"],
        idealHint:
          "Lift state to the lowest common parent for local sharing. Context for low-frequency global values (theme, user). External stores when you need cross-tree, frequently-updating, or selectable state without re-render storms.",
      },
      {
        id: "react-6",
        question: "Walk me through how you'd debug a component that re-renders too often.",
        difficulty: "Hard",
        keywords: ["rerender", "profiler", "memo", "react devtools", "key", "reference", "dependency"],
        idealHint:
          "Use the React DevTools Profiler to spot offenders, check unstable props/keys, wrap pure children in React.memo, stabilize callbacks/objects with useMemo/useCallback, and split context providers.",
      },
      {
        id: "react-7",
        question: "How do controlled and uncontrolled components differ? Which do you prefer for forms and why?",
        difficulty: "Easy",
        keywords: ["controlled", "uncontrolled", "ref", "value", "onchange", "form", "state"],
        idealHint:
          "Controlled = React state owns the value (predictable, validatable). Uncontrolled = the DOM owns it via refs (less code, fast). Most production forms are controlled, often via a library like react-hook-form for performance.",
      },
      {
        id: "react-8",
        question: "Describe the React component lifecycle in functional components using hooks.",
        difficulty: "Medium",
        keywords: ["mount", "unmount", "update", "useeffect", "cleanup", "lifecycle"],
        idealHint:
          "Mount = first useEffect run. Update = effect re-run when deps change. Unmount = the cleanup function returned from useEffect. There's no separate willUpdate — model it via dependencies.",
      },
      {
        id: "react-9",
        question: "What are React keys, and what goes wrong if you use the array index as a key?",
        difficulty: "Easy",
        keywords: ["key", "list", "index", "reconciliation", "identity", "reorder"],
        idealHint:
          "Keys give list items a stable identity for reconciliation. Index keys break when items are reordered/inserted/deleted — React reuses the wrong DOM nodes, causing state, focus, and animation bugs.",
      },
      {
        id: "react-10",
        question: "How would you handle data fetching in React today? Compare useEffect vs. React Query / SWR.",
        difficulty: "Hard",
        keywords: ["fetch", "useeffect", "react query", "swr", "cache", "stale", "loading", "error"],
        idealHint:
          "Manual useEffect needs you to track loading/error/cache/dedup/refetch yourself. React Query/SWR give caching, request dedup, background refetch, retries, and devtools out of the box — strongly preferred for real apps.",
      },
    ],
  },
  {
    id: "tailwind",
    name: "Tailwind CSS",
    tagline: "Utility-first styling, design tokens & responsive UI",
    emoji: "🎨",
    questions: [
      {
        id: "tw-1",
        question: "What is utility-first CSS, and what tradeoffs does Tailwind make compared to writing custom CSS?",
        difficulty: "Easy",
        keywords: ["utility", "first", "class", "custom css", "consistency", "verbosity", "design system"],
        idealHint:
          "Tailwind composes UI from small single-purpose classes. Tradeoff: more classes in markup, but faster iteration, consistent spacing/colors, no naming overhead, and no dead CSS thanks to the JIT/purge.",
      },
      {
        id: "tw-2",
        question: "How does Tailwind's responsive system work? Walk me through mobile-first breakpoints.",
        difficulty: "Easy",
        keywords: ["responsive", "breakpoint", "sm", "md", "lg", "mobile first", "min-width"],
        idealHint:
          "Default classes apply at all sizes (mobile-first). Prefixes like sm:, md:, lg: apply at min-width breakpoints. Stack them in increasing order, e.g. text-sm md:text-base lg:text-lg.",
      },
      {
        id: "tw-3",
        question: "How do you customize the Tailwind theme — colors, spacing, fonts — for a real design system?",
        difficulty: "Medium",
        keywords: ["theme", "extend", "tailwind.config", "tokens", "colors", "css variables", "hsl"],
        idealHint:
          "Use theme.extend in tailwind.config.ts so defaults stay. Drive tokens from CSS variables (HSL recommended) for theming, then map them in the config like primary: 'hsl(var(--primary))'.",
      },
      {
        id: "tw-4",
        question: "What is the @apply directive and when should you use it (vs. when should you avoid it)?",
        difficulty: "Medium",
        keywords: ["apply", "component", "extract", "duplication", "abstraction"],
        idealHint:
          "@apply pulls utilities into a CSS class for reuse — good for true component primitives (.btn-primary) or to reduce noisy markup. Overusing it recreates the old CSS bloat Tailwind was meant to fix.",
      },
      {
        id: "tw-5",
        question: "How do dark mode and theming work in Tailwind? Compare class strategy vs. media strategy.",
        difficulty: "Medium",
        keywords: ["dark", "darkmode", "class", "media", "theme", "toggle"],
        idealHint:
          "darkMode: 'media' follows the OS preference automatically. darkMode: 'class' requires you to toggle a `dark` class on <html>, which is needed for a manual theme switcher.",
      },
      {
        id: "tw-6",
        question: "How would you avoid 'class soup' and keep Tailwind markup maintainable on a large app?",
        difficulty: "Hard",
        keywords: ["component", "extract", "cva", "variants", "abstraction", "reusable", "clsx"],
        idealHint:
          "Extract repeating patterns into React components, use class-variance-authority (cva) for variants, clsx/tailwind-merge for conditional classes, and keep design tokens centralized rather than hardcoding colors.",
      },
      {
        id: "tw-7",
        question: "Explain how Tailwind's JIT engine works and why purge/content config matters.",
        difficulty: "Hard",
        keywords: ["jit", "just in time", "purge", "content", "tree shake", "bundle", "dynamic class"],
        idealHint:
          "JIT scans your `content` globs and generates only the classes it sees, on demand. That keeps CSS tiny — but dynamically constructed class names (e.g. `text-${color}-500`) won't be detected unless safelisted.",
      },
      {
        id: "tw-8",
        question: "How do you build a responsive grid layout in Tailwind without writing custom CSS?",
        difficulty: "Easy",
        keywords: ["grid", "grid-cols", "gap", "responsive", "flex", "auto-fit"],
        idealHint:
          "Use grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 with gap-* utilities. For fluid columns, combine grid with arbitrary values like grid-cols-[repeat(auto-fit,minmax(240px,1fr))].",
      },
      {
        id: "tw-9",
        question: "What are arbitrary values in Tailwind, and when are they appropriate?",
        difficulty: "Medium",
        keywords: ["arbitrary", "bracket", "custom", "one-off", "escape hatch"],
        idealHint:
          "Bracket syntax like w-[37px] or bg-[hsl(var(--brand))] lets you escape the design scale for genuine one-offs. Use sparingly — repeated values belong in the theme so they stay consistent.",
      },
      {
        id: "tw-10",
        question: "How would you integrate Tailwind with a component library like shadcn/ui?",
        difficulty: "Hard",
        keywords: ["shadcn", "components", "cva", "variants", "tokens", "primitives", "radix"],
        idealHint:
          "shadcn/ui drops Radix-based primitives directly into your codebase, styled with Tailwind tokens you control. You wire them to your CSS variables (background/foreground/primary) so theming flows from one source of truth.",
      },
    ],
  },
];

export function getTopic(id: string): Topic | undefined {
  return TOPICS.find((t) => t.id === id);
}
