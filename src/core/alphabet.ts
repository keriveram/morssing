/**
 * The contract between the generic learning engine (`src/core`) and a concrete
 * writing system (`src/alphabets/*`). The engine never imports an alphabet directly:
 * it only talks to an `AlphabetModule`.
 *
 * See docs/ARQUITECTURA.md for how a second system would plug in here.
 */
export interface Glyph {
  /** Stable identifier, also used as storage key (for Morse: the letter). */
  id: string;
  /** What the learner sees as the answer (for Morse: the letter itself). */
  label: string;
  /** Opaque representation the module can present and compare (for Morse: ".-"). */
  code: string;
}

export interface AlphabetModule {
  /** Short stable id, used to namespace saved progress. */
  readonly id: string;
  /** Human-readable name. */
  readonly name: string;
  /** Every glyph the module teaches. */
  readonly glyphs: readonly Glyph[];
  /**
   * Order in which glyphs are introduced, grouped by lesson.
   * Each inner array is one lesson's new glyphs (1–2 glyphs).
   */
  readonly lessons: readonly (readonly string[])[];
  /** Short phrases for boss levels, already normalized to the module's alphabet. */
  readonly phrases: readonly string[];
  /** Words used to build extra boss phrases when no curated phrase fits. */
  readonly words: readonly string[];

  /** Glyph by id, or undefined. */
  glyph(id: string): Glyph | undefined;
  /** Normalizes free text to what the module can represent. */
  normalize(text: string): string;
  /** True when `input` (as produced by the module's input method) spells `glyphId`. */
  matches(glyphId: string, input: string): boolean;
  /** Ordered glyph ids a learner walks to reach `glyphId` on the module's map. */
  path(glyphId: string): readonly string[];
  /**
   * Relative "length" of a glyph in time units, used to size time limits
   * (for Morse: the PARIS units the letter occupies, including the gap after it).
   */
  duration(glyphId: string): number;
}
