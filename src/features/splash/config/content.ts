/**
 * Splash CONTENT: the words and text you're most likely to edit.
 */

/**
 * Phrases that wrap around the typographic globe. Add, remove or reorder
 * freely; the globe re-flows automatically. Short-to-medium phrases look best.
 * Override per instance with <SplashScreen words={[...]} />.
 */
export const DEVELOPER_WORDS: readonly string[] = [
  'Hello World',
  'Nihal | Developer',
  'Full-Stack Developer',
  'React.js',
  'Next.js',
  'Node.js',
  'TypeScript',
  'JavaScript',
  'MongoDB',
  'Express.js',
  'Docker',
  'AWS',
  'Clean Architecture',
  'REST APIs',
  'Tailwind CSS',
  'Git',
  'System Design',
  'MERN Stack',
  'PostgreSQL',
  'CI/CD',
  'Problem Solver',
  'UI Engineering',
];

export const TERMINAL_TEXT = {
  /** Window title in the terminal's title bar. */
  title: 'nihal@dev: ~',
  /** Prompt printed before the command, e.g. 'C:\\Users\\Nihal> '. */
  prompt: 'nihal@dev:~$ ',
  /** Auto-typed command. */
  command: 'hello world',
  /** Label on the monitor while "booting". */
  loadingLabel: 'Opening...',
  /** Call-to-action button text. */
  ctaLabel: 'Enter Site',
} as const;
