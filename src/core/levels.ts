import type { AlphabetModule } from './alphabet';

export type LevelKind = 'lesson' | 'boss';

export interface LevelDef {
  /** 1-based level number, as shown to the learner. */
  number: number;
  kind: LevelKind;
  /** Glyphs introduced in this level (empty for bosses). */
  newGlyphs: readonly string[];
  /** Every glyph available in this level: the new ones plus all earlier ones. */
  known: readonly string[];
  /** For bosses: 0-based boss index, used to raise the target speed. */
  bossIndex?: number;
}

export interface LevelOptions {
  /** Every Nth level is a boss. */
  bossEvery: number;
}

export const DEFAULT_LEVEL_OPTIONS: LevelOptions = { bossEvery: 5 };

/**
 * Lays out the course: lessons in the module's order, a boss on every Nth level,
 * and a final boss once every glyph has been introduced.
 */
export function buildLevels(
  alphabet: AlphabetModule,
  options: LevelOptions = DEFAULT_LEVEL_OPTIONS,
): LevelDef[] {
  const bossEvery = Math.max(2, Math.floor(options.bossEvery));
  const levels: LevelDef[] = [];
  const known: string[] = [];
  let bossIndex = 0;
  const addBoss = () => {
    levels.push({
      number: levels.length + 1,
      kind: 'boss',
      newGlyphs: [],
      known: [...known],
      bossIndex: bossIndex++,
    });
  };

  for (const lesson of alphabet.lessons) {
    if ((levels.length + 1) % bossEvery === 0) addBoss();
    known.push(...lesson);
    levels.push({
      number: levels.length + 1,
      kind: 'lesson',
      newGlyphs: [...lesson],
      known: [...known],
    });
  }
  if (levels[levels.length - 1]?.kind !== 'boss') addBoss();
  return levels;
}

/** Level that introduces a glyph, if any. */
export function levelIntroducing(
  levels: readonly LevelDef[],
  glyphId: string,
): LevelDef | undefined {
  return levels.find((l) => l.newGlyphs.includes(glyphId));
}
