"use client";

/**
 * Inline script that has to run while the HTML is parsed, before the first
 * paint (theme, persisted state). React only executes scripts during parsing;
 * on a client render it warns and the browser ignores the tag. Marking the
 * client-side copy as a data block keeps the behaviour identical and the
 * console clean, and suppressHydrationWarning covers the type mismatch.
 */
export default function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
