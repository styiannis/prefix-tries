# FAQ

Behaviour that surprises readers of the API, every error the library throws,
and the questions the package shape raises.

**Last verified:** 2026-10-19 · v1.3.0

## Behaviour

### `has()` returns `false` for a string I can see in the trie

`has` asks whether an exact word was stored, not whether a path exists in the
tree. Storing `'cart'` creates a path through `c`, `a` and `r`, but only
`cart` is marked as a word:

```typescript
import { Trie } from 'prefix-tries';

const trie = new Trie(['cart']);

console.log(trie.has('cart')); // true
console.log(trie.has('car')); // false
console.log(trie.find('car')); // [ 'cart' ]
console.log(trie.find('car').length > 0); // true
```

To ask whether anything starts with a string, test the length of what `find`
returns. The same rule governs `delete` on every class, and `get` on the map
classes: a string that was never stored is not a word, whatever it is the
start of.

### `find()` returns results in an order I did not expect

The order follows the shape of the tree at the moment of the call. It is not
insertion order and not alphabetical, and it differs between the standard and
compressed classes. In a compressed trie it can also change for the words
already stored, when an insertion splits a node or a deletion merges two:

```typescript
import { CompressedTrie, Trie } from 'prefix-tries';

const words = ['car', 'cart', 'cat', 'dog'];

console.log(new Trie(words).find('c')); // [ 'car', 'cat', 'cart' ]
console.log(new CompressedTrie(words).find('c')); // [ 'car', 'cart', 'cat' ]

const split = new CompressedTrie(['pabc', 'px']);
console.log(split.find('p')); // [ 'pabc', 'px' ]

split.add('pab');
console.log(split.find('p')); // [ 'px', 'pab', 'pabc' ]

const trie = new CompressedTrie(['romane', 'romanus', 'romulus']);
console.log(trie.find('rom')); // [ 'romane', 'romanus', 'romulus' ]

trie.delete('romanus');
console.log(trie.find('rom')); // [ 'romulus', 'romane' ]
console.log(trie.find('rom').sort()); // [ 'romane', 'romulus' ]
```

Sort the result when the order matters. Iteration, unlike `find`, is ordered
and stable.

### What order does iteration use?

Insertion order, and it survives every mutation. Each instance keeps a list of
its words beside the tree, and iteration walks the list. Adding a word that is
already stored does not move it, and neither does setting a new value for an
existing key. A word that is deleted and added again goes to the end:

```typescript
import { Trie, TrieMap } from 'prefix-tries';

const trie = new Trie(['b', 'a']);
trie.add('b');
console.log([...trie]); // [ 'b', 'a' ]

const map = new TrieMap([
  ['b', 1],
  ['a', 2],
]);
map.set('b', 3);
console.log([...map]); // [ [ 'b', 3 ], [ 'a', 2 ] ]

trie.delete('b');
trie.add('b');
console.log([...trie]); // [ 'a', 'b' ]
```

Pass `true` to iterate in reverse: `[Symbol.iterator](true)`, `entries(true)`,
`keys(true)` or `values(true)`.

### Does `find()` include the prefix itself?

Yes, when the prefix is a stored word. `find` returns stored words, so a
prefix that was never added is not in the result even though the search
succeeds:

```typescript
import { Trie } from 'prefix-tries';

const trie = new Trie(['car', 'cart']);

console.log(trie.find('car')); // [ 'car', 'cart' ]
console.log(trie.find('ca')); // [ 'car', 'cart' ]
```

### Can I delete words while iterating?

Not the word the iteration is on. To advance, the iterator reads the next link
of the current word's list node, and `delete` clears that link, so the loop
ends at the word you deleted:

```typescript
import { Trie } from 'prefix-tries';

const trie = new Trie(['w', 'x', 'y', 'z']);

const seen: string[] = [];
for (const word of trie) {
  seen.push(word);
  if (word === 'x') {
    trie.delete(word);
  }
}

console.log(seen); // [ 'w', 'x' ]
console.log(trie.size, [...trie]); // 3 [ 'w', 'y', 'z' ]
```

The trie itself is correct afterwards. Only the loop ended early. The same
holds for `forEach`, `entries`, `keys` and `values`, and for reverse
iteration, which reads the previous link instead. `clear()` clears the links
of every word, so calling it inside the loop also ends the loop after the
current word.

Deleting any other word is safe: the list is relinked around it, and the
iterator follows the new links. To delete the current word, iterate over a
snapshot, `for (const word of [...trie])`.

Adding words is safe too. A forward loop also visits the words added while it
runs, as a `Map` does, so a loop that adds a new word at every step never ends.
A reverse loop does not visit them. To visit only the words present at the
start, iterate over a snapshot here as well.

