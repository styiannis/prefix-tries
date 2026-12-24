import { CompressedTrieMap, TrieMap } from '../../src';
import { ALL_WORDS, ALL_WORDS_VALUES, WORDS_1, WORDS_2 } from '../constants';
import { isValidClassInstance } from '../util/isValidClassInstance';

describe.each([
  ['TrieMap' as const, TrieMap],
  ['CompressedTrieMap' as const, CompressedTrieMap],
])('Classes >> %s', (instanceType, TrieMapClass) => {
  it('Insert words and clear structure', () => {
    const instance = new TrieMapClass();

    expect(isValidClassInstance(instance, instanceType)).toBe(true);

    ALL_WORDS.forEach((word, i) => {
      const key = word;
      const value = `{{${word}}}`;
      expect(instance.has(key)).toBe(false);
      expect(instance.get(key)).toBeUndefined();
      expect(instance.set(key, value)).toBeUndefined();
      expect(instance.has(key)).toBe(true);
      expect(instance.get(key)).toBe(value);
      expect(instance.size).toBe(i + 1);
    });

    // Confirm that all values are included in the structure.
    let i = 0;
    for (let entry of instance) {
      expect(entry).toStrictEqual([ALL_WORDS[i], `{{${ALL_WORDS[i]}}}`]);
      i++;
    }

    // Try to insert the same values.
    ALL_WORDS.forEach((word) => {
      const key = word;
      const value = `{{${word}}}`;
      expect(instance.has(key)).toBe(true);
      expect(instance.get(key)).toBe(value);
      expect(instance.set(key, value)).toBeUndefined();
      expect(instance.has(key)).toBe(true);
      expect(instance.get(key)).toBe(value);
      expect(instance.size).toBe(ALL_WORDS.length);
    });

    instance.clear();

    expect(instance.size).toBe(0);
  });

  it('Insert and delete words', () => {
    const instance = new TrieMapClass(ALL_WORDS.map((w) => [w, `{{${w}}}`]));

    expect(isValidClassInstance(instance, instanceType)).toBe(true);

    // Try to remove values that are not included.
    expect(instance.delete('gon')).toBe(false); // Valid prefix, invalid word.
    expect(instance.delete('invalid')).toBe(false); // Invalid prefix.

    // Remove all values.
    ALL_WORDS.forEach((word, i) => {
      expect(instance.has(word)).toBe(true);
      expect(instance.get(word)).toBe(`{{${word}}}`);
      expect(instance.delete(word)).toBe(true);
      expect(instance.has(word)).toBe(false);
      expect(instance.get(word)).toBeUndefined();
      expect(instance.size).toBe(ALL_WORDS.length - i - 1);

      let j = 0;
      for (let [k, v] of instance) {
        expect(k).toBe(ALL_WORDS[i + j + 1]);
        expect(v).toBe(`{{${k}}}`);
        j++;
      }
    });

    expect(instance.size).toBe(0);
  });

  it('Insert and update words values', () => {
    const instance = new TrieMapClass(ALL_WORDS.map((w) => [w, `{{${w}}}`]));

    ALL_WORDS.forEach((word) => {
      expect(instance.get(word)).toBe(`{{${word}}}`);
      instance.set(word, `UPDATED_VALUE[${word}]`);
      expect(instance.get(word)).toBe(`UPDATED_VALUE[${word}]`);
    });

    instance.clear();

    expect(instance.size).toBe(0);
  });

  it('Insert and search words (1)', () => {
    const instance = new TrieMapClass(WORDS_1.map((w) => [w, `{{${w}}}`]));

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
      expect(
        found.every(([k, v]) => expected.includes(k) && v === `{{${k}}}`)
      ).toBe(true);
    });

    instance.clear();
  });

  it('Insert and search words (2)', () => {
    const instance = new TrieMapClass(WORDS_2.map((w) => [w, `{{${w}}}`]));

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
      expect(
        found.every(([k, v]) => expected.includes(k) && v === `{{${k}}}`)
      ).toBe(true);
    });

    instance.clear();
  });

  it('Insert and search words (3)', () => {
    const instance = new TrieMapClass(['cart'].map((w) => [w, `{{${w}}}`]));

    (
      [
        ['c', ['cart']],
        ['ca', ['cart']],
        ['car', ['cart']],
        ['cart', ['cart']],
      ] as [string, string[]][]
    ).forEach(([search, expected]) => {
      const found = instance.find(search);
      expect(found).toHaveLength(expected.length);
      expect(
        found.every(([k, v]) => expected.includes(k) && v === `{{${k}}}`)
      ).toBe(true);
    });

    instance.set('cat', '{{cat}}');

    (
      [
        ['c', ['cat', 'cart']],
        ['ca', ['cat', 'cart']],
        ['car', ['cart']],
        ['cart', ['cart']],
      ] as [string, string[]][]
    ).forEach(([search, expected]) => {
      const found = instance.find(search);
      expect(found).toHaveLength(expected.length);
      expect(
        found.every(([k, v]) => expected.includes(k) && v === `{{${k}}}`)
      ).toBe(true);
    });

    instance.set('car', '{{car}}');

    (
      [
        ['c', ['car', 'cat', 'cart']],
        ['ca', ['car', 'cat', 'cart']],
        ['car', ['car', 'cart']],
        ['cart', ['cart']],
      ] as [string, string[]][]
    ).forEach(([search, expected]) => {
      const found = instance.find(search);
      expect(found).toHaveLength(expected.length);
      expect(
        found.every(([k, v]) => expected.includes(k) && v === `{{${k}}}`)
      ).toBe(true);
    });

    instance.clear();
  });

  it('Symbol iterator', () => {
    const instance = new TrieMapClass(ALL_WORDS_VALUES);

    expect([...instance]).toStrictEqual(ALL_WORDS_VALUES);

    let i = 0;
    for (const entry of instance[Symbol.iterator]()) {
      expect(entry).toStrictEqual(ALL_WORDS_VALUES[i++]);
    }
    expect(i).toBe(ALL_WORDS_VALUES.length);

    i = ALL_WORDS.length - 1;
    for (const entry of instance[Symbol.iterator](true)) {
      expect(entry).toStrictEqual(ALL_WORDS_VALUES[i--]);
    }
    expect(i).toBe(-1);

    instance.clear();
  });

  it('Entries iterator', () => {
    const instance = new TrieMapClass(ALL_WORDS_VALUES);

    let i = 0;
    for (const entry of instance.entries()) {
      expect(entry).toStrictEqual(ALL_WORDS_VALUES[i++]);
    }
    expect(i).toBe(ALL_WORDS_VALUES.length);

    i = ALL_WORDS_VALUES.length - 1;
    for (const entry of instance.entries(true)) {
      expect(entry).toStrictEqual(ALL_WORDS_VALUES[i--]);
    }
    expect(i).toBe(-1);

    instance.clear();
  });

  it('Keys iterator', () => {
    const instance = new TrieMapClass(ALL_WORDS_VALUES);

    let i = 0;
    for (const key of instance.keys()) {
      expect(key).toStrictEqual(ALL_WORDS_VALUES[i++]?.[0]);
    }
    expect(i).toBe(ALL_WORDS_VALUES.length);

    i = ALL_WORDS_VALUES.length - 1;
    for (const key of instance.keys(true)) {
      expect(key).toStrictEqual(ALL_WORDS_VALUES[i--]?.[0]);
    }
    expect(i).toBe(-1);

    instance.clear();
  });

  it('Values iterator', () => {
    const instance = new TrieMapClass(ALL_WORDS_VALUES);

    let i = 0;
    for (const value of instance.values()) {
      expect(value).toStrictEqual(ALL_WORDS_VALUES[i++]?.[1]);
    }
    expect(i).toBe(ALL_WORDS_VALUES.length);

    i = ALL_WORDS_VALUES.length - 1;
    for (const value of instance.values(true)) {
      expect(value).toStrictEqual(ALL_WORDS_VALUES[i--]?.[1]);
    }
    expect(i).toBe(-1);

    instance.clear();
  });

  it('For-of iterator', () => {
    const instance = new TrieMapClass(ALL_WORDS_VALUES);

    let i = 0;
    for (const entry of instance) {
      expect(entry).toStrictEqual(ALL_WORDS_VALUES[i++]);
    }
    expect(i).toBe(ALL_WORDS_VALUES.length);

    instance.clear();
  });

  it('For-each iterator', () => {
    const instance = new TrieMapClass(ALL_WORDS_VALUES);

    let i = 0;
    instance.forEach((value, word) => {
      expect(word).toStrictEqual(ALL_WORDS_VALUES[i]?.[0]);
      expect(value).toStrictEqual(ALL_WORDS_VALUES[i]?.[1]);
      i++;
    });
    expect(i).toBe(ALL_WORDS_VALUES.length);

    instance.clear();
  });

  it('Constructor skips the holes of a sparse array', () => {
    // Writing past the end leaves index 1 a hole.
    const entries: [string, number][] = [['apple', 1]];
    entries[2] = ['lemon', 2];

    expect([...new TrieMapClass(entries)]).toStrictEqual([
      ['apple', 1],
      ['lemon', 2],
    ]);
  });

  it('Invalid constructor arguments', () => {
    const invalidArrays = [
      null,
      'w',
      9,
      {},
      new Map([['w', 1]]),
    ] as unknown as [string, number][][];

    invalidArrays.forEach((a) => {
      expect(() => new TrieMapClass(a)).toThrow(TypeError);
      expect(() => new TrieMapClass(a)).toThrow(
        `The "initialWordValues" value must be an array. Current value: "${a}".`
      );
    });

    const invalidEntries = [null, 'w', 9, {}] as unknown as [string, number][];

    invalidEntries.forEach((e) => {
      expect(() => new TrieMapClass([e])).toThrow(TypeError);
      expect(() => new TrieMapClass([e])).toThrow(
        `The "entry" value must be a [word, value] pair. Current value: "${e}".`
      );
    });

    const invalidPairs = [[], ['w'], ['w', 1, 2]] as unknown as [
      string,
      number,
    ][];

    invalidPairs.forEach((e) => {
      expect(() => new TrieMapClass([e])).toThrow(TypeError);
      expect(() => new TrieMapClass([e])).toThrow(
        `The "entry" value must be a [word, value] pair. Current value: "${e}".`
      );
    });

    expect(
      () => new TrieMapClass([[9, 1]] as unknown as [string, number][])
    ).toThrow(`The "word" value must be a string. Current value: "9".`);
  });

  it('Invalid arguments that cannot be converted to a string', () => {
    const instance = new TrieMapClass();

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
      expect(() => new TrieMapClass(v as any)).toThrow(
        new TypeError(
          `The "initialWordValues" value must be an array. Current value: "${shown}".`
        )
      );

      expect(() => new TrieMapClass([v as any])).toThrow(
        new TypeError(
          `The "entry" value must be a [word, value] pair. Current value: "${shown}".`
        )
      );

      expect(() => instance.set(v as any, 1)).toThrow(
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

  it('Invalid string arguments', () => {
    const instance = new TrieMapClass();

    const ANY_VALUE = 'ANY_VALUE';

    expect(() => instance.set('', ANY_VALUE)).toThrow(TypeError);
    expect(() => instance.set('', ANY_VALUE)).toThrow(
      'The "word" value must not be empty'
    );

    expect(() => instance.find('')).toThrow(TypeError);
    expect(() => instance.find('')).toThrow(
      'The "prefix" value must not be empty'
    );

    const invalidWords = [null, undefined, 9, {}, [], () => {}] as string[];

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
      expect(() => instance.get(w)).toThrow(TypeError);
      expect(() => instance.get(w)).toThrow(
        `The "word" value must be a string. Current value: "${w}".`
      );
    });

    invalidWords.forEach((w) => {
      expect(() => instance.has(w)).toThrow(TypeError);
      expect(() => instance.has(w)).toThrow(
        `The "word" value must be a string. Current value: "${w}".`
      );
    });

    invalidWords.forEach((w) => {
      expect(() => instance.set(w, 'ANY')).toThrow(TypeError);
      expect(() => instance.set(w, 'ANY')).toThrow(
        `The "word" value must be a string. Current value: "${w}".`
      );
    });
  });

  it('Invalid boolean arguments', () => {
    const instance = new TrieMapClass();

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

    invalidReversed.forEach((r) => {
      expect(() => instance.keys(r)).toThrow(TypeError);
      expect(() => instance.keys(r)).toThrow(
        `The "reversed" value must be a boolean. Current value: "${r}".`
      );
    });

    invalidReversed.forEach((r) => {
      expect(() => instance.values(r)).toThrow(TypeError);
      expect(() => instance.values(r)).toThrow(
        `The "reversed" value must be a boolean. Current value: "${r}".`
      );
    });
  });

  it('Invalid function arguments', () => {
    const instance = new TrieMapClass();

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
    const instance = new TrieMapClass([
      ['xy', 1],
      ['xyy', 2],
      ['xz', 3],
    ]);

    expect(instance.delete('xz')).toBe(true);

    expect(instance.size).toBe(2);
    expect(instance.get('xy')).toBe(1);
    expect(instance.get('xyy')).toBe(2);
    expect(instance.find('x').sort()).toEqual([
      ['xy', 1],
      ['xyy', 2],
    ]);
    const entries = [...instance].sort();
    expect(entries).toEqual([
      ['xy', 1],
      ['xyy', 2],
    ]);

    for (const [word] of entries) {
      expect(instance.has(word)).toBe(true);
      expect(instance.delete(word)).toBe(true);
    }

    expect(instance.size).toBe(0);
  });

  it('Find returns exactly the words that start with the prefix', () => {
    expect(
      new TrieMapClass([
        ['apple', 1],
        ['banana', 2],
      ]).find('apricot')
    ).toEqual([]);
    expect(
      new TrieMapClass([
        ['ab', 1],
        ['abc', 2],
        ['abd', 3],
      ]).find('abab')
    ).toEqual([]);

    const instance = new TrieMapClass([
      ['a', 1],
      ['aab', 2],
    ]);
    expect(instance.find('aab')).toEqual([['aab', 2]]);
    expect(instance.find('aa')).toEqual([['aab', 2]]);
    expect(instance.find('a').sort()).toEqual([
      ['a', 1],
      ['aab', 2],
    ]);
  });

  it('Inserting a lone high surrogate first keeps the full character reachable', () => {
    const instance = new TrieMapClass([
      ['\uD83D', 1],
      ['\u{1F600}', 2],
    ]);

    expect(instance.has('\u{1F600}')).toBe(true);
    expect(instance.get('\u{1F600}')).toBe(2);
    expect(instance.find('\u{1F600}')).toEqual([['\u{1F600}', 2]]);
    expect(instance.delete('\u{1F600}')).toBe(true);
    expect(instance.size).toBe(1);
  });

  it('Words sharing a high surrogate are not split inside the pair', () => {
    const instance = new TrieMapClass([
      ['a\u{1F600}b', 1],
      ['a\u{1F601}c', 2],
    ]);

    expect(instance.find('a\uD83D')).toEqual([]);
    expect(instance.find('a').sort()).toEqual([
      ['a\u{1F600}b', 1],
      ['a\u{1F601}c', 2],
    ]);
    expect(instance.get('a\u{1F601}c')).toBe(2);
    expect(instance.delete('a\u{1F600}b')).toBe(true);
    expect([...instance]).toEqual([['a\u{1F601}c', 2]]);
  });

  it('Find returns a result larger than the call stack limit', () => {
    const entries = Array.from(
      { length: 200_000 },
      (_, i): [string, number] => [`p${i}`, i]
    );

    expect(new TrieMapClass(entries).find('p')).toHaveLength(entries.length);
  });

  it('Clearing during iteration ends the loop', () => {
    const entries: [string, number][] = [
      ['a', 1],
      ['b', 2],
      ['c', 3],
    ];
    const forward = new TrieMapClass(entries);
    const seenForward: string[] = [];

    forward.forEach((_, word) => {
      seenForward.push(word);
      forward.clear();
    });

    const reverse = new TrieMapClass(entries);
    const seenReverse: string[] = [];

    for (const word of reverse.keys(true)) {
      seenReverse.push(word);
      reverse.clear();
    }

    expect(seenForward).toEqual(['a']);
    expect(seenReverse).toEqual(['c']);
    expect(forward.size).toBe(0);
    expect([...reverse]).toEqual([]);
  });

  it('Deleting the current word during iteration ends the loop', () => {
    const entries: [string, number][] = [
      ['a', 1],
      ['b', 2],
      ['c', 3],
    ];
    const forward = new TrieMapClass(entries);
    const seenForward: string[] = [];

    forward.forEach((_, word) => {
      seenForward.push(word);
      forward.delete(word);
    });

    const reverse = new TrieMapClass(entries);
    const seenReverse: string[] = [];

    for (const word of reverse.keys(true)) {
      seenReverse.push(word);
      reverse.delete(word);
    }

    expect(seenForward).toEqual(['a']);
    expect(seenReverse).toEqual(['c']);
    expect([...forward.keys()]).toEqual(['b', 'c']);
    expect([...reverse.keys()]).toEqual(['a', 'b']);
  });

  it('Adding during iteration extends a forward loop only', () => {
    const forward = new TrieMapClass([
      ['a', 1],
      ['b', 2],
    ]);
    const seenForward: string[] = [];

    forward.forEach((_, word) => {
      seenForward.push(word);

      if ('b' === word) {
        forward.set('c', 3);
      }
    });

    const reverse = new TrieMapClass([
      ['a', 1],
      ['b', 2],
    ]);
    const seenReverse: string[] = [];

    for (const word of reverse.keys(true)) {
      seenReverse.push(word);
      reverse.set('c', 3);
    }

    expect(seenForward).toEqual(['a', 'b', 'c']);
    expect(seenReverse).toEqual(['b', 'a']);
    expect([...forward.keys()]).toEqual(['a', 'b', 'c']);
    expect([...reverse.keys()]).toEqual(['a', 'b', 'c']);
  });
});
