/**
 * Space to put between a heading and its muted tail: Latin text needs one
 * ("Got a project? Let's talk."), CJK doesn't ("有新項目？一起傾傾。").
 * Content strings are trimmed by the schema, so the space can't live in JSON.
 */
export function joiner(head: string): string {
  return /[\x21-\x7E]$/.test(head) ? " " : "";
}