### Can I store non-ASCII text?

Yes, and every word comes back exactly as it went in, from both families.
Both treat a character outside the Basic Multilingual Plane, such as an emoji,
as one character, although JavaScript stores it as two UTF-16 code units. A
search string that ends between those two units matches nothing:

```typescript
import { CompressedTrie, Trie } from 'prefix-tries';

console.log(new Trie(['καλημέρα', 'καλησπέρα']).find('καλη'));
// [ 'καλημέρα', 'καλησπέρα' ]

const words = ['a\u{1F600}b', 'a\u{1F601}c']; // 'a😀b' and 'a😁c'

for (const trie of [new Trie(words), new CompressedTrie(words)]) {
  console.log(trie.find('a\u{1F600}'), trie.find('a\uD83D'));
}
// [ 'a😀b' ] []
// [ 'a😀b' ] []
```

A string like `'a\uD83D'` is what `slice` and `substring` produce when they
cut through an emoji, since both count code units. To cut a prefix by
character, spread the string first:

```typescript
import { Trie } from 'prefix-tries';

const typed = 'a\u{1F600}b';
const trie = new Trie([typed]);

console.log(trie.find(typed.slice(0, 2))); // []
console.log(trie.find([...typed].slice(0, 2).join(''))); // [ 'a😀b' ]
```

Nothing is normalized either. An accented letter such as `é` can be written as
one code point or as a letter followed by a combining accent. The two look the
same and are stored as two different words, and a search string in one form
does not match words stored in the other. When the input can mix the two,
normalize every word and every search string the same way, with
`normalize()`:

```typescript
import { Trie } from 'prefix-tries';

const words = ['caf\u00E9', 'cafe\u0301']; // 'café' twice: é, then e and an accent

const trie = new Trie(words);
console.log(trie.size); // 2

const normalized = new Trie(words.map((word) => word.normalize()));
console.log(normalized.size, normalized.has('cafe\u0301'.normalize())); // 1 true
console.log(normalized.has('cafe\u0301')); // false
```

### `get()` returned `undefined` for a key I set

The value you set was `undefined`. `get` returns the stored value for a key and
`undefined` for a string that is not a key, so the two read the same. `has`
tells them apart:

```typescript
import { TrieMap } from 'prefix-tries';

const flags = new TrieMap<string | undefined>([
  ['beta', 'on'],
  ['legacy', undefined],
]);

console.log(flags.get('legacy'), flags.get('missing')); // undefined undefined
console.log(flags.has('legacy'), flags.has('missing')); // true false
```

### My loop threw and some words were still stored

Each call to `add` or `set` is complete on its own, and nothing undoes the
calls before a failed one. Words added before an invalid one stay:

```typescript
import { Trie } from 'prefix-tries';

const trie = new Trie();

try {
  for (const word of ['ok', '', 'later']) {
    trie.add(word);
  }
} catch (error) {
  console.log((error as Error).message); // The "word" value must not be empty.
}

console.log([...trie]); // [ 'ok' ]
```

The constructor behaves the same way, except that when it throws, the
partly filled instance is never returned. Validate the input before
constructing, or add in a loop that handles each failure.

### Why is `Trie.find()` on one letter slower than filtering an array?

