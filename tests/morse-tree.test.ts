import { describe, expect, it } from 'vitest';
import { LETTERS, MORSE_CODE } from '../src/alphabets/morse/code';
import { MORSE_TREE, childrenOf, pathTo } from '../src/alphabets/morse/tree';

const at = (letter: keyof typeof MORSE_CODE): [number, number] => {
  const n = MORSE_TREE.nodes[letter];
  return [n.col, n.row];
};

describe('Morse tree layout', () => {
  it('places all 26 letters on distinct cells', () => {
    const cells = new Set(LETTERS.map((l) => at(l).join(',')));
    expect(cells.size).toBe(26);
    expect(cells.has('0,0')).toBe(false); // the antenna's cell
  });

  it('runs dots to the right of the antenna and dashes to the left', () => {
    expect(['E', 'I', 'S', 'H'].map((l) => at(l as 'E'))).toEqual([
      [1, 0],
      [2, 0],
      [3, 0],
      [4, 0],
    ]);
    expect(['T', 'M', 'O'].map((l) => at(l as 'T'))).toEqual([
      [-1, 0],
      [-2, 0],
      [-3, 0],
    ]);
  });

  it('hangs branches as described on the plate', () => {
    const below = (child: 'A', parent: 'E') => {
      const [cc, cr] = at(child);
      const [pc, pr] = at(parent);
      return cc === pc && cr > pr;
    };
    const rightOf = (child: 'A', parent: 'E') => {
      const [cc, cr] = at(child);
      const [pc, pr] = at(parent);
      return cr === pr && cc === pc + 1;
    };
    const leftOf = (child: 'A', parent: 'E') => {
      const [cc, cr] = at(child);
      const [pc, pr] = at(parent);
      return cr === pr && cc === pc - 1;
    };
    const pairs: [string, string, typeof below][] = [
      ['A', 'E', below],
      ['R', 'A', rightOf],
      ['L', 'R', rightOf],
      ['W', 'A', below],
      ['P', 'W', rightOf],
      ['J', 'W', below],
      ['U', 'I', below],
      ['V', 'S', below],
      ['N', 'T', below],
      ['K', 'N', leftOf],
      ['Y', 'K', leftOf],
      ['C', 'K', below],
      ['D', 'N', below],
      ['X', 'D', leftOf],
      ['B', 'D', below],
      ['G', 'M', below],
      ['Q', 'G', leftOf],
      ['Z', 'G', below],
    ];
    for (const [child, parent, rel] of pairs) {
      expect(rel(child as 'A', parent as 'E'), `${child} vs ${parent}`).toBe(true);
    }
  });

  it('uses the last symbol of the code as the pad shape', () => {
    expect(MORSE_TREE.nodes.A.symbol).toBe('-');
    expect(MORSE_TREE.nodes.R.symbol).toBe('.');
  });

  it('keeps vertical traces clear of other pads', () => {
    for (const letter of LETTERS) {
      const node = MORSE_TREE.nodes[letter];
      if (node.direction !== 'down' || !node.parent) continue;
      const parent = MORSE_TREE.nodes[node.parent];
      for (const other of LETTERS) {
        const o = MORSE_TREE.nodes[other];
        const onTrace = o.col === node.col && o.row > parent.row && o.row < node.row;
        expect(onTrace, `${other} sits on the trace ${node.parent}→${letter}`).toBe(false);
      }
    }
  });
});

describe('pathTo', () => {
  it('lists the letters walked from the antenna', () => {
    expect(pathTo('E')).toEqual(['E']);
    expect(pathTo('L')).toEqual(['E', 'A', 'R', 'L']);
    expect(pathTo('Q')).toEqual(['T', 'M', 'G', 'Q']);
  });

  it('has one step per symbol for every letter', () => {
    for (const letter of LETTERS) {
      expect(pathTo(letter)).toHaveLength(MORSE_CODE[letter].length);
    }
  });
});

describe('childrenOf', () => {
  it('starts the tree at E and T', () => {
    expect(childrenOf(null).sort()).toEqual(['E', 'T']);
  });
});
