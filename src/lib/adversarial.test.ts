import { describe, it, expect } from 'vitest';
import { transformList } from './engine';

describe('Adversarial Self-Tests & Edge Cases', () => {
  describe('Extreme Empty & Whitespace States', () => {
    it('handles only newlines with removeEmptyLines: true', () => {
      const input = '\n\r\n\r\n\n';
      const res = transformList(input, { removeEmptyLines: true });
      expect(res.inputCount).toBe(5);
      expect(res.outputCount).toBe(0);
      expect(res.emptyLinesRemoved).toBe(5);
      expect(res.output).toBe('');
    });

    it('handles only spaces and tabs across multiple lines', () => {
      const input = '   \t   \n  \t  \n\t\t\t';
      const res = transformList(input, { removeEmptyLines: true });
      expect(res.inputCount).toBe(3);
      expect(res.outputCount).toBe(0);
      expect(res.emptyLinesRemoved).toBe(3);
      expect(res.output).toBe('');
    });

    it('handles whitespace lines when removeEmptyLines is FALSE', () => {
      const input = '   \n   ';
      const res = transformList(input, { removeEmptyLines: false });
      expect(res.inputCount).toBe(2);
      expect(res.outputCount).toBe(2);
      expect(res.emptyLinesRemoved).toBe(0);
      expect(res.items).toEqual(['', '']);
    });
  });

  describe('Adversarial Deduplication & Counting', () => {
    it('accurately counts and preserves 100 identical lines down to 1', () => {
      const input = Array(100).fill('DuplicateItem').join('\n');
      const res = transformList(input, { dedupeMode: 'exact' });
      expect(res.inputCount).toBe(100);
      expect(res.outputCount).toBe(1);
      expect(res.duplicatesRemoved).toBe(99);
      expect(res.items).toEqual(['DuplicateItem']);
    });

    it('preserves first occurrence casing when alternating case 50 times', () => {
      const lines = ['Target', 'TARGET', 'target', 'TaRgEt', 'TARGET'];
      const res = transformList(lines.join('\n'), { dedupeMode: 'ignore-case' });
      expect(res.items).toEqual(['Target']);
      expect(res.duplicatesRemoved).toBe(4);
    });

    it('distinguishes similar looking strings with different punctuation/symbols', () => {
      const input = 'item-1\nitem_1\nitem.1\nitem 1';
      const res = transformList(input, { dedupeMode: 'ignore-case' });
      expect(res.items).toEqual(['item-1', 'item_1', 'item.1', 'item 1']);
      expect(res.duplicatesRemoved).toBe(0);
    });
  });

  describe('Adversarial Natural Sorting', () => {
    it('handles natural numeric sorting across complex strings', () => {
      const input = [
        'v1.10.2',
        'v1.2.0',
        'v1.1.9',
        'v1.20.0',
        'v1.2.1',
      ].join('\n');

      const res = transformList(input, { orderMode: 'asc' });
      expect(res.items).toEqual([
        'v1.1.9',
        'v1.2.0',
        'v1.2.1',
        'v1.10.2',
        'v1.20.0',
      ]);
    });

    it('sorts numbers with leading zeros correctly', () => {
      const input = 'file001.txt\nfile10.txt\nfile02.txt';
      const res = transformList(input, { orderMode: 'asc' });
      expect(res.items).toEqual(['file001.txt', 'file02.txt', 'file10.txt']);
    });
  });

  describe('Adversarial Unicode & Multi-Lingual Integrity', () => {
    it('preserves multi-byte Unicode emoji sequences and modifiers', () => {
      const family = '👨‍👩‍👧‍👦';
      const flag = '🇩🇪';
      const input = `${family}\n${flag}\n${family}`;
      const res = transformList(input, { dedupeMode: 'exact' });
      expect(res.items).toEqual([family, flag]);
      expect(res.duplicatesRemoved).toBe(1);
    });

    it('does not corrupt RTL Arabic / Hebrew text or mixed BiDi strings', () => {
      const arabic = 'مرحبا بالعالم';
      const hebrew = 'שלום עולם';
      const mixed = 'English and العربية mixed';
      const input = `${arabic}\n${hebrew}\n${mixed}`;
      const res = transformList(input, { orderMode: 'reverse' });
      expect(res.items).toEqual([mixed, hebrew, arabic]);
    });
  });

  describe('Performance with 10,000 Lines', () => {
    it('processes 10,000 items quickly in a few milliseconds', () => {
      const items: string[] = [];
      for (let i = 0; i < 10000; i++) {
        items.push(`Item ${i % 500}`);
      }
      const input = items.join('\n');

      const start = performance.now();
      const res = transformList(input, {
        removeEmptyLines: true,
        dedupeMode: 'ignore-case',
        orderMode: 'asc',
        decorationMode: 'number-dot',
        delimiter: 'newline',
      });
      const duration = performance.now() - start;

      expect(res.inputCount).toBe(10000);
      expect(res.outputCount).toBe(500);
      expect(res.duplicatesRemoved).toBe(9500);
      expect(res.items[0]).toBe('1. Item 0');
      expect(res.items[1]).toBe('2. Item 1');
      expect(duration).toBeLessThan(150); // fast linear processing under 150ms
    });
  });

  describe('Complex Delimiter and Affix Edge Cases', () => {
    it('handles special character delimiters and empty affix cleanly', () => {
      const input = 'alpha\nbeta';
      const res = transformList(input, {
        delimiter: 'custom',
        customDelimiter: ' <=> ',
        customPrefix: '{{',
        customSuffix: '}}',
      });
      expect(res.output).toBe('{{alpha}} <=> {{beta}}');
    });
  });
});