Because `find` visits every node below the prefix, and one letter leaves
thousands of nodes below it. The standard trie builds a string at each of those
nodes, not only at the ones that end a word, whereas a filter reads strings that
already exist. On a 63,875-word English corpus, `find('a')` on a `Trie` takes
longer than `filter` with `startsWith` over the same words. Three letters in, on
`car` and `pre`, it is 3.8 to 16.1 times faster, and a longer prefix only
shrinks the subtree it walks. A `CompressedTrie` walks about half as many nodes,
and stayed ahead of the filter on every prefix measured.
[The comparison of the two structures](standard-vs-compressed.md#prefix-search)
has the measurements. A trie is an index for selective prefixes.

### Is the memory cost significant?

Yes, and it is the main reason not to use this structure. The same 63,875
words take 40.4 MB as a `Trie` and 25.5 MB as a `CompressedTrie`, against
1.3 MB for a `Set` holding references to strings that already exist.
[The comparison of the two structures](standard-vs-compressed.md#memory) says
how each figure was taken.

### Is `has()` faster than `Set.has()`?

No. A `Set` hashes the whole string once, and a string that has been hashed
before keeps its hash. A standard trie looks up one character at a time, one
`Map.get` each, and a compressed trie scans the children of every node on the
path. Over the same 63,875 words, `Trie.has` measured 7.3 to 7.6 times slower
than `Set.has`, and `CompressedTrie.has` 17.3 to 18.0 times, when passed the
same string objects that were stored. With the words read again from their file
before each round, outside the timing, the gap was 2.4 to 2.9 times and 6.3 to
7.4 times. If exact membership is all you need, use a `Set`.

## Errors

Every public method validates its arguments before touching the structure, so
a rejected call leaves the instance unchanged. Every rejection is a `TypeError`:

| Message                                                                 | Thrown by                                                                                     | Fix                                    |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | -------------------------------------- |
| `The "word" value must be a string. Current value: "<v>".`              | `add`, `set`, `get`, `has`, `delete` given a non-string, and the constructors, for an element | Convert to a string first              |
| `The "word" value must not be empty.`                                   | the same calls given `''`                                                                     | The empty string cannot be stored      |
| `The "prefix" value must be a string. Current value: "<v>".`            | `find` given a non-string                                                                     | Convert to a string first              |
| `The "prefix" value must not be empty.`                                 | `find('')`                                                                                    | Iterate the instance to get every word |
| `The "reversed" value must be a boolean. Current value: "<v>".`         | `entries`, `keys`, `values` or the iterator, given a non-boolean                              | Pass `true`, `false` or nothing        |
| `The "callback" value must be a function. Current value: "<v>".`        | `forEach` given a non-function                                                                | Pass a function                        |
| `The "initialWords" value must be an array. Current value: "<v>".`      | the `Trie` and `CompressedTrie` constructors given a non-array, such as a `Set`               | Spread it: `new Trie([...words])`      |
| `The "initialWordValues" value must be an array. Current value: "<v>".` | the map constructors given a non-array, such as a `Map`                                       | Spread it: `new TrieMap([...map])`     |
| `The "entry" value must be a [word, value] pair. Current value: "<v>".` | the map constructors given an entry that is not a two-element array                           | Pass `[word, value]` pairs             |

```typescript
import { Trie, TrieMap } from 'prefix-tries';

const trie = new Trie();
const map = new TrieMap<number>();

const calls: Array<() => unknown> = [
  () => trie.add(7 as unknown as string),
  () => map.set('', 1),
  () => trie.find(''),
  () => trie.entries(1 as unknown as boolean),
  () => trie.forEach('log' as unknown as () => void),
  () => new Trie(new Set(['a']) as unknown as string[]),
];

for (const call of calls) {
  try {
    call();
  } catch (error) {
    console.log(`${(error as Error).name}: ${(error as Error).message}`);
  }
}
// TypeError: The "word" value must be a string. Current value: "7".
// TypeError: The "word" value must not be empty.
// TypeError: The "prefix" value must not be empty.
// TypeError: The "reversed" value must be a boolean. Current value: "1".
// TypeError: The "callback" value must be a function. Current value: "log".
// TypeError: The "initialWords" value must be an array. Current value: "[object Set]".
```

The `reversed` check runs when the iterator is requested, not when it is first
advanced, so it throws on the call itself.

An `undefined` element in the array given to a constructor throws like any other
invalid element, but an empty slot, as in `['a', , 'b']`, is skipped.

## Environment and integration

### Does it work in the browser?

Yes. The library references no platform API — no `process`, no `document`, no
`Buffer`, no timers — so there is nothing to polyfill in browsers, workers or
edge runtimes. The ES build imports modules of `abstract-linked-lists` by their
package paths, so a page needs a bundler, or an import map that covers those
modules too.

### ESM or CommonJS?

Both. `import` resolves to `dist/es/index.mjs` and `require` to
`dist/cjs/index.cjs`, each with its own declarations —
`dist/@types/es/index.d.mts` and `dist/@types/cjs/index.d.cts` — emitted from
the same source by the same build. The module system is carried by the file
extension rather than inferred from a `type` field, so Node reads each build
as what it is and neither path prints a warning.

### Can I import the internal functions directly?

No. The package declares the one export path `"."`, and nothing below it can
be reached:

```
require('prefix-tries/core/trie');
// ERR_PACKAGE_PATH_NOT_EXPORTED
```

The four classes and the two abstract classes are the whole public surface,
and an instance keeps its tree in a private class field.
[The architecture write-up](architecture-and-api.md#the-public-surface)
explains why.

### Will unused classes be dropped from my bundle?

The package declares `"sideEffects": false` and ships an ES build that keeps
every class in a module of its own, so a bundler that performs tree-shaking
removes what you do not import. Importing `Trie` alone does not pull in the
compressed classes.

### What does it depend on at runtime?

One package,
[abstract-linked-lists](https://www.npmjs.com/package/abstract-linked-lists),
which supplies the doubly linked list that keeps the insertion order. It has
no runtime dependencies of its own.

### What are the version requirements?

Node 18.12 or later and npm 8 or later, as `engines` in `package.json`
declares. The published code targets ES2022.
