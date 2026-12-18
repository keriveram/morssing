import type { LevelDef } from './levels';
import { glyphState, type Progress } from './progress';

export interface BadgeContext {
  progress: Progress;
  levels: readonly LevelDef[];
  glyphIds: readonly string[];
}

export interface BadgeDef {
  id: string;
  name: string;
  description: string;
  icon: string;
  earned: (ctx: BadgeContext) => boolean;
}

const passed = (ctx: BadgeContext, n: number) => (ctx.progress.levels[n]?.stars ?? 0) > 0;
const countState = (ctx: BadgeContext, state: 'learned' | 'mastered') =>
  ctx.glyphIds.filter((g) => {
    const s = glyphState(ctx.progress, ctx.levels, g);
    return state === 'learned' ? s !== 'off' : s === 'mastered';
  }).length;
const bosses = (ctx: BadgeContext) => ctx.levels.filter((l) => l.kind === 'boss');
const totalCorrect = (ctx: BadgeContext) =>
  Object.values(ctx.progress.glyphs).reduce((sum, g) => sum + g.correct, 0);

/** Every badge, in display order. The last one is the final prize. */
export const BADGES: readonly BadgeDef[] = [
  {
    id: 'first-contact',
    name: 'Primer contacto',
    description: 'Supera el nivel 1.',
    icon: '◉',
    earned: (c) => passed(c, 1),
  },
  {
    id: 'clean-signal',
    name: 'Señal limpia',
    description: 'Consigue tres estrellas en un nivel.',
    icon: '★',
    earned: (c) => Object.values(c.progress.levels).some((l) => l.stars >= 3),
  },
  {
    id: 'perfectionist',
    name: 'Perfeccionista',
    description: 'Tres estrellas en cinco niveles.',
    icon: '✶',
    earned: (c) => Object.values(c.progress.levels).filter((l) => l.stars >= 3).length >= 5,
  },
  {
    id: 'first-boss',
    name: 'Jefe vencido',
    description: 'Gana tu primer nivel jefe.',
    icon: '⚑',
    earned: (c) => bosses(c).some((b) => passed(c, b.number)),
  },
  {
    id: 'radio-operator',
    name: 'Operador de radio',
    description: 'Gana todos los niveles jefe.',
    icon: '⌁',
    earned: (c) => bosses(c).length > 0 && bosses(c).every((b) => passed(c, b.number)),
  },
  {
    id: 'telegraphist',
    name: 'Telegrafista',
    description: '100 respuestas correctas.',
    icon: '✉',
    earned: (c) => totalCorrect(c) >= 100,
  },
  {
    id: 'streak-3',
    name: 'Tres días seguidos',
    description: 'Practica tres días seguidos.',
    icon: '③',
    earned: (c) => c.progress.streak.best >= 3,
  },
  {
    id: 'streak-7',
    name: 'Una semana',
    description: 'Practica siete días seguidos.',
    icon: '⑦',
    earned: (c) => c.progress.streak.best >= 7,
  },
  {
    id: 'streak-30',
    name: 'Un mes en el aire',
    description: 'Practica treinta días seguidos.',
    icon: '☼',
    earned: (c) => c.progress.streak.best >= 30,
  },
  {
    id: 'half-plate',
    name: 'Media placa',
    description: 'Graba la mitad de las letras.',
    icon: '◐',
    earned: (c) => countState(c, 'learned') * 2 >= c.glyphIds.length,
  },
  {
    id: 'engraved-plate',
    name: 'Placa grabada',
    description: 'Aprende todas las letras.',
    icon: '▣',
    earned: (c) => countState(c, 'learned') === c.glyphIds.length,
  },
  {
    id: 'lit-plate',
    name: 'Placa encendida',
    description: 'Domina todas las letras: la placa completa brilla.',
    icon: '✺',
    earned: (c) => countState(c, 'mastered') === c.glyphIds.length,
  },
];

export const FINAL_BADGE = 'lit-plate';

/** Ids of badges earned now that were not recorded yet. */
export function newBadges(ctx: BadgeContext): string[] {
  return BADGES.filter((b) => !ctx.progress.badges[b.id] && b.earned(ctx)).map((b) => b.id);
}

export function awardBadges(progress: Progress, ids: readonly string[], today: Date): Progress {
  if (ids.length === 0) return progress;
  const stamp = today.toISOString().slice(0, 10);
  const badges = { ...progress.badges };
  for (const id of ids) badges[id] ??= stamp;
  return { ...progress, badges };
}
