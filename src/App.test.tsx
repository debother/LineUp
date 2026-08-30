import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { App } from './App';

describe('LineUp App UI', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.history.pushState(null, '', '/');
  });

  it('renders masthead, trust statement, and empty workbench initially', () => {
    render(<App />);

    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading.textContent).toContain('LineUp');
    expect(screen.getByText('Put your list in order.')).toBeInTheDocument();
    expect(screen.getByText('Paste a messy list. Clean it up. Copy it back.')).toBeInTheDocument();
    expect(screen.getAllByText('Your list stays in your browser.').length).toBeGreaterThanOrEqual(1);

    const inputArea = screen.getByLabelText('Your list input') as HTMLTextAreaElement;
    const outputArea = screen.getByLabelText('Clean list output') as HTMLTextAreaElement;

    expect(inputArea.value).toBe('');
    expect(outputArea.value).toBe('');

    const copyBtn = screen.getByRole('button', { name: /Copy result/i });
    expect(copyBtn).toBeDisabled();
  });

  it('renders quiet legal navigation in footer', () => {
    render(<App />);

    expect(screen.getByRole('link', { name: 'Legal' })).toBeInTheDocument();
  });

  it('navigates to consolidated Legal page and back', () => {
    render(<App />);

    // Click Legal
    const legalLink = screen.getByRole('link', { name: 'Legal' });
    fireEvent.click(legalLink);

    expect(screen.getByRole('heading', { level: 1, name: 'Legal Information' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Imprint' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Privacy' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'License' })).toBeInTheDocument();

    // Imprint content
    expect(screen.getAllByText(/Florian Hoffarth/i).length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText(/Ringstr\. 48/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/64807 Dieburg/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('botherme@debother.com').length).toBeGreaterThanOrEqual(1);

    // Privacy content
    expect(screen.getByText(/Your list stays in your browser\./i)).toBeInTheDocument();
    expect(screen.getByText(/No accounts/i)).toBeInTheDocument();

    // License content
    expect(screen.getByText(/Copyright \(c\) 2026 Florian Hoffarth/i)).toBeInTheDocument();

    // Click Back to LineUp
    const backLink = screen.getByRole('link', { name: /Back to LineUp/i });
    fireEvent.click(backLink);
    expect(screen.getByLabelText('Your list input')).toBeInTheDocument();
  });

  it('populates and processes sample list when clicking Sample button', () => {
    render(<App />);

    const sampleBtn = screen.getByRole('button', { name: /Sample/i });
    fireEvent.click(sampleBtn);

    const inputArea = screen.getByLabelText('Your list input') as HTMLTextAreaElement;
    const outputArea = screen.getByLabelText('Clean list output') as HTMLTextAreaElement;

    expect(inputArea.value).toContain('Berlin');
    expect(outputArea.value).toContain('Berlin');
    expect(outputArea.value).toContain('München');

    expect(screen.getByText(/input ·/i)).toBeInTheDocument();
  });

  it('cleans messy input with empty lines and duplicates', async () => {
    render(<App />);

    const inputArea = screen.getByLabelText('Your list input');
    fireEvent.change(inputArea, {
      target: {
        value: 'Berlin\n  \nberlin\n\nMunich',
      },
    });

    const outputArea = screen.getByLabelText('Clean list output') as HTMLTextAreaElement;

    expect(outputArea.value).toBe('Berlin\nberlin\nMunich');
    expect(screen.getByText('2 empty lines removed')).toBeInTheDocument();

    const ignoreCaseBtn = screen.getByRole('button', { name: 'Ignore case' });
    fireEvent.click(ignoreCaseBtn);

    expect(outputArea.value).toBe('Berlin\nMunich');
    expect(screen.getByText('1 duplicate removed')).toBeInTheDocument();
  });

  it('sorts alphabetically and naturally when selecting A → Z', () => {
    render(<App />);

    const inputArea = screen.getByLabelText('Your list input');
    fireEvent.change(inputArea, {
      target: {
        value: 'Item 10\nItem 2\nItem 1',
      },
    });

    const sortAscBtn = screen.getByRole('button', { name: 'A → Z' });
    fireEvent.click(sortAscBtn);

    const outputArea = screen.getByLabelText('Clean list output') as HTMLTextAreaElement;
    expect(outputArea.value).toBe('Item 1\nItem 2\nItem 10');
  });

  it('decorates output with numbering and custom affixes', () => {
    render(<App />);

    const inputArea = screen.getByLabelText('Your list input');
    fireEvent.change(inputArea, {
      target: {
        value: 'First\nSecond',
      },
    });

    const numBtn = screen.getByRole('button', { name: '1.' });
    fireEvent.click(numBtn);

    const outputArea = screen.getByLabelText('Clean list output') as HTMLTextAreaElement;
    expect(outputArea.value).toBe('1. First\n2. Second');

    const prefixInput = screen.getByLabelText('Custom item prefix');
    const suffixInput = screen.getByLabelText('Custom item suffix');

    fireEvent.change(prefixInput, { target: { value: '[' } });
    fireEvent.change(suffixInput, { target: { value: ']' } });

    expect(outputArea.value).toBe('1. [First]\n2. [Second]');
  });

  it('formats output with comma or custom delimiter', () => {
    render(<App />);

    const inputArea = screen.getByLabelText('Your list input');
    fireEvent.change(inputArea, {
      target: {
        value: 'Apple\nBanana\nCherry',
      },
    });

    const commaBtn = screen.getByRole('button', { name: 'Comma' });
    fireEvent.click(commaBtn);

    const outputArea = screen.getByLabelText('Clean list output') as HTMLTextAreaElement;
    expect(outputArea.value).toBe('Apple, Banana, Cherry');

    const customDelimBtn = screen.getByRole('button', { name: 'Custom' });
    fireEvent.click(customDelimBtn);

    const customDelimInput = screen.getByLabelText('Custom delimiter');
    fireEvent.change(customDelimInput, { target: { value: ' | ' } });

    expect(outputArea.value).toBe('Apple | Banana | Cherry');
  });

  it('copies result to clipboard and shows temporary "Copied." message', async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: writeTextMock,
      },
      writable: true,
      configurable: true,
    });

    render(<App />);

    const inputArea = screen.getByLabelText('Your list input');
    fireEvent.change(inputArea, { target: { value: 'Hello\nWorld' } });

    const copyBtn = screen.getByRole('button', { name: /Copy result/i });
    expect(copyBtn).not.toBeDisabled();

    fireEvent.click(copyBtn);

    await waitFor(() => {
      expect(writeTextMock).toHaveBeenCalledWith('Hello\nWorld');
      expect(screen.getByText('Copied.')).toBeInTheDocument();
    });
  });

  it('clears input when clicking Clear', () => {
    render(<App />);

    const inputArea = screen.getByLabelText('Your list input') as HTMLTextAreaElement;
    fireEvent.change(inputArea, { target: { value: 'Test list' } });
    expect(inputArea.value).toBe('Test list');

    const clearBtn = screen.getByRole('button', { name: /Clear/i });
    fireEvent.click(clearBtn);

    expect(inputArea.value).toBe('');
  });
});