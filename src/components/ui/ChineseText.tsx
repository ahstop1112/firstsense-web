import type { Locale } from "@/i18n";
import { renderSegmentedChineseText } from "@/lib/chinese-segmentation";
import styles from "./ChineseText.module.scss";

/** Chinese phrases that should stay together on one line */
const KEEP_TOGETHER_PHRASES = [
  // Print/Graphic Design
  "品牌視覺識別",
  "宣傳單張",
  "年報設計",
  "書刊",
  "刊物",
  "小冊子",
  // Event & Production
  "展覽展板設計",
  "主題場地佈置",
  "印刷用品",
  "製作",
  "客製化紀念品",
  "企業禮品",
  // Online
  "網頁介面設計",
  "網頁設計",
  "社群媒體視覺",
  "電子直效郵件",
  // General
  "品質監控",
  "設計與印刷",
  "場地佈置",
  "禮品訂製",
  "數位設計",
  "事件管理",
  "品牌",
  "持續",
  "超越",
  "我們",
  "訂單",
  "豐富"
];

interface Props {
  children: string;
  locale: Locale;
}

const CLOSING_PUNCTUATION = /^[。，、；：！？）」』】》]+/;
const OPENING_PUNCTUATION = /^[（「『【《]+/;

/**
 * Segment Chinese text using Intl.Segmenter with word granularity.
 * Falls back to character-by-character segmentation if Segmenter is unavailable.
 */
function segmentChineseWords(text: string): string[] {
  if (typeof Intl === "undefined" || !("Segmenter" in Intl)) {
    // Fallback: simple character-based segmentation
    return text.split("");
  }

  try {
    const segmenter = new (Intl as any).Segmenter("zh-Hant-HK", { granularity: "word" });
    const segments: string[] = [];

    for (const segment of segmenter.segment(text)) {
      segments.push((segment as any).segment as string);
    }

    return segments;
  } catch {
    return text.split("");
  }
}

/**
 * Match and extract protected phrases using longest-match-first logic.
 */
function matchProtectedPhrases(text: string): Map<number, string> {
  const sortedPhrases = [...KEEP_TOGETHER_PHRASES].sort((a, b) => b.length - a.length);
  const pattern = new RegExp(`(${sortedPhrases.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "g");

  const matches = new Map<number, string>();
  for (const match of text.matchAll(pattern)) {
    if (match.index !== undefined) {
      matches.set(match.index, match[0]);
    }
  }

  return matches;
}

/**
 * Tokenize text with word-level segmentation and punctuation grouping.
 * Returns tokens with punctuation attached to preceding/following words.
 */
function tokenizeChineseText(text: string): string[] {
  const protectedMatches = matchProtectedPhrases(text);
  const tokens: string[] = [];
  let i = 0;

  while (i < text.length) {
    // Check for protected phrase at current position
    const protectedPhrase = protectedMatches.get(i);
    if (protectedPhrase) {
      tokens.push(protectedPhrase);
      i += protectedPhrase.length;
      continue;
    }

    // Extract punctuation sequences
    const closingMatch = text.substring(i).match(CLOSING_PUNCTUATION);
    if (closingMatch) {
      // Merge closing punctuation with previous token
      if (tokens.length > 0) {
        const last = tokens[tokens.length - 1]!;
        tokens[tokens.length - 1] = last + closingMatch[0];
      } else {
        tokens.push(closingMatch[0]);
      }
      i += closingMatch[0].length;
      continue;
    }

    const openingMatch = text.substring(i).match(OPENING_PUNCTUATION);
    if (openingMatch && i + openingMatch[0].length < text.length) {
      // Store opening punctuation to merge with next token
      const puncStr = openingMatch[0];
      i += puncStr.length;

      // Get next word/phrase
      const protectedAtNext = protectedMatches.get(i);
      if (protectedAtNext) {
        tokens.push(puncStr + protectedAtNext);
        i += protectedAtNext.length;
      } else {
        // Segment and get next word
        const remaining = text.substring(i);
        const segmented = segmentChineseWords(remaining);
        if (segmented.length > 0) {
          const firstWord = segmented[0]!;
          tokens.push(puncStr + firstWord);
          i += firstWord.length;
        }
      }
      continue;
    }

    // Regular word segmentation
    const remaining = text.substring(i);
    if (remaining.length === 0) break;

    const isCJK = /[一-鿿]/.test(remaining[0]!);
    if (isCJK) {
      const segmented = segmentChineseWords(remaining);
      if (segmented.length > 0) {
        tokens.push(segmented[0]!);
        i += segmented[0]!.length;
      } else {
        i++;
      }
    } else {
      // Non-CJK character
      const match = remaining.match(/^[^一-鿿。，、；：！？）」』】》（「『【《\s]+/);
      if (match) {
        tokens.push(match[0]);
        i += match[0].length;
      } else if (/\s/.test(remaining[0]!)) {
        tokens.push(remaining[0]!);
        i += 1;
      } else {
        tokens.push(remaining[0]!);
        i += 1;
      }
    }
  }

  return tokens.filter((t) => t.length > 0);
}

/**
 * Utility to split and wrap protected Chinese phrases with inline-block no-wrap spans.
 * Uses word-level segmentation and attaches punctuation to adjacent words.
 */
export function renderChineseText(text: string, locale: Locale, styles: any): React.ReactNode {
  if (locale !== "zh") {
    return text;
  }

  const tokens = tokenizeChineseText(text);
  const parts: React.ReactNode[] = [];
  let key = 0;

  for (const token of tokens) {
    const hasCJK = /[一-鿿]/.test(token);

    if (hasCJK) {
      parts.push(
        <span key={`word-${key}`} className={styles.keepWord}>
          {token}
        </span>,
      );
      key++;
    } else {
      parts.push(token);
    }
  }

  return <>{parts}</>;
}

/**
 * Renders text with Chinese phrases wrapped to prevent awkward line breaks.
 * Only applies wrapping to Chinese locale.
 */
export function ChineseText({ children: text, locale }: Props) {
  return <>{renderChineseText(text, locale, styles)}</>;
}

/**
 * Alternative component using Intl.Segmenter for automatic word segmentation.
 * Provides better coverage for all Chinese text without maintaining a phrase list.
 */
export function SegmentedChineseText({ children: text, locale }: Props) {
  if (locale !== "zh") {
    return <>{text}</>;
  }
  return <>{renderSegmentedChineseText(text, styles)}</>;
}
