"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import styles from "./Testimonials.module.scss";

export interface TestimonialItem {
  quote: string;
  name: string;
  org?: string;
}

interface Labels {
  prev: string;
  next: string;
  goTo: string[]; // one label per item
  readMore: string;
  readLess: string;
}

/** Quote clamped to 3 lines; the toggle only appears when the text actually overflows. */
function Quote({ text, labels }: { text: string; labels: Pick<Labels, "readMore" | "readLess"> }) {
  const ref = useRef<HTMLQuoteElement>(null);
  const [open, setOpen] = useState(false);
  const [overflows, setOverflows] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      if (!open) setOverflows(el.scrollHeight > el.clientHeight + 1);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [open]);

  return (
    <>
      <blockquote ref={ref} className={styles.quote} data-clamped={!open || undefined}>
        {text}
      </blockquote>
      {(overflows || open) && (
        <button type="button" className={styles.toggle} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          {open ? labels.readLess : labels.readMore}
        </button>
      )}
    </>
  );
}

/** Scroll-snap carousel: swipeable without JS, buttons + dots with JS. */
export function Testimonials({ items, labels }: { items: TestimonialItem[]; labels: Labels }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    const next = (i + items.length) % items.length;
    el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
    setIndex(next);
  };

  const onScroll = () => {
    const el = track.current;
    if (el) setIndex(Math.round(el.scrollLeft / el.clientWidth));
  };

  return (
    <div className={styles.carousel}>
      {items.length > 1 && (
        <button type="button" className={`${styles.nav} ${styles.prev}`} aria-label={labels.prev} onClick={() => go(index - 1)}>
          <Icon name="chevron-left" />
        </button>
      )}

      <div ref={track} className={styles.track} onScroll={onScroll} data-testid="testimonial-track">
        {items.map((it, i) => (
          <figure key={i} className={styles.slide} aria-hidden={i !== index} data-active={i === index || undefined}>
            <Icon name="quote" size={28} className={styles.mark} />
            <Quote text={it.quote} labels={labels} />
            <figcaption>
              <span className={styles.name}>{it.name}</span>
              {it.org && <span className={styles.org}>{it.org}</span>}
            </figcaption>
          </figure>
        ))}
      </div>

      {items.length > 1 && (
        <>
          <button type="button" className={`${styles.nav} ${styles.next}`} aria-label={labels.next} onClick={() => go(index + 1)}>
            <Icon name="chevron-right" />
          </button>
          <div className={styles.dots}>
            {items.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={labels.goTo[i]}
                aria-current={i === index || undefined}
                className={styles.dot}
                onClick={() => go(i)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
