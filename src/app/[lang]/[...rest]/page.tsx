import { notFound } from "next/navigation";

/** Any unmatched path under a locale renders the localized [lang]/not-found. */
export default function CatchAll() {
  notFound();
}
