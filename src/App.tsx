import React, { useState, useMemo, useCallback, useEffect } from 'react';
import {
  transformList,
  TransformOptions,
  DEFAULT_OPTIONS,
  DedupeMode,
  OrderMode,
  DecorationMode,
  DelimiterMode,
} from './lib/engine';
import { ImprintPage, PrivacyPage, LicensePage } from './LegalPages';

const SAMPLE_TEXT = `Berlin
  München  
berlin
Hamburg
Frankfurt
  
HAMBURG
Stuttgart
Köln`;

type ViewMode = 'app' | 'imprint' | 'privacy' | 'license';

function getInitialView(): ViewMode {
  if (typeof window === 'undefined') return 'app';
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();

  if (path.includes('/imprint') || hash.includes('imprint')) return 'imprint';
  if (path.includes('/privacy') || hash.includes('privacy')) return 'privacy';
  if (path.includes('/license') || hash.includes('license')) return 'license';
  return 'app';
}

export const App: React.FC = () => {
  const [view, setView] = useState<ViewMode>(getInitialView);
  const [input, setInput] = useState<string>('');
  const [options, setOptions] = useState<TransformOptions>(DEFAULT_OPTIONS);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');

  useEffect(() => {
    const handleLocationChange = () => {
      setView(getInitialView());
    };
    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  const navigateTo = useCallback((targetPath: string) => {
    window.history.pushState(null, '', targetPath);
    setView(getInitialView());
    window.scrollTo(0, 0);
  }, []);

  const result = useMemo(() => {
    return transformList(input, options);
  }, [input, options]);

  const handleCopy = useCallback(async () => {
    if (!result.output || result.outputCount === 0) return;

    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(result.output);
        setCopyStatus('copied');
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = result.output;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        const success = document.execCommand('copy');
        document.body.removeChild(textarea);
        if (success) {
          setCopyStatus('copied');
        } else {
          setCopyStatus('failed');
        }
      }
    } catch {
      setCopyStatus('failed');
    }

    setTimeout(() => {
      setCopyStatus('idle');
    }, 2000);
  }, [result.output, result.outputCount]);

  const handleClear = useCallback(() => {
    setInput('');
  }, []);

  const handleLoadSample = useCallback(() => {
    setInput(SAMPLE_TEXT);
  }, []);

  if (view === 'imprint') {
    return <ImprintPage onNavigateHome={() => navigateTo('/')} />;
  }
  if (view === 'privacy') {
    return <PrivacyPage onNavigateHome={() => navigateTo('/')} />;
  }
  if (view === 'license') {
    return <LicensePage onNavigateHome={() => navigateTo('/')} />;
  }

  // Transformation details for factual summary
  const details: string[] = [];
  if (options.removeEmptyLines && result.emptyLinesRemoved > 0) {
    details.push(
      result.emptyLinesRemoved === 1
        ? '1 empty line removed'
        : `${result.emptyLinesRemoved} empty lines removed`
    );
  }
  if (options.dedupeMode !== 'none' && result.duplicatesRemoved > 0) {
    details.push(
      result.duplicatesRemoved === 1
        ? '1 duplicate removed'
        : `${result.duplicatesRemoved} duplicates removed`
    );
  }

  return (
    <div className="shell">
      {/* Header */}
      <header className="masthead">
        <div className="brand-group">
          <h1 className="wordmark">
            Line<span>Up</span>
          </h1>
          <p className="tagline">Put your list in order.</p>
          <p className="thesis">Paste a messy list. Clean it up. Copy it back.</p>
        </div>
        <div className="trust-badge" title="No telemetry, no remote storage, 100% in-browser processing">
          <span className="trust-dot" aria-hidden="true" />
          <span>Your list stays in your browser.</span>
        </div>
      </header>

      {/* Controls */}
      <section className="controls-card" aria-label="Transformation controls">
        <div className="controls-row">
          {/* Empty lines toggle */}
          <div className="control-group">
            <button
              type="button"
              className={`btn-toggle ${options.removeEmptyLines ? 'active' : ''}`}
              aria-pressed={options.removeEmptyLines}
              onClick={() =>
                setOptions(prev => ({
                  ...prev,
                  removeEmptyLines: !prev.removeEmptyLines,
                }))
              }
            >
              {options.removeEmptyLines ? '✓' : '×'} Remove empty lines
            </button>
          </div>

          {/* Deduplication */}
          <div className="control-group">
            <span className="control-label" id="dedupe-label">
              Duplicates
            </span>
            <div className="segmented" role="group" aria-labelledby="dedupe-label">
              {(
                [
                  { id: 'none', label: 'Off' },
                  { id: 'exact', label: 'Exact' },
                  { id: 'ignore-case', label: 'Ignore case' },
                ] as const
              ).map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  className={`segmented-item ${options.dedupeMode === id ? 'active' : ''}`}
                  aria-pressed={options.dedupeMode === id}
                  onClick={() =>
                    setOptions(prev => ({ ...prev, dedupeMode: id as DedupeMode }))
                  }
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Order */}
          <div className="control-group">
            <span className="control-label" id="order-label">
              Order
            </span>
            <div className="segmented" role="group" aria-labelledby="order-label">
              {(
                [
                  { id: 'original', label: 'Original' },
                  { id: 'asc', label: 'A → Z' },
                  { id: 'desc', label: 'Z → A' },
                  { id: 'length-asc', label: 'Short → Long' },
                  { id: 'length-desc', label: 'Long → Short' },
                  { id: 'reverse', label: 'Reverse' },
                ] as const
              ).map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  className={`segmented-item ${options.orderMode === id ? 'active' : ''}`}
                  aria-pressed={options.orderMode === id}
                  onClick={() =>
                    setOptions(prev => ({ ...prev, orderMode: id as OrderMode }))
                  }
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="controls-row">
          {/* Decoration */}
          <div className="control-group">
            <span className="control-label" id="decor-label">
              Decoration
            </span>
            <div className="segmented" role="group" aria-labelledby="decor-label">
              {(
                [
                  { id: 'none', label: 'None' },
                  { id: 'number-dot', label: '1.' },
                  { id: 'number-paren', label: '1)' },
                  { id: 'number-hash', label: '#1' },
                  { id: 'bullet-dash', label: '-' },
                  { id: 'bullet-dot', label: '•' },
                ] as const
              ).map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  className={`segmented-item ${options.decorationMode === id ? 'active' : ''}`}
                  aria-pressed={options.decorationMode === id}
                  onClick={() =>
                    setOptions(prev => ({
                      ...prev,
                      decorationMode: id as DecorationMode,
                    }))
                  }
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="custom-affix-inputs" aria-label="Custom prefix and suffix">
              <input
                type="text"
                className="affix-input"
                placeholder="Prefix"
                aria-label="Custom item prefix"
                value={options.customPrefix ?? ''}
                onChange={e =>
                  setOptions(prev => ({ ...prev, customPrefix: e.target.value }))
                }
              />
              <input
                type="text"
                className="affix-input"
                placeholder="Suffix"
                aria-label="Custom item suffix"
                value={options.customSuffix ?? ''}
                onChange={e =>
                  setOptions(prev => ({ ...prev, customSuffix: e.target.value }))
                }
              />
            </div>
          </div>

          {/* Delimiter */}
          <div className="control-group">
            <span className="control-label" id="delim-label">
              Output
            </span>
            <div className="segmented" role="group" aria-labelledby="delim-label">
              {(
                [
                  { id: 'newline', label: 'New line' },
                  { id: 'comma', label: 'Comma' },
                  { id: 'semicolon', label: 'Semicolon' },
                  { id: 'custom', label: 'Custom' },
                ] as const
              ).map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  className={`segmented-item ${options.delimiter === id ? 'active' : ''}`}
                  aria-pressed={options.delimiter === id}
                  onClick={() =>
                    setOptions(prev => ({ ...prev, delimiter: id as DelimiterMode }))
                  }
                >
                  {label}
                </button>
              ))}
            </div>

            {options.delimiter === 'custom' && (
              <input
                type="text"
                className="custom-delimiter-input"
                placeholder="Delimiter"
                aria-label="Custom delimiter"
                value={options.customDelimiter ?? ''}
                onChange={e =>
                  setOptions(prev => ({ ...prev, customDelimiter: e.target.value }))
                }
              />
            )}
          </div>
        </div>
      </section>

      {/* Workbench (Two-Pane) */}
      <main className="workbench">
        {/* Input Pane */}
        <section className="pane" aria-label="Input pane">
          <header className="pane-header">
            <div className="pane-title-group">
              <h2 className="pane-title">Your list</h2>
            </div>
            <div className="pane-actions">
              <button
                type="button"
                className="btn-small"
                onClick={handleLoadSample}
                title="Load sample messy list"
              >
                Sample
              </button>
              <button
                type="button"
                className="btn-small"
                onClick={handleClear}
                disabled={!input}
                title="Clear input"
              >
                Clear
              </button>
            </div>
          </header>
          <div className="pane-body">
            <textarea
              className="editor-textarea"
              placeholder="Paste messy list here (one item per line)..."
              aria-label="Your list input"
              value={input}
              onChange={e => setInput(e.target.value)}
              autoFocus
              spellCheck={false}
            />
          </div>
          <footer className="pane-footer">
            <div className="factual-summary">
              <span className="summary-primary">{result.inputCount} input</span>
            </div>
          </footer>
        </section>

        {/* Output Pane */}
        <section className="pane" aria-label="Output pane">
          <header className="pane-header">
            <div className="pane-title-group">
              <h2 className="pane-title">Clean list</h2>
            </div>
          </header>
          <div className="pane-body">
            <textarea
              className="editor-textarea"
              readOnly
              aria-label="Clean list output"
              value={result.output}
              placeholder="Clean list will appear here..."
              spellCheck={false}
            />
          </div>
          <footer className="pane-footer">
            <div className="factual-summary" aria-live="polite">
              <span className="summary-primary">
                {result.inputCount} input · {result.outputCount} output
              </span>
              {details.map((detail, idx) => (
                <span key={idx} className="summary-detail">
                  {detail}
                </span>
              ))}
            </div>

            <button
              type="button"
              className={`btn-copy ${copyStatus === 'copied' ? 'copied' : ''}`}
              onClick={handleCopy}
              disabled={result.outputCount === 0}
              aria-live="polite"
            >
              {copyStatus === 'copied'
                ? 'Copied.'
                : copyStatus === 'failed'
                ? 'Copy failed'
                : 'Copy result'}
            </button>
          </footer>
        </section>
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <div className="footer-left">
          <span>Debother</span>
          <span>·</span>
          <span>LineUp v0.1</span>
        </div>
        <nav className="footer-nav" aria-label="Footer legal links">
          <a
            href="/imprint/"
            onClick={e => {
              e.preventDefault();
              navigateTo('/imprint/');
            }}
          >
            Imprint
          </a>
          <span aria-hidden="true">·</span>
          <a
            href="/privacy/"
            onClick={e => {
              e.preventDefault();
              navigateTo('/privacy/');
            }}
          >
            Privacy
          </a>
          <span aria-hidden="true">·</span>
          <a
            href="/license/"
            onClick={e => {
              e.preventDefault();
              navigateTo('/license/');
            }}
          >
            License
          </a>
        </nav>
      </footer>
    </div>
  );
};