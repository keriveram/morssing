import { LETTERS, MORSE_TREE, type Letter } from '../../alphabets/morse';
import type { GlyphState } from '../../core/progress';

/**
 * The brass plate: the Morse tree drawn as a printed circuit.
 * Every coordinate is derived from MORSE_TREE, so the SVG scales from 360 px phones
 * to wide screens through its viewBox.
 */
const CELL = 100;
const HALF = Math.max(-MORSE_TREE.minCol, MORSE_TREE.maxCol);
const PAD_X = 70;
const TOP = 175;
const BOTTOM = 95;
export const BOARD_WIDTH = HALF * 2 * CELL + PAD_X * 2;
export const BOARD_HEIGHT = TOP + (MORSE_TREE.rows - 1) * CELL + BOTTOM;
const ROOT = { x: BOARD_WIDTH / 2, y: TOP };

function position(letter: Letter) {
  const n = MORSE_TREE.nodes[letter];
  return { x: ROOT.x + n.col * CELL, y: TOP + n.row * CELL };
}

const SYMBOL_NAME = { '.': 'punto', '-': 'raya' } as const;

export interface BoardProps {
  /** Learning state per letter: off (dark), learned (engraved) or mastered (lit). */
  states?: Partial<Record<Letter, GlyphState>>;
  /** Letters whose pads and traces are highlighted, e.g. the path to a new letter. */
  highlight?: readonly Letter[];
  /** Letter flashing right now (while its pattern plays). */
  active?: Letter | null;
  /** Makes pads tappable (for the Path exercise). */
  onSelect?: (letter: Letter) => void;
  /** Letters already tapped correctly (Path exercise). */
  marked?: readonly Letter[];
  /** Letter just tapped by mistake. */
  wrong?: Letter | null;
  /** Hide letter names (so the map does not give away the answer). */
  hideLabels?: boolean;
  label?: string;
  class?: string;
}

export function Board({
  states = {},
  highlight = [],
  active = null,
  onSelect,
  marked = [],
  wrong = null,
  hideLabels = false,
  label = 'Placa del árbol Morse',
  class: className = '',
}: BoardProps) {
  const lit = (l: Letter) => states[l] && states[l] !== 'off';
  const traceClass = (child: Letter) => {
    const classes = ['trace'];
    if (lit(child)) classes.push('lit');
    if (highlight.includes(child)) classes.push('hl');
    if (marked.includes(child)) classes.push('marked');
    return classes.join(' ');
  };

  return (
    <svg
      class={`board ${onSelect ? 'interactive' : ''} ${className}`}
      viewBox={`0 0 ${BOARD_WIDTH} ${BOARD_HEIGHT}`}
      role={onSelect ? 'group' : 'img'}
      aria-label={label}
    >
      <defs>
        <linearGradient id="brass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#f3d68a" />
          <stop offset="0.45" stop-color="#c99a3d" />
          <stop offset="1" stop-color="#8c6422" />
        </linearGradient>
        <radialGradient id="matte" cx="0.5" cy="0.35" r="0.8">
          <stop offset="0" stop-color="#1b1a17" />
          <stop offset="1" stop-color="#0b0b0a" />
        </radialGradient>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Plate */}
      <rect
        x="10"
        y="10"
        width={BOARD_WIDTH - 20}
        height={BOARD_HEIGHT - 20}
        rx="44"
        fill="url(#matte)"
        stroke="url(#brass)"
        stroke-width="6"
      />
      <rect
        x="30"
        y="30"
        width={BOARD_WIDTH - 60}
        height={BOARD_HEIGHT - 60}
        rx="28"
        fill="none"
        class="engrave-line"
      />
      {/* Key-ring hole, top right */}
      <circle
        cx={BOARD_WIDTH - 72}
        cy="72"
        r="30"
        fill="none"
        stroke="url(#brass)"
        stroke-width="7"
      />
      <circle cx={BOARD_WIDTH - 72} cy="72" r="20" class="hole" />
      <text x="62" y="92" class="wordmark" font-size="40" font-weight="700" letter-spacing="8">
        MORSSING
      </text>

      {/* Traces */}
      <g aria-hidden="true">
        {LETTERS.map((letter) => {
          const node = MORSE_TREE.nodes[letter];
          const from = node.parent ? position(node.parent) : ROOT;
          const to = position(letter);
          return (
            <line
              key={letter}
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
              class={traceClass(letter)}
            />
          );
        })}
      </g>

      {/* Antenna */}
      <g class="antenna" aria-hidden="true">
        <line x1={ROOT.x} y1={ROOT.y} x2={ROOT.x} y2={ROOT.y - 92} />
        <path
          d={`M ${ROOT.x - 26} ${ROOT.y - 30} L ${ROOT.x} ${ROOT.y - 92} L ${ROOT.x + 26} ${ROOT.y - 30}`}
        />
        {[22, 40, 58].map((r) => (
          <g key={r}>
            <path d={arc(ROOT.x, ROOT.y - 92, r, -1)} />
            <path d={arc(ROOT.x, ROOT.y - 92, r, 1)} />
          </g>
        ))}
        <circle cx={ROOT.x} cy={ROOT.y} r="17" class="root-pad" />
      </g>

      {/* Pads */}
      {LETTERS.map((letter) => {
        const node = MORSE_TREE.nodes[letter];
        const { x, y } = position(letter);
        const state = states[letter] ?? 'off';
        const classes = ['node', state];
        if (highlight.includes(letter)) classes.push('hl');
        if (active === letter) classes.push('active');
        if (marked.includes(letter)) classes.push('marked');
        if (wrong === letter) classes.push('wrong');
        const isDash = node.symbol === '-';
        const right = node.col > 0;
        const lx = x + (right ? -1 : 1) * (isDash ? 34 : 22);
        const spoken = [...node.code].map((s) => SYMBOL_NAME[s as '.' | '-']).join(' ');
        const interactiveProps = onSelect
          ? {
              role: 'button' as const,
              tabIndex: 0,
              'aria-label': hideLabels ? `Nodo ${spoken}` : `${letter}: ${spoken}`,
              onClick: () => onSelect(letter),
              onKeyDown: (e: KeyboardEvent) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelect(letter);
                }
              },
            }
          : {};
        return (
          <g key={letter} class={classes.join(' ')} {...interactiveProps}>
            {onSelect && <circle cx={x} cy={y} r="44" class="hit" />}
            {isDash ? (
              <rect x={x - 27} y={y - 10} width="54" height="20" rx="4" class="pad" />
            ) : (
              <circle cx={x} cy={y} r="15" class="pad" />
            )}
            {!hideLabels && (
              <text
                x={lx}
                y={y - 22}
                class="label"
                font-size="40"
                font-weight="700"
                text-anchor={right ? 'end' : 'start'}
              >
                {letter}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/** Quarter arc beside the antenna tip, on the left (-1) or right (1). */
function arc(cx: number, cy: number, r: number, side: -1 | 1): string {
  const a0 = (-35 * Math.PI) / 180;
  const a1 = (35 * Math.PI) / 180;
  const p = (a: number) => [cx + side * r * Math.cos(a), cy + r * Math.sin(a)];
  const [x0, y0] = p(a0);
  const [x1, y1] = p(a1);
  return `M ${x0} ${y0} A ${r} ${r} 0 0 ${side === 1 ? 1 : 0} ${x1} ${y1}`;
}
