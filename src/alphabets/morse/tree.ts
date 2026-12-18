import { MORSE_CODE, decodeLetter, type Letter, type MorseSymbol } from './code';

/**
 * Board layout of the Morse tree, as engraved on the brass plate.
 *
 * The antenna (root) sits at the top centre, at grid position (0, 0).
 * - Right half (codes starting with a dot): a dot continues to the right, a dash goes down.
 * - Left half (codes starting with a dash): a dash continues to the left, a dot goes down.
 *
 * Positions are integer grid cells computed from the data, so the drawing never needs
 * hand-placed coordinates. Each branch that goes down is pushed below every row its
 * sibling uses, which keeps traces from crossing.
 */
export interface TreeNode {
  /** Letter at this node. */
  letter: Letter;
  /** Full Morse code of the letter. */
  code: string;
  /** Last symbol of the code: decides whether the pad is drawn as a dot or a dash. */
  symbol: MorseSymbol;
  /** Parent letter, or null when the parent is the antenna. */
  parent: Letter | null;
  /** Grid column: negative on the left half, positive on the right. */
  col: number;
  /** Grid row: 0 is the antenna row, growing downward. */
  row: number;
  /** Direction from the parent to this node. */
  direction: 'left' | 'right' | 'down';
}

export interface TreeLayout {
  nodes: Record<Letter, TreeNode>;
  minCol: number;
  maxCol: number;
  rows: number;
}

function childCode(code: string, symbol: MorseSymbol): string {
  return code + symbol;
}

function layoutSide(side: 'left' | 'right'): TreeNode[] {
  const along: MorseSymbol = side === 'right' ? '.' : '-';
  const across: MorseSymbol = side === 'right' ? '-' : '.';
  const step = side === 'right' ? 1 : -1;
  const nodes: TreeNode[] = [];

  // Returns the number of rows used by the subtree rooted at `code`.
  const place = (
    code: string,
    col: number,
    row: number,
    parent: Letter | null,
    direction: TreeNode['direction'],
  ): number => {
    const letter = decodeLetter(code);
    if (!letter) return 0;
    nodes.push({
      letter,
      code,
      symbol: code[code.length - 1] as MorseSymbol,
      parent,
      col,
      row,
      direction,
    });
    let height = Math.max(1, place(childCode(code, along), col + step, row, letter, side));
    height += place(childCode(code, across), col, row + height, letter, 'down');
    return height;
  };

  place(along, step, 0, null, side);
  return nodes;
}

function buildLayout(): TreeLayout {
  const all = [...layoutSide('right'), ...layoutSide('left')];
  const nodes = Object.fromEntries(all.map((n) => [n.letter, n])) as Record<Letter, TreeNode>;
  return {
    nodes,
    minCol: Math.min(0, ...all.map((n) => n.col)),
    maxCol: Math.max(0, ...all.map((n) => n.col)),
    rows: Math.max(...all.map((n) => n.row)) + 1,
  };
}

export const MORSE_TREE: TreeLayout = buildLayout();

/**
 * Letters from the antenna down to `letter`, in the order they are visited
 * (for A: E, A). Every prefix of the code that is itself a letter appears once.
 */
export function pathTo(letter: Letter): Letter[] {
  const code = MORSE_CODE[letter];
  const path: Letter[] = [];
  for (let i = 1; i <= code.length; i += 1) {
    const step = decodeLetter(code.slice(0, i));
    if (step) path.push(step);
  }
  return path;
}

/** Letters whose node hangs directly from `letter` (or from the antenna for null). */
export function childrenOf(letter: Letter | null): Letter[] {
  return Object.values(MORSE_TREE.nodes)
    .filter((n) => n.parent === letter)
    .map((n) => n.letter);
}
