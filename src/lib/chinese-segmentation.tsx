import type { Locale } from "@/i18n";

/** Protected phrases that must stay together even if segmenter would split them */
const PROTECTED_TERMS = new Set([
  // Critical business terms that must not be split
  "持續",
  "訂單",
  "我們",
  "超越",
  "創意",
  "設計",
  "製作",
  "年報",
  "年報設計",
  "印刷用品製作",
  "品牌視覺識別",
  "宣傳單張",
  "書刊",
  "刊物",
  "小冊子",
  "展覽展板設計",
  "主題場地佈置",
  "客製化紀念品",
  "企業禮品",
  "網頁介面設計",
  "社群媒體視覺",
  "電子直效郵件",
  "品質監控",
  "設計與印刷",
  "場地佈置",
  "禮品訂製",
  "數位設計",
  "事件管理",
  "網頁設計",
  "展覽展板",
  // Adjective-noun pairs
  "豐富",
  "豐富經驗",
]);

/**
 * Segment Traditional Chinese text into meaningful words using Intl.Segmenter API.
 * Falls back to protected terms matching for older browsers.
 * Returns array of segments with metadata.
 */
export function segmentChineseText(text: string): Array<{ text: string; isWord: boolean }> {
  // Check if Intl.Segmenter is available
  if (typeof Intl === "undefined" || !("Segmenter" in Intl)) {
    return fallbackSegmentation(text);
  }

  try {
    const segmenter = new (Intl as any).Segmenter("zh-Hant-HK", { granularity: "word" });
    const segments: Array<{ text: string; isWord: boolean }> = [];

    for (const segment of segmenter.segment(text)) {
      const segmentText = (segment as any).segment as string;
      if (segmentText && segmentText.length > 0) {
        segments.push({
          text: segmentText,
          isWord: (segment as any).isWordLike ?? false,
        });
      }
    }

    return segments;
  } catch {
    // Fallback if Intl.Segmenter fails
    return fallbackSegmentation(text);
  }
}

/**
 * Fallback segmentation for browsers without Intl.Segmenter support.
 * Uses protected terms dictionary and simple heuristics.
 */
function fallbackSegmentation(text: string): Array<{ text: string; isWord: boolean }> {
  const segments: Array<{ text: string; isWord: boolean }> = [];
  let remaining = text;
  let pos = 0;

  while (pos < text.length) {
    let matched = false;

    // Try to match protected terms first (longest first for greedy matching)
    const sortedTerms = Array.from(PROTECTED_TERMS).sort((a, b) => b.length - a.length);

    for (const term of sortedTerms) {
      if (remaining.startsWith(term)) {
        segments.push({ text: term, isWord: true });
        remaining = remaining.substring(term.length);
        pos += term.length;
        matched = true;
        break;
      }
    }

    if (!matched) {
      // For non-matching text, try to group by character type
      const char = remaining[0];
      if (!char) break;

      // Check if character is CJK
      const isCJK = /[一-鿿]/.test(char);

      if (isCJK) {
        // Single CJK character
        segments.push({ text: char, isWord: true });
        remaining = remaining.substring(1);
        pos += 1;
      } else if (/\s/.test(char)) {
        // Whitespace
        let whitespace = "";
        while (remaining.length > 0) {
          const c = remaining[0];
          if (!c || !/\s/.test(c)) break;
          whitespace += c;
          remaining = remaining.substring(1);
          pos += 1;
        }
        segments.push({ text: whitespace, isWord: false });
      } else {
        // Punctuation or other characters
        segments.push({ text: char, isWord: false });
        remaining = remaining.substring(1);
        pos += 1;
      }
    }
  }

  return segments;
}

/**
 * Render segmented Chinese text as JSX with protected word segments wrapped.
 * Each word-like segment gets an inline-block wrapper to prevent line breaking.
 */
export function renderSegmentedChineseText(
  text: string,
  styles: any
): React.ReactNode {
  const segments = segmentChineseText(text);

  return (
    <>
      {segments.map((seg, idx) => {
        // Don't wrap whitespace and punctuation
        if (!seg.isWord) {
          return <>{seg.text}</>;
        }

        // Check if this is a protected term
        if (PROTECTED_TERMS.has(seg.text)) {
          return (
            <span key={idx} className={styles.keepWord}>
              {seg.text}
            </span>
          );
        }

        // For regular CJK characters, wrap in inline-block to prevent orphaning
        const isCJK = /[一-鿿]/.test(seg.text);
        if (isCJK) {
          return (
            <span key={idx} className={styles.keepWord}>
              {seg.text}
            </span>
          );
        }

        return <>{seg.text}</>;
      })}
    </>
  );
}
