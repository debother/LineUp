export type DedupeMode = 'none' | 'exact' | 'ignore-case';
export type OrderMode = 'original' | 'asc' | 'desc' | 'length-asc' | 'length-desc' | 'reverse';
export type DecorationMode = 'none' | 'number-dot' | 'number-paren' | 'number-hash' | 'bullet-dash' | 'bullet-dot';
export type DelimiterMode = 'newline' | 'comma' | 'semicolon' | 'custom';

export interface TransformOptions {
  removeEmptyLines: boolean;
  dedupeMode: DedupeMode;
  orderMode: OrderMode;
  decorationMode: DecorationMode;
  customPrefix?: string;
  customSuffix?: string;
  delimiter: DelimiterMode;
  customDelimiter?: string;
}

export interface TransformResult {
  output: string;
  inputCount: number;
  outputCount: number;
  emptyLinesRemoved: number;
  duplicatesRemoved: number;
  items: string[];
}

export const DEFAULT_OPTIONS: TransformOptions = {
  removeEmptyLines: true,
  dedupeMode: 'none',
  orderMode: 'original',
  decorationMode: 'none',
  customPrefix: '',
  customSuffix: '',
  delimiter: 'newline',
  customDelimiter: '',
};

/**
 * Normalizes mixed line endings (CRLF, CR, LF) and splits text into lines.
 */
export function splitLines(input: string): string[] {
  if (!input) {
    return [];
  }
  return input.replace(/\r\n|\r/g, '\n').split('\n');
}

/**
 * Trims leading and trailing whitespace from each line item.
 * Preserves internal whitespace, zero-width characters, and Unicode representation.
 */
export function trimItems(lines: string[]): string[] {
  return lines.map(line => line.trim());
}

/**
 * Removes empty lines if option is enabled.
 */
export function filterEmptyLines(
  items: string[],
  remove: boolean
): { items: string[]; emptyLinesRemoved: number } {
  if (!remove) {
    return { items: [...items], emptyLinesRemoved: 0 };
  }
  const filtered = items.filter(item => item.length > 0);
  return {
    items: filtered,
    emptyLinesRemoved: items.length - filtered.length,
  };
}

/**
 * Deduplicates items based on exact match or case-insensitive match.
 * Always preserves the first occurrence in its original post-trim form.
 */
export function deduplicateItems(
  items: string[],
  mode: DedupeMode
): { items: string[]; duplicatesRemoved: number } {
  if (mode === 'none') {
    return { items: [...items], duplicatesRemoved: 0 };
  }

  const seen = new Set<string>();
  const result: string[] = [];

  for (const item of items) {
    const key = mode === 'ignore-case' ? item.toLowerCase() : item;
    if (!seen.has(key)) {
      seen.add(key);
      result.push(item);
    }
  }

  return {
    items: result,
    duplicatesRemoved: items.length - result.length,
  };
}

/**
 * Sorts items according to the chosen order mode.
 * Uses natural, locale-aware sorting with Intl.Collator for A->Z and Z->A.
 */
export function sortItems(items: string[], mode: OrderMode): string[] {
  if (mode === 'original') {
    return [...items];
  }
  if (mode === 'reverse') {
    return [...items].reverse();
  }

  const collator = new Intl.Collator(undefined, { numeric: true });

  if (mode === 'asc') {
    return [...items].sort((a, b) => collator.compare(a, b));
  }
  if (mode === 'desc') {
    return [...items].sort((a, b) => collator.compare(b, a));
  }
  if (mode === 'length-asc') {
    return [...items].sort((a, b) => a.length - b.length);
  }
  if (mode === 'length-desc') {
    return [...items].sort((a, b) => b.length - a.length);
  }

  return [...items];
}

/**
 * Applies prefix/suffix decorations or numbering/bullet presets.
 */
export function decorateItems(
  items: string[],
  decorationMode: DecorationMode,
  customPrefix = '',
  customSuffix = ''
): string[] {
  return items.map((item, index) => {
    let presetPrefix = '';
    switch (decorationMode) {
      case 'number-dot':
        presetPrefix = `${index + 1}. `;
        break;
      case 'number-paren':
        presetPrefix = `${index + 1}) `;
        break;
      case 'number-hash':
        presetPrefix = `#${index + 1} `;
        break;
      case 'bullet-dash':
        presetPrefix = '- ';
        break;
      case 'bullet-dot':
        presetPrefix = '• ';
        break;
      case 'none':
      default:
        presetPrefix = '';
        break;
    }
    return `${presetPrefix}${customPrefix}${item}${customSuffix}`;
  });
}

/**
 * Joins items using the selected delimiter.
 */
export function joinItems(
  items: string[],
  delimiter: DelimiterMode,
  customDelimiter = ''
): string {
  let sep = '\n';
  switch (delimiter) {
    case 'comma':
      sep = ', ';
      break;
    case 'semicolon':
      sep = '; ';
      break;
    case 'custom':
      sep = customDelimiter;
      break;
    case 'newline':
    default:
      sep = '\n';
      break;
  }
  return items.join(sep);
}

/**
 * Full transformation pipeline.
 */
export function transformList(input: string, options: Partial<TransformOptions> = {}): TransformResult {
  const opts: TransformOptions = { ...DEFAULT_OPTIONS, ...options };

  // 1. Line Normalization & Splitting
  const rawLines = splitLines(input);
  const inputCount = rawLines.length;

  if (inputCount === 0) {
    return {
      output: '',
      inputCount: 0,
      outputCount: 0,
      emptyLinesRemoved: 0,
      duplicatesRemoved: 0,
      items: [],
    };
  }

  // 2. Whitespace Trimming
  const trimmed = trimItems(rawLines);

  // 3. Remove Empty Lines
  const { items: nonEmpty, emptyLinesRemoved } = filterEmptyLines(trimmed, opts.removeEmptyLines);

  // 4. Deduplication
  const { items: deduped, duplicatesRemoved } = deduplicateItems(nonEmpty, opts.dedupeMode);

  // 5. Ordering
  const sorted = sortItems(deduped, opts.orderMode);

  // 6. Decoration
  const decorated = decorateItems(
    sorted,
    opts.decorationMode,
    opts.customPrefix ?? '',
    opts.customSuffix ?? ''
  );

  // 7. Output Joining
  const output = joinItems(decorated, opts.delimiter, opts.customDelimiter ?? '');

  return {
    output,
    inputCount,
    outputCount: sorted.length,
    emptyLinesRemoved,
    duplicatesRemoved,
    items: decorated,
  };
}
