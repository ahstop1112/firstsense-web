/** Site-wide feature switches. Pure TS so tests can import them too. */
export const features = {
  /** Header 中文 / EN switcher. Hidden until the English copy is signed off; /en routes still work. */
  languageSwitcher: false,
} as const;
