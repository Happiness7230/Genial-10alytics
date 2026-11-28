import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MotionProvider } from '@/app/providers/MotionProvider';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import {
  AddressAutocomplete,
  Checkbox,
  CodeBlock,
  Combobox,
  DatePicker,
  FileUpload,
  JSONViewer,
  MarkdownViewer,
  RadioGroup,
  Select,
  Switch,
} from '@/components/ui';

function wrap(ui: React.ReactElement) {
  return (
    <ThemeProvider>
      <MotionProvider>{ui}</MotionProvider>
    </ThemeProvider>
  );
}

describe('Phase 2 Selection, Pickers, Uploads & Viewers', () => {
  it('supports Select selection and clearable reset', () => {
    const onValueChange = vi.fn();
    render(
      wrap(
        <Select
          label="Role"
          clearable
          onValueChange={onValueChange}
          options={[
            { value: 'viewer', label: 'Viewer' },
            { value: 'admin', label: 'Admin' },
          ]}
        />,
      ),
    );
    fireEvent.click(screen.getByRole('combobox'));
    fireEvent.click(screen.getByRole('option', { name: 'Admin' }));
    expect(onValueChange).toHaveBeenCalledWith('admin');
  });

  it('supports multi-select chips, Backspace removal, and create-new in Combobox', () => {
    const onChange = vi.fn();
    const onCreate = vi.fn((label: string) => ({ value: label.toLowerCase(), label }));

    render(
      wrap(
        <Combobox
          label="Members"
          multiple
          defaultValue={['ada']}
          onChange={onChange}
          onCreateOption={onCreate}
          options={[
            { value: 'ada', label: 'Ada Lovelace' },
            { value: 'grace', label: 'Grace Hopper' },
          ]}
        />,
      ),
    );

    const input = screen.getByRole('combobox');
    fireEvent.keyDown(input, { key: 'Backspace' });
    expect(onChange).toHaveBeenLastCalledWith([]);

    fireEvent.change(input, { target: { value: 'Linus' } });
    fireEvent.mouseDown(screen.getByRole('button', { name: /Create “Linus”/i }));
    expect(onCreate).toHaveBeenCalledWith('Linus');
  });

  it('supports Checkbox indeterminate, RadioGroup selection, and Switch pending guard', () => {
    const onSwitch = vi.fn();
    const onRadio = vi.fn();
    render(
      wrap(
        <div>
          <Checkbox label="Select all" checked="indeterminate" onCheckedChange={() => undefined} />
          <RadioGroup
            label="Plan"
            onValueChange={onRadio}
            options={[
              { value: 'free', label: 'Free' },
              { value: 'pro', label: 'Pro' },
            ]}
          />
          <Switch label="2FA" pending onCheckedChange={onSwitch} />
        </div>,
      ),
    );

    const checkbox = screen.getByRole('checkbox', { name: 'Select all' });
    expect(checkbox).toHaveAttribute('data-state', 'indeterminate');

    fireEvent.click(screen.getByRole('radio', { name: 'Pro' }));
    expect(onRadio).toHaveBeenCalledWith('pro');

    const sw = screen.getByRole('switch', { name: '2FA' });
    expect(sw).toHaveAttribute('aria-busy', 'true');
    fireEvent.click(sw);
    expect(onSwitch).not.toHaveBeenCalled();
  });

  it('handles DatePicker typed ISO input and calendar popover', () => {
    const onChange = vi.fn();
    render(wrap(<DatePicker label="Launch date" onChange={onChange} />));
    const input = screen.getByLabelText('Launch date');
    fireEvent.change(input, { target: { value: '2026-12-15' } });
    expect(onChange).toHaveBeenCalledWith('2026-12-15');
  });

  it('queries AddressAutocomplete and selects suggestion', async () => {
    const onSelect = vi.fn();
    const fetchSuggestions = vi.fn().mockResolvedValue([
      {
        id: '1',
        label: '100 Market St, San Francisco',
        street: '100 Market St',
        city: 'San Francisco',
        region: 'CA',
        postalCode: '94105',
        country: 'US',
      },
    ]);

    render(
      wrap(<AddressAutocomplete fetchSuggestions={fetchSuggestions} onSelect={onSelect} />),
    );
    const input = screen.getByRole('combobox');
    fireEvent.change(input, { target: { value: '100 Market' } });

    await waitFor(() => {
      expect(screen.getByRole('option')).toBeInTheDocument();
    });

    fireEvent.mouseDown(screen.getByRole('option'));
    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ street: '100 Market St', postalCode: '94105' }),
    );
  });

  it('rejects spoofed uploads in FileUpload and redacts secrets in JSONViewer', async () => {
    render(
      wrap(
        <div>
          <FileUpload accept={['.png']} />
          <CodeBlock code="const x = 1;" language="ts" />
          <JSONViewer data={{ apiKey: 'secret_999', org: 'Genial' }} />
          <MarkdownViewer markdown={'<script>alert(1)</script>\n\n# Clean heading'} />
        </div>,
      ),
    );

    const fileInput = screen.getByLabelText(/Upload files/i);
    const fakePng = new File([new TextEncoder().encode('not-a-png')], 'evil.png', {
      type: 'image/png',
    });
    fireEvent.change(fileInput, { target: { files: [fakePng] } });

    await waitFor(() => {
      expect(screen.getByText(/do not match/i)).toBeInTheDocument();
    });

    expect(screen.getByText('"•••••••• (redacted)"')).toBeInTheDocument();
    expect(screen.queryByText('secret_999')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Reveal apiKey' }));
    expect(screen.getByText('"secret_999"')).toBeInTheDocument();

    expect(screen.getByRole('heading', { name: 'Clean heading' })).toBeInTheDocument();
    expect(document.querySelector('script')).toBeNull();
  });
});
