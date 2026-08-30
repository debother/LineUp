import { describe, it, expect } from 'vitest';
import { transformList } from './engine';

describe('LineUp Transformation Engine', () => {
  describe('A. Line Endings', () => {
    it('normalizes LF line endings', () => {
      const input = 'one\ntwo\nthree';
      const res = transformList(input);
      expect(res.items).toEqual(['one', 'two', 'three']);
      expect(res.inputCount).toBe(3);
      expect(res.outputCount).toBe(3);
    });

    it('normalizes CRLF line endings', () => {
      const input = 'one\r\ntwo\r\nthree';
      const res = transformList(input);
      expect(res.items).toEqual(['one', 'two', 'three']);
      expect(res.inputCount).toBe(3);
    });

    it('normalizes CR line endings', () => {
      const input = 'one\rtwo\rthree';
      const res = transformList(input);
      expect(res.items).toEqual(['one', 'two', 'three']);
      expect(res.inputCount).toBe(3);
    });

    it('normalizes mixed line endings in a single input', () => {
      const input = 'alpha\r\nbeta\rgamma\ndelta';
      const res = transformList(input);
      expect(res.items).toEqual(['alpha', 'beta', 'gamma', 'delta']);
      expect(res.inputCount).toBe(4);
    });
  });

  describe('B. Trimming', () => {
    it('trims leading and trailing spaces', () => {
      const input = '   Item 1   \n   Item 2';
      const res = transformList(input);
      expect(res.items).toEqual(['Item 1', 'Item 2']);
    });

    it('trims tabs at line boundaries', () => {
      const input = '\t\tHello World\t';
      const res = transformList(input);
      expect(res.items).toEqual(['Hello World']);
    });

    it('trims non-breaking spaces (NBSP) at boundaries', () => {
      const input = '\u00A0Padded text\u00A0';
      const res = transformList(input);
      expect(res.items).toEqual(['Padded text']);
    });

    it('preserves internal whitespace unchanged', () => {
      const input = '  New   York  \n  San     Francisco  ';
      const res = transformList(input);
      expect(res.items).toEqual(['New   York', 'San     Francisco']);
    });

    it('preserves zero-width characters inside strings without deletion', () => {
      const zeroWidth = 'Item\u200B1';
      const input = `  ${zeroWidth}  `;
      const res = transformList(input);
      expect(res.items).toEqual([zeroWidth]);
    });
  });

  describe('C. Empty Lines', () => {
    it('removes empty lines when removal is ON (default)', () => {
      const input = 'Line 1\n\n\nLine 2\n   \nLine 3';
      const res = transformList(input, { removeEmptyLines: true });
      expect(res.items).toEqual(['Line 1', 'Line 2', 'Line 3']);
      expect(res.inputCount).toBe(6);
      expect(res.outputCount).toBe(3);
      expect(res.emptyLinesRemoved).toBe(3);
    });

    it('preserves empty lines when removal is OFF', () => {
      const input = 'Line 1\n\nLine 2';
      const res = transformList(input, { removeEmptyLines: false });
      expect(res.items).toEqual(['Line 1', '', 'Line 2']);
      expect(res.inputCount).toBe(3);
      expect(res.outputCount).toBe(3);
      expect(res.emptyLinesRemoved).toBe(0);
    });

    it('handles whitespace-only input cleanly', () => {
      const input = '   \n  \t  \n  ';
      const res = transformList(input, { removeEmptyLines: true });
      expect(res.items).toEqual([]);
      expect(res.output).toBe('');
      expect(res.inputCount).toBe(3);
      expect(res.outputCount).toBe(0);
      expect(res.emptyLinesRemoved).toBe(3);
    });

    it('handles completely empty input', () => {
      const input = '';
      const res = transformList(input);
      expect(res.items).toEqual([]);
      expect(res.output).toBe('');
      expect(res.inputCount).toBe(0);
      expect(res.outputCount).toBe(0);
      expect(res.emptyLinesRemoved).toBe(0);
      expect(res.duplicatesRemoved).toBe(0);
    });
  });

  describe('D. Exact Deduplication', () => {
    it('removes identical duplicate strings', () => {
      const input = 'Apple\nBanana\nApple\nCherry\nBanana';
      const res = transformList(input, { dedupeMode: 'exact' });
      expect(res.items).toEqual(['Apple', 'Banana', 'Cherry']);
      expect(res.duplicatesRemoved).toBe(2);
    });

    it('preserves case differences in exact mode', () => {
      const input = 'Berlin\nberlin\nBERLIN';
      const res = transformList(input, { dedupeMode: 'exact' });
      expect(res.items).toEqual(['Berlin', 'berlin', 'BERLIN']);
      expect(res.duplicatesRemoved).toBe(0);
    });

    it('preserves the first occurrence exactly as written', () => {
      const input = 'First\nSecond\nFirst\nThird';
      const res = transformList(input, { dedupeMode: 'exact' });
      expect(res.items).toEqual(['First', 'Second', 'Third']);
    });
  });

  describe('E. Ignore-case Deduplication', () => {
    it('treats case differences as duplicates and preserves the first occurrence', () => {
      const input = 'Berlin\nfrankfurt\nFRANKFURT\nMunich';
      const res = transformList(input, { dedupeMode: 'ignore-case' });
      expect(res.items).toEqual(['Berlin', 'frankfurt', 'Munich']);
      expect(res.duplicatesRemoved).toBe(1);
    });

    it('handles multiple case variants across a list', () => {
      const input = 'NYC\nnyc\nNyc\nLA\nla\nChicago';
      const res = transformList(input, { dedupeMode: 'ignore-case' });
      expect(res.items).toEqual(['NYC', 'LA', 'Chicago']);
      expect(res.duplicatesRemoved).toBe(3);
    });

    it('keeps punctuation significant during case-insensitive comparison', () => {
      const input = 'Hello!\nhello\nHELLO!';
      const res = transformList(input, { dedupeMode: 'ignore-case' });
      expect(res.items).toEqual(['Hello!', 'hello']);
      expect(res.duplicatesRemoved).toBe(1);
    });
  });

  describe('F. Conservative Identity', () => {
    it('does not perform accent folding (München != Munchen)', () => {
      const input = 'München\nMunchen\nmünchen';
      const res = transformList(input, { dedupeMode: 'ignore-case' });
      expect(res.items).toEqual(['München', 'Munchen']);
      expect(res.duplicatesRemoved).toBe(1);
    });

    it('does not fold accented letters (é != e)', () => {
      const input = 'café\ncafe';
      const res = transformList(input, { dedupeMode: 'ignore-case' });
      expect(res.items).toEqual(['café', 'cafe']);
      expect(res.duplicatesRemoved).toBe(0);
    });

    it('does not alter decomposed vs composed Unicode strings silently', () => {
      const composed = 'é';
      const decomposed = 'e\u0301';
      const input = `${composed}\n${decomposed}`;
      const res = transformList(input, { dedupeMode: 'exact' });
      expect(res.items).toHaveLength(2);
    });
  });

  describe('G. Natural Sorting', () => {
    it('sorts Item 2 before Item 10 in ascending natural order', () => {
      const input = 'Item 10\nItem 2\nItem 1\nItem 20\nItem 3';
      const res = transformList(input, { orderMode: 'asc' });
      expect(res.items).toEqual(['Item 1', 'Item 2', 'Item 3', 'Item 10', 'Item 20']);
    });

    it('sorts naturally descending (Z -> A)', () => {
      const input = 'Item 1\nItem 10\nItem 2';
      const res = transformList(input, { orderMode: 'desc' });
      expect(res.items).toEqual(['Item 10', 'Item 2', 'Item 1']);
    });

    it('orders alphabetic text correctly with locale awareness', () => {
      const input = 'Banana\nApple\nCherry';
      const res = transformList(input, { orderMode: 'asc' });
      expect(res.items).toEqual(['Apple', 'Banana', 'Cherry']);
    });
  });

  describe('H. Length Sorting', () => {
    it('sorts Short -> Long with stable deterministic tie-breaking', () => {
      const input = 'Elephant\nCat\nDog\nButterfly\nAnt';
      const res = transformList(input, { orderMode: 'length-asc' });
      expect(res.items).toEqual(['Cat', 'Dog', 'Ant', 'Elephant', 'Butterfly']);
    });

    it('sorts Long -> Short with stable deterministic tie-breaking', () => {
      const input = 'Cat\nElephant\nButterfly\nDog';
      const res = transformList(input, { orderMode: 'length-desc' });
      expect(res.items).toEqual(['Butterfly', 'Elephant', 'Cat', 'Dog']);
    });
  });

  describe('I. Reverse Order', () => {
    it('reverses the exact processed list order', () => {
      const input = 'Alpha\nBeta\nGamma';
      const res = transformList(input, { orderMode: 'reverse' });
      expect(res.items).toEqual(['Gamma', 'Beta', 'Alpha']);
    });
  });

  describe('J. Decoration', () => {
    it('decorates with "1." numbering format', () => {
      const input = 'Berlin\nParis\nTokyo';
      const res = transformList(input, { decorationMode: 'number-dot' });
      expect(res.items).toEqual(['1. Berlin', '2. Paris', '3. Tokyo']);
    });

    it('decorates with "1)" format', () => {
      const input = 'Berlin\nParis';
      const res = transformList(input, { decorationMode: 'number-paren' });
      expect(res.items).toEqual(['1) Berlin', '2) Paris']);
    });

    it('decorates with "#1" format', () => {
      const input = 'Berlin\nParis';
      const res = transformList(input, { decorationMode: 'number-hash' });
      expect(res.items).toEqual(['#1 Berlin', '#2 Paris']);
    });

    it('decorates with bullet dash "- "', () => {
      const input = 'Berlin\nParis';
      const res = transformList(input, { decorationMode: 'bullet-dash' });
      expect(res.items).toEqual(['- Berlin', '- Paris']);
    });

    it('decorates with bullet dot "• "', () => {
      const input = 'Berlin\nParis';
      const res = transformList(input, { decorationMode: 'bullet-dot' });
      expect(res.items).toEqual(['• Berlin', '• Paris']);
    });

    it('decorates with custom prefix and suffix', () => {
      const input = 'Berlin\nParis';
      const res = transformList(input, {
        customPrefix: '[',
        customSuffix: ']',
      });
      expect(res.items).toEqual(['[Berlin]', '[Paris]']);
    });

    it('numbers correctly after empty line removal and deduplication', () => {
      const input = 'Apple\n\nBanana\nApple';
      const res = transformList(input, {
        removeEmptyLines: true,
        dedupeMode: 'exact',
        decorationMode: 'number-dot',
      });
      expect(res.items).toEqual(['1. Apple', '2. Banana']);
    });
  });

  describe('K. Joining and Delimiters', () => {
    it('joins with new line (default)', () => {
      const input = 'A\nB\nC';
      const res = transformList(input, { delimiter: 'newline' });
      expect(res.output).toBe('A\nB\nC');
    });

    it('joins with comma + space', () => {
      const input = 'A\nB\nC';
      const res = transformList(input, { delimiter: 'comma' });
      expect(res.output).toBe('A, B, C');
    });

    it('joins with semicolon + space', () => {
      const input = 'A\nB\nC';
      const res = transformList(input, { delimiter: 'semicolon' });
      expect(res.output).toBe('A; B; C');
    });

    it('joins with custom delimiter', () => {
      const input = 'A\nB\nC';
      const res = transformList(input, {
        delimiter: 'custom',
        customDelimiter: ' | ',
      });
      expect(res.output).toBe('A | B | C');
    });
  });

  describe('L. Unicode and Multi-Script', () => {
    it('preserves emojis and complex graphemes', () => {
      const input = '🚀 Launch\n🎉 Party\n👍 Like';
      const res = transformList(input, { orderMode: 'asc' });
      expect(res.items.length).toBe(3);
      expect(res.output).toContain('🚀 Launch');
    });

    it('handles Japanese, Arabic, and Cyrillic scripts without corruption', () => {
      const input = '東京\nمرحبا\nМосква';
      const res = transformList(input);
      expect(res.items).toEqual(['東京', 'مرحبا', 'Москва']);
    });
  });

  describe('M. Composition and Determinism', () => {
    it('composes trimming, empty removal, ignore-case dedupe, natural sort, decoration, and comma join', () => {
      const input = `
        Item 10
        item 2
        ITEM 10
        
        Item 1
        Item 2
      `;

      const res = transformList(input, {
        removeEmptyLines: true,
        dedupeMode: 'ignore-case',
        orderMode: 'asc',
        decorationMode: 'number-dot',
        delimiter: 'comma',
      });

      expect(res.inputCount).toBe(8);
      expect(res.emptyLinesRemoved).toBe(3);
      expect(res.duplicatesRemoved).toBe(2);
      expect(res.outputCount).toBe(3);
      expect(res.items).toEqual(['1. Item 1', '2. item 2', '3. Item 10']);
      expect(res.output).toBe('1. Item 1, 2. item 2, 3. Item 10');
    });
  });
});