import { CompressedTrie, Trie } from '../../src';
import { ALL_WORDS, WORDS_1, WORDS_2 } from '../constants';
import { isValidClassInstance } from '../util/isValidClassInstance';

describe.each([
  ['Trie' as const, Trie],
  ['CompressedTrie' as const, CompressedTrie],
])('Classes >> %s', (instanceType, TrieClass) => {
  it('Insert words and clear structure', () => {
    const instance = new TrieClass();

    expect(isValidClassInstance(instance, instanceType)).toBe(true);

    ALL_WORDS.forEach((word, i) => {
      expect(instance.has(word)).toBe(false);
      expect(instance.add(word)).toBeUndefined();
      expect(instance.has(word)).toBe(true);
      expect(instance.size).toBe(i + 1);
    });

    // Confirm that all values are included in the structure.
    let i = 0;
    for (let word of instance) {
      expect(word).toBe(ALL_WORDS[i]);
      i++;
    }
    expect(i).toBe(ALL_WORDS.length);

    // Try to insert the same values.
    ALL_WORDS.forEach((word) => {
      expect(instance.has(word)).toBe(true);
      expect(instance.add(word)).toBeUndefined();
      expect(instance.has(word)).toBe(true);
      expect(instance.size).toBe(ALL_WORDS.length);
    });

    instance.clear();

    expect(instance.size).toBe(0);
  });

  it('Insert and delete words', () => {
    const instance = new TrieClass(ALL_WORDS);

    expect(isValidClassInstance(instance, instanceType)).toBe(true);

    // Try to remove values that are not included.
    expect(instance.delete('gon')).toBe(false); // Valid prefix, invalid word.
    expect(instance.delete('invalid')).toBe(false); // Invalid prefix.

    // Remove all values.
    ALL_WORDS.forEach((word, i) => {
      expect(instance.has(word)).toBe(true);
      expect(instance.delete(word)).toBe(true);
      expect(instance.has(word)).toBe(false);
      expect(instance.size).toBe(ALL_WORDS.length - i - 1);

      let j = 0;
      for (let k of instance) {
        expect(k).toBe(ALL_WORDS[i + j + 1]);
        j++;
      }
    });

    expect(instance.size).toBe(0);
  });

  it('Insert and search words (1)', () => {
    const instance = new TrieClass(WORDS_1);

    (
      [
        ['!', []],
        ['z', []],
        ['a', ['apple']],
        ['ap', ['apple']],
        ['app', ['apple']],
        ['appl', ['apple']],
        ['apple', ['apple']],
        ['apple8', []],
        ['b', ['bed', 'bear']],
        ['be', ['bed', 'bear']],
        ['bed', ['bed']],
        ['bed4', []],
        ['bea', ['bear']],
        ['bear', ['bear']],
        ['bear7', []],
        ['t', ['test', 'testing']],
        ['te', ['test', 'testing']],
        ['tes', ['test', 'testing']],
        ['test', ['test', 'testing']],
        ['testi', ['testing']],
        ['testin', ['testing']],
        ['testing', ['testing']],
        ['testing2', []],
        ['g', ['get', 'go', 'gone']],
        ['ge', ['get']],
        ['get', ['get']],
        ['get3', []],
        ['go', ['go', 'gone']],
        ['gon', ['gone']],
        ['gone', ['gone']],
        ['gone6', []],
      ] as [string, string[]][]
    ).forEach(([search, expected]) => {
      const found = instance.find(search);
      expect(found).toHaveLength(expected.length);
      expect(expected.every((v) => found.includes(v))).toBe(true);
    });

    instance.clear();
  });

  it('Insert and search words (2)', () => {
    const instance = new TrieClass(WORDS_2);

    (
      [
        ['!', []],
        ['z', []],
        [
          'r',
          [
            'rom',
            'romane',
            'romanus',
            'romulus',
            'rubens',
            'ruber',
            'rubicon',
            'rubicundus',
          ],
        ],
        ['ro', ['rom', 'romane', 'romanus', 'romulus']],
        ['rom', ['rom', 'romane', 'romanus', 'romulus']],
        ['ru', ['rubens', 'ruber', 'rubicon', 'rubicundus']],
        ['rub', ['rubens', 'ruber', 'rubicon', 'rubicundus']],
        ['rube', ['rubens', 'ruber']],
        ['ruben', ['rubens']],
        ['rubens', ['rubens']],
        ['rubens_', []],
        ['ruber', ['ruber']],
        ['ruber_', []],
        ['rubi', ['rubicon', 'rubicundus']],
        ['rubic', ['rubicon', 'rubicundus']],
        ['rubico', ['rubicon']],
        ['rubicon', ['rubicon']],
        ['rubicon_', []],
        ['rubicu', ['rubicundus']],
        ['rubicun', ['rubicundus']],
        ['rubicund', ['rubicundus']],
        ['rubicundu', ['rubicundus']],
        ['rubicundus', ['rubicundus']],
        ['rubicundus_', []],
      ] as [string, string[]][]
    ).forEach(([search, expected]) => {
      const found = instance.find(search);
      expect(found).toHaveLength(expected.length);
      expect(expected.every((v) => found.includes(v))).toBe(true);
    });

    instance.clear();
  });

  it('Symbol iterator', () => {
    const instance = new TrieClass(ALL_WORDS);

    expect([...instance]).toStrictEqual(ALL_WORDS);

    let i = 0;
    for (let entry of instance[Symbol.iterator]()) {
      expect(entry).toBe(ALL_WORDS[i++]);
    }
    expect(i).toBe(ALL_WORDS.length);

    i = ALL_WORDS.length - 1;
    for (let entry of instance[Symbol.iterator](true)) {
      expect(entry).toBe(ALL_WORDS[i--]);
    }
    expect(i).toBe(-1);

    instance.clear();
  });

  it('Entries iterator', () => {
    const instance = new TrieClass(ALL_WORDS);

    let i = 0;
    for (const entry of instance.entries()) {
      expect(entry).toStrictEqual(ALL_WORDS[i++]);
    }
    expect(i).toBe(ALL_WORDS.length);

    i = ALL_WORDS.length - 1;
    for (const entry of instance.entries(true)) {
      expect(entry).toStrictEqual(ALL_WORDS[i--]);
    }
    expect(i).toBe(-1);

    instance.clear();
  });

  it('For-of iterator', () => {
    const instance = new TrieClass(ALL_WORDS);

    let i = 0;
    for (const entry of instance) {
      expect(entry).toBe(ALL_WORDS[i++]);
    }
    expect(i).toBe(ALL_WORDS.length);

    instance.clear();
  });

  it('For-each iterator', () => {
    const instance = new TrieClass(ALL_WORDS);

    let i = 0;
    instance.forEach((entry) => expect(entry).toBe(ALL_WORDS[i++]));
    expect(i).toBe(ALL_WORDS.length);

    instance.clear();
  });

  it('Constructor skips the holes of a sparse array', () => {
    // Writing past the end leaves index 1 a hole.
    const words = ['apple'];
    words[2] = 'lemon';

    expect([...new TrieClass(words)]).toStrictEqual(['apple', 'lemon']);
  });

  it('Invalid constructor arguments', () => {
    const invalidArrays = [
      null,
      'w',
      9,
      {},
      new Set(['w']),
    ] as unknown as string[][];

    invalidArrays.forEach((a) => {
      expect(() => new TrieClass(a)).toThrow(TypeError);
      expect(() => new TrieClass(a)).toThrow(
        `The "initialWords" value must be an array. Current value: "${a}".`
      );
    });

    expect(() => new TrieClass(['w', 9] as string[])).toThrow(
      `The "word" value must be a string. Current value: "9".`
    );
  });

  it('Invalid arguments that cannot be converted to a string', () => {
    const instance = new TrieClass();

    const unprintable = [
      [Symbol('s'), 'Symbol(s)'],
      [Object.create(null), '[object Object]'],
      [
        {
          toString() {
            throw new Error('toString');
          },
        },
        '[object Object]',
      ],
    ] as const;

    unprintable.forEach(([v, shown]) => {
      expect(() => new TrieClass(v as any)).toThrow(
        new TypeError(
          `The "initialWords" value must be an array. Current value: "${shown}".`
        )
      );

      expect(() => instance.add(v as any)).toThrow(
        new TypeError(
          `The "word" value must be a string. Current value: "${shown}".`
        )
      );

      expect(() => instance.entries(v as any)).toThrow(
        new TypeError(
          `The "reversed" value must be a boolean. Current value: "${shown}".`
        )
      );

      expect(() => instance.forEach(v as any)).toThrow(
        new TypeError(
          `The "callback" value must be a function. Current value: "${shown}".`
        )
      );
    });
  });

  it('Long invalid arguments are cut in the error message', () => {
    const message = (shown: string) =>
      `The "initialWords" value must be an array. Current value: "${shown}".`;

    expect(() => new TrieClass('w'.repeat(200) as any)).toThrow(
      new TypeError(message('w'.repeat(200)))
    );

    expect(() => new TrieClass('w'.repeat(201) as any)).toThrow(
      new TypeError(message(`${'w'.repeat(200)}…`))
    );

    // The cut never splits a surrogate pair.
    expect(() => new TrieClass(`${'w'.repeat(199)}😀` as any)).toThrow(
      new TypeError(message(`${'w'.repeat(199)}…`))
    );

    expect(() => new TrieClass(`${'w'.repeat(198)}😀w` as any)).toThrow(
      new TypeError(message(`${'w'.repeat(198)}😀…`))
    );

    // A value with no string form is shown by its tag, which is cut as well.
    const tagged = Object.create(null, {
      [Symbol.toStringTag]: { value: 'w'.repeat(200) },
    });

    expect(() => new TrieClass(tagged)).toThrow(
      new TypeError(message(`[object ${'w'.repeat(192)}…`))
    );
  });

  it('Invalid string arguments', () => {
    const instance = new TrieClass();

    expect(() => instance.add('')).toThrow(TypeError);
    expect(() => instance.add('')).toThrow(
      `The "word" value must not be empty.`
    );

    expect(() => instance.find('')).toThrow(TypeError);
    expect(() => instance.find('')).toThrow(
      `The "prefix" value must not be empty.`
    );

    const invalidWords = [null, undefined, 9, {}, [], () => {}] as string[];

    invalidWords.forEach((w) => {
      expect(() => instance.add(w)).toThrow(TypeError);
      expect(() => instance.add(w)).toThrow(
        `The "word" value must be a string. Current value: "${w}".`
      );
    });

    invalidWords.forEach((w) => {
      expect(() => instance.delete(w)).toThrow(TypeError);
      expect(() => instance.delete(w)).toThrow(
        `The "word" value must be a string. Current value: "${w}".`
      );
    });

    invalidWords.forEach((w) => {
      expect(() => instance.find(w)).toThrow(TypeError);
      expect(() => instance.find(w)).toThrow(
        `The "prefix" value must be a string. Current value: "${w}".`
      );
    });

    invalidWords.forEach((w) => {
      expect(() => instance.has(w)).toThrow(TypeError);
      expect(() => instance.has(w)).toThrow(
        `The "word" value must be a string. Current value: "${w}".`
      );
    });
  });

  it('Invalid boolean arguments', () => {
    const instance = new TrieClass();

    const invalidReversed = [null, 'w', 9, {}, [], () => {}] as boolean[];

    invalidReversed.forEach((r) => {
      expect(() => instance[Symbol.iterator](r)).toThrow(TypeError);
      expect(() => instance[Symbol.iterator](r)).toThrow(
        `The "reversed" value must be a boolean. Current value: "${r}".`
      );
    });

    invalidReversed.forEach((r) => {
      expect(() => instance.entries(r)).toThrow(TypeError);
      expect(() => instance.entries(r)).toThrow(
        `The "reversed" value must be a boolean. Current value: "${r}".`
      );
    });
  });

  it('Invalid function arguments', () => {
    const instance = new TrieClass();

    const invalidReversed = [undefined, null, 'w', 9, {}, []] as Array<
      () => any
    >;

    invalidReversed.forEach((f) => {
      expect(() => instance.forEach(f)).toThrow(TypeError);
      expect(() => instance.forEach(f)).toThrow(
        `The "callback" value must be a function. Current value: "${f}".`
      );
    });
  });

  it('Deleting a sibling keeps the remaining subtree reachable', () => {
    const instance = new TrieClass(['xy', 'xyy', 'xz']);

    expect(instance.delete('xz')).toBe(true);

    expect(instance.size).toBe(2);
    expect(instance.has('xy')).toBe(true);
    expect(instance.has('xyy')).toBe(true);
    expect(instance.find('x').sort()).toEqual(['xy', 'xyy']);
    const words = [...instance].sort();
    expect(words).toEqual(['xy', 'xyy']);

    for (const word of words) {
      expect(instance.has(word)).toBe(true);
      expect(instance.delete(word)).toBe(true);
    }

    expect(instance.size).toBe(0);
  });

  it('Find returns exactly the words that start with the prefix', () => {
    expect(new TrieClass(['apple', 'banana']).find('apricot')).toEqual([]);
    expect(new TrieClass(['ab', 'abc', 'abd']).find('abab')).toEqual([]);

    const instance = new TrieClass(['a', 'aab']);
    expect(instance.find('aab')).toEqual(['aab']);
    expect(instance.find('aa')).toEqual(['aab']);
    expect(instance.find('a').sort()).toEqual(['a', 'aab']);
  });

  it('Inserting a lone high surrogate first keeps the full character reachable', () => {
    const instance = new TrieClass(['\uD83D', '\u{1F600}']);

    expect(instance.has('\u{1F600}')).toBe(true);
    expect(instance.find('\u{1F600}')).toEqual(['\u{1F600}']);
    expect(instance.delete('\u{1F600}')).toBe(true);
    expect(instance.size).toBe(1);
  });

  it('Words sharing a high surrogate are not split inside the pair', () => {
    const instance = new TrieClass(['a\u{1F600}b', 'a\u{1F601}c']);

    expect(instance.find('a\uD83D')).toEqual([]);
    expect(instance.find('a').sort()).toEqual(['a\u{1F600}b', 'a\u{1F601}c']);
    expect(instance.has('a\u{1F601}c')).toBe(true);
    expect(instance.delete('a\u{1F600}b')).toBe(true);
    expect([...instance]).toEqual(['a\u{1F601}c']);
  });

  it('Find returns a result larger than the call stack limit', () => {
    const words = Array.from({ length: 200_000 }, (_, i) => `p${i}`);

    expect(new TrieClass(words).find('p')).toHaveLength(words.length);
  });

  it('Clearing during iteration ends the loop', () => {
    const forward = new TrieClass(['a', 'b', 'c']);
    const seenForward: string[] = [];

    forward.forEach((word) => {
      seenForward.push(word);
      forward.clear();
    });

    const reverse = new TrieClass(['a', 'b', 'c']);
    const seenReverse: string[] = [];

    for (const word of reverse.entries(true)) {
      seenReverse.push(word);
      reverse.clear();
    }

    expect(seenForward).toEqual(['a']);
    expect(seenReverse).toEqual(['c']);
    expect(forward.size).toBe(0);
    expect([...reverse]).toEqual([]);
  });

  it('Deleting the current word during iteration ends the loop', () => {
    const forward = new TrieClass(['a', 'b', 'c']);
    const seenForward: string[] = [];

    forward.forEach((word) => {
      seenForward.push(word);
      forward.delete(word);
    });

    const reverse = new TrieClass(['a', 'b', 'c']);
    const seenReverse: string[] = [];

    for (const word of reverse.entries(true)) {
      seenReverse.push(word);
      reverse.delete(word);
    }

    expect(seenForward).toEqual(['a']);
    expect(seenReverse).toEqual(['c']);
    expect([...forward]).toEqual(['b', 'c']);
    expect([...reverse]).toEqual(['a', 'b']);
  });

  it('Adding during iteration extends a forward loop only', () => {
    const forward = new TrieClass(['a', 'b']);
    const seenForward: string[] = [];

    forward.forEach((word) => {
      seenForward.push(word);

      if ('b' === word) {
        forward.add('c');
      }
    });

    const reverse = new TrieClass(['a', 'b']);
    const seenReverse: string[] = [];

    for (const word of reverse.entries(true)) {
      seenReverse.push(word);
      reverse.add('c');
    }

    expect(seenForward).toEqual(['a', 'b', 'c']);
    expect(seenReverse).toEqual(['b', 'a']);
    expect([...forward]).toEqual(['a', 'b', 'c']);
    expect([...reverse]).toEqual(['a', 'b', 'c']);
  });
});
