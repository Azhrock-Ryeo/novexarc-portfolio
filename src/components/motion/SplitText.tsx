import type { CSSProperties } from "react";

export type TextPart = { text: string; className?: string };

type Props = {
  /** The text, in pieces, so one piece can carry an accent colour. */
  parts: TextPart[];
  /** Letter number to start counting from, to continue a previous line's timing. */
  offset?: number;
};

/** How many letters a set of parts contains (spaces are not animated). */
export const countLetters = (parts: TextPart[]) =>
  parts.reduce((total, part) => total + part.text.replace(/\s/g, "").length, 0);

/**
 * Splits a heading into letters so they can arrive one by one (the timing and
 * the motion are in HomeMotion.css). Screen readers get the plain sentence.
 * Put it inside an element with data-reveal="group"; the letters start when
 * that element scrolls into view.
 */
export function SplitText({ parts, offset = 0 }: Props) {
  let index = offset;
  return (
    <>
      <span className="sr-only">{parts.map((part) => part.text).join("")}</span>
      <span aria-hidden="true">
        {parts.map((part, partIndex) =>
          // Words stay whole so a line never breaks in the middle of one.
          part.text.split(/(\s+)/).map((word, wordIndex) =>
            word.trim() === "" ? word : (
              <span key={`${partIndex}-${wordIndex}`} data-word className={part.className}>
                {Array.from(word).map((letter) => {
                  const style = { "--i": index } as CSSProperties;
                  index += 1;
                  return <span key={index} data-letter style={style}>{letter}</span>;
                })}
              </span>
            ),
          ),
        )}
      </span>
    </>
  );
}

/** Shorthand for the --s stagger position used by data-stagger items. */
export const stagger = (position: number) => ({ "--s": position }) as CSSProperties;
