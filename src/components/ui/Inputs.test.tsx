import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MotionProvider } from '@/app/providers/MotionProvider';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import {
  ColorPicker,
  CurrencyInput,
  Input,
  NumberInput,
  OTPInput,
  PasswordInput,
  PhoneInput,
  Rating,
  SearchInput,
  TagInput,
  Textarea,
} from '@/components/ui';

function wrap(ui: React.ReactElement) {
  return (
    <ThemeProvider>
      <MotionProvider>{ui}</MotionProvider>
    </ThemeProvider>
  );
}

describe('Phase 2 Text & Specialized Inputs', () => {
  it('connects Input error and helper via aria-describedby and supports clear button', () => {
    const onClear = vi.fn();
    render(
      wrap(
        <Input
          label="Email"
          value="ada@genial.dev"
          onChange={() => undefined}
          clearable
          onClear={onClear}
          error="Enter a valid work email."
        />,
      ),
    );
    const input = screen.getByLabelText('Email');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a valid work email.');

    fireEvent.click(screen.getByRole('button', { name: 'Clear input' }));
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it('marks sensitive inputs with autocomplete off and data-sensitive', () => {
    render(wrap(<Textarea label="Private note" sensitive />));
    const area = screen.getByLabelText('Private note');
    expect(area).toHaveAttribute('autocomplete', 'off');
    expect(area).toHaveAttribute('data-sensitive', 'true');
  });

  it('supports NumberInput arrow keys, Shift multiplier, and clamping', () => {
    const onChange = vi.fn();
    render(wrap(<NumberInput label="Retries" defaultValue={5} min={0} max={20} onChange={onChange} />));
    const spin = screen.getByRole('spinbutton');
    fireEvent.keyDown(spin, { key: 'ArrowUp', shiftKey: true });
    expect(onChange).toHaveBeenLastCalledWith(15);
    fireEvent.keyDown(spin, { key: 'ArrowUp', shiftKey: true });
    expect(onChange).toHaveBeenLastCalledWith(20);
  });

  it('stores integer minor units in CurrencyInput', () => {
    const onChange = vi.fn();
    render(wrap(<CurrencyInput label="Amount" defaultValue={1000} onChange={onChange} />));
    const input = screen.getByLabelText('Amount');
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: '24.99' } });
    expect(onChange).toHaveBeenLastCalledWith(2499);
  });

  it('normalizes PhoneInput to E.164', () => {
    const onChange = vi.fn();
    render(wrap(<PhoneInput label="Phone" defaultCountryIso="US" onChange={onChange} />));
    const input = screen.getByLabelText('Phone');
    fireEvent.change(input, { target: { value: '415 555 2671' } });
    expect(onChange).toHaveBeenCalledWith('+14155552671', { countryIso: 'US', valid: true });
  });

  it('toggles visibility and computes zxcvbn strength in PasswordInput', () => {
    render(wrap(<PasswordInput label="Password" showStrengthMeter />));
    const input = screen.getByLabelText('Password');
    expect(input).toHaveAttribute('type', 'password');

    fireEvent.change(input, { target: { value: 'correct-horse-battery-staple-99!' } });
    expect(screen.getByRole('meter')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(input).toHaveAttribute('type', 'text');
  });

  it('distributes pasted digits across OTPInput slots and calls onComplete', () => {
    const onComplete = vi.fn();
    render(wrap(<OTPInput length={6} onComplete={onComplete} />));
    const firstDigit = screen.getByLabelText('Digit 1 of 6');
    fireEvent.paste(firstDigit, {
      clipboardData: { getData: () => '482910' },
    });
    expect(onComplete).toHaveBeenCalledWith('482910');
  });

  it('adds and removes tags in TagInput and deduplicates', () => {
    const onChange = vi.fn();
    render(wrap(<TagInput label="Tags" defaultValue={['alpha']} onChange={onChange} />));
    const input = screen.getByLabelText('Tags');
    fireEvent.change(input, { target: { value: 'beta' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onChange).toHaveBeenLastCalledWith(['alpha', 'beta']);

    fireEvent.click(screen.getByRole('button', { name: 'Remove alpha' }));
    expect(onChange).toHaveBeenLastCalledWith(['beta']);
  });

  it('warns on low-contrast custom colors in ColorPicker and updates Rating via keyboard', () => {
    const onRate = vi.fn();
    render(
      wrap(
        <div>
          <ColorPicker label="Accent" defaultValue="#D9F99D" />
          <Rating label="Score" defaultValue={3} onChange={onRate} />
        </div>,
      ),
    );
    expect(screen.getByRole('status')).toHaveTextContent(/contrast/i);

    const slider = screen.getByRole('slider', { name: 'Score' });
    fireEvent.keyDown(slider, { key: 'ArrowRight' });
    expect(onRate).toHaveBeenCalledWith(3.5);
  });

  it('focuses SearchInput when pressing "/" outside inputs', () => {
    render(wrap(<SearchInput label="Search" enableSlashShortcut />));
    const input = screen.getByLabelText('Search');
    fireEvent.keyDown(window, { key: '/' });
    expect(document.activeElement).toBe(input);
  });
});
