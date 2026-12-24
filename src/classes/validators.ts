const MAX_SHOWN_LENGTH = 200;

function show(value: any) {
  let text: string;

  try {
    text = String(value);
  } catch {
    // `String` throws for some values, such as `Object.create(null)` or an array
    // that holds a symbol. This gives their type instead, as in `[object Array]`.
    text = Object.prototype.toString.call(value);
  }

  if (text.length <= MAX_SHOWN_LENGTH) {
    return text;
  }

  // A high surrogate at the end is half of a character that the cut has split.
  return `${text.slice(0, MAX_SHOWN_LENGTH).replace(/[\uD800-\uDBFF]$/, '')}…`;
}

export function validateArray(value: any, name: string) {
  if (!Array.isArray(value)) {
    throw new TypeError(
      `The "${name}" value must be an array. Current value: "${show(value)}".`
    );
  }
}

export function validatePair(value: any, name: string) {
  if (!Array.isArray(value) || 2 !== value.length) {
    throw new TypeError(
      `The "${name}" value must be a [word, value] pair. Current value: "${show(value)}".`
    );
  }
}

export function validateBoolean(value: any, name: string) {
  if ('boolean' !== typeof value) {
    throw new TypeError(
      `The "${name}" value must be a boolean. Current value: "${show(value)}".`
    );
  }
}

export function validateFunction(value: any, name: string) {
  if ('function' !== typeof value) {
    throw new TypeError(
      `The "${name}" value must be a function. Current value: "${show(value)}".`
    );
  }
}

export function validateNonEmptyString(value: any, name: string) {
  if ('string' !== typeof value) {
    throw new TypeError(
      `The "${name}" value must be a string. Current value: "${show(value)}".`
    );
  }

  if (0 === value.length) {
    throw new TypeError(`The "${name}" value must not be empty.`);
  }
}
