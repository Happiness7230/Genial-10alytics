import CharacterCount from '@tiptap/extension-character-count';
import LinkExtension from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import Underline from '@tiptap/extension-underline';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import {
  Bold,
  Code,
  Heading2,
  Heading3,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Strikethrough,
  Underline as UnderlineIcon,
  Undo2,
  Unlink,
} from 'lucide-react';
import { forwardRef, useEffect, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import { Popover } from '@/components/ui/Popover';
import { cn } from '@/lib/cn';
import { sanitizeHtml } from '@/lib/sanitize';
import { safeUrl } from '@/lib/security';

export interface RichTextEditorProps {
  id?: string | undefined;
  label?: ReactNode | undefined;
  helperText?: ReactNode | undefined;
  error?: string | undefined;
  value?: string | undefined;
  defaultValue?: string | undefined;
  onChange?: ((sanitizedHtml: string) => void) | undefined;
  placeholder?: string | undefined;
  maxLength?: number | undefined;
  disabled?: boolean | undefined;
  readOnly?: boolean | undefined;
  required?: boolean | undefined;
  minHeight?: number | undefined;
  className?: string | undefined;
}

interface ToolbarButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  active?: boolean | undefined;
  children: ReactNode;
}

const ToolbarButton = forwardRef<HTMLButtonElement, ToolbarButtonProps>(function ToolbarButton(
  { label, active = false, disabled = false, className, children, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      aria-pressed={active}
      title={label}
      disabled={disabled}
      {...rest}
      className={cn(
        'inline-flex h-7 w-7 items-center justify-center rounded-sm border transition-colors duration-instant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)] disabled:pointer-events-none disabled:opacity-45',
        active
          ? 'border-brand-border bg-brand-subtle text-brand-text'
          : 'border-transparent text-text-2 hover:bg-overlay-hover hover:text-text',
        className,
      )}
    >
      {children}
    </button>
  );
});

export function RichTextEditor({
  id,
  label,
  helperText,
  error,
  value,
  defaultValue = '',
  onChange,
  placeholder = 'Write something clear and concise...',
  maxLength,
  disabled = false,
  readOnly = false,
  required = false,
  minHeight = 160,
  className,
}: RichTextEditorProps) {
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkHref, setLinkHref] = useState('');
  const [linkError, setLinkError] = useState<string | undefined>(undefined);

  const initialSanitized = sanitizeHtml(value ?? defaultValue);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
      }),
      Underline,
      LinkExtension.configure({
        openOnClick: false,
        autolink: false,
        HTMLAttributes: {
          rel: 'noopener noreferrer',
          target: '_blank',
        },
      }),
      Placeholder.configure({
        placeholder,
      }),
      CharacterCount.configure(maxLength ? { limit: maxLength } : {}),
    ],
    content: initialSanitized,
    editable: !disabled && !readOnly,
    onUpdate: ({ editor: activeEditor }) => {
      const cleaned = sanitizeHtml(activeEditor.getHTML());
      onChange?.(cleaned);
    },
  });

  useEffect(() => {
    if (!editor) return;
    editor.setEditable(!disabled && !readOnly);
  }, [disabled, editor, readOnly]);

  useEffect(() => {
    if (!editor || value === undefined) return;
    const sanitized = sanitizeHtml(value);
    if (sanitized !== editor.getHTML()) {
      editor.commands.setContent(sanitized, false);
    }
  }, [editor, value]);

  const applyLink = () => {
    if (!editor) return;
    const trimmed = linkHref.trim();
    if (!trimmed) {
      editor.chain().focus().unsetLink().run();
      setLinkOpen(false);
      setLinkError(undefined);
      return;
    }
    const verified = safeUrl(trimmed);
    if (!verified) {
      setLinkError('Enter an https://, http://, mailto:, or relative / link.');
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: verified }).run();
    setLinkOpen(false);
    setLinkError(undefined);
    setLinkHref('');
  };

  const characterCountStorage = editor?.storage.characterCount as
    | { characters: () => number; words: () => number }
    | undefined;
  const charCount = characterCountStorage?.characters() ?? 0;
  const wordCount = characterCountStorage?.words() ?? 0;

  return (
    <Field
      id={id}
      label={label}
      helperText={helperText}
      error={error}
      required={required}
      disabled={disabled}
      className={className}
    >
      {({ id: controlId, describedBy, invalid }) => (
        <div
          className={cn(
            'overflow-hidden rounded-lg border bg-surface transition-colors duration-fast',
            invalid
              ? 'border-danger-border ring-1 ring-danger-border'
              : 'border-border focus-within:border-brand focus-within:ring-2 focus-within:ring-[color:var(--focus-ring)]',
            disabled && 'cursor-not-allowed bg-surface-2 opacity-60',
          )}
        >
          {!readOnly ? (
            <div
              role="toolbar"
              aria-label="Text formatting"
              className="flex flex-wrap items-center gap-0.5 border-b border-border-subtle bg-surface-2/70 px-2 py-1.5"
            >
              <ToolbarButton
                label="Bold"
                active={editor?.isActive('bold')}
                disabled={disabled || !editor}
                onClick={() => editor?.chain().focus().toggleBold().run()}
              >
                <Bold className="h-3.5 w-3.5" strokeWidth={1.75} />
              </ToolbarButton>
              <ToolbarButton
                label="Italic"
                active={editor?.isActive('italic')}
                disabled={disabled || !editor}
                onClick={() => editor?.chain().focus().toggleItalic().run()}
              >
                <Italic className="h-3.5 w-3.5" strokeWidth={1.75} />
              </ToolbarButton>
              <ToolbarButton
                label="Underline"
                active={editor?.isActive('underline')}
                disabled={disabled || !editor}
                onClick={() => editor?.chain().focus().toggleUnderline().run()}
              >
                <UnderlineIcon className="h-3.5 w-3.5" strokeWidth={1.75} />
              </ToolbarButton>
              <ToolbarButton
                label="Strikethrough"
                active={editor?.isActive('strike')}
                disabled={disabled || !editor}
                onClick={() => editor?.chain().focus().toggleStrike().run()}
              >
                <Strikethrough className="h-3.5 w-3.5" strokeWidth={1.75} />
              </ToolbarButton>
              <ToolbarButton
                label="Inline code"
                active={editor?.isActive('code')}
                disabled={disabled || !editor}
                onClick={() => editor?.chain().focus().toggleCode().run()}
              >
                <Code className="h-3.5 w-3.5" strokeWidth={1.75} />
              </ToolbarButton>

              <span aria-hidden="true" className="mx-1 h-4 w-px bg-border" />

              <ToolbarButton
                label="Heading 2"
                active={editor?.isActive('heading', { level: 2 })}
                disabled={disabled || !editor}
                onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
              >
                <Heading2 className="h-3.5 w-3.5" strokeWidth={1.75} />
              </ToolbarButton>
              <ToolbarButton
                label="Heading 3"
                active={editor?.isActive('heading', { level: 3 })}
                disabled={disabled || !editor}
                onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
              >
                <Heading3 className="h-3.5 w-3.5" strokeWidth={1.75} />
              </ToolbarButton>
              <ToolbarButton
                label="Bullet list"
                active={editor?.isActive('bulletList')}
                disabled={disabled || !editor}
                onClick={() => editor?.chain().focus().toggleBulletList().run()}
              >
                <List className="h-3.5 w-3.5" strokeWidth={1.75} />
              </ToolbarButton>
              <ToolbarButton
                label="Ordered list"
                active={editor?.isActive('orderedList')}
                disabled={disabled || !editor}
                onClick={() => editor?.chain().focus().toggleOrderedList().run()}
              >
                <ListOrdered className="h-3.5 w-3.5" strokeWidth={1.75} />
              </ToolbarButton>
              <ToolbarButton
                label="Blockquote"
                active={editor?.isActive('blockquote')}
                disabled={disabled || !editor}
                onClick={() => editor?.chain().focus().toggleBlockquote().run()}
              >
                <Quote className="h-3.5 w-3.5" strokeWidth={1.75} />
              </ToolbarButton>

              <span aria-hidden="true" className="mx-1 h-4 w-px bg-border" />

              <Popover
                open={linkOpen}
                onOpenChange={(next) => {
                  setLinkOpen(next);
                  setLinkError(undefined);
                  if (next && editor) {
                    const currentHref = editor.getAttributes('link').href as string | undefined;
                    setLinkHref(currentHref ?? '');
                  }
                }}
                trigger={
                  <ToolbarButton
                    label="Insert link"
                    active={editor?.isActive('link')}
                    disabled={disabled || !editor}
                    onClick={() => {
                      setLinkOpen((prev) => !prev);
                    }}
                  >
                    <LinkIcon className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </ToolbarButton>
                }
                className="w-72"
              >
                <div className="space-y-2.5">
                  <Input
                    size="sm"
                    label="Link URL"
                    placeholder="https://example.com"
                    value={linkHref}
                    error={linkError}
                    onChange={(event) => {
                      setLinkHref(event.target.value);
                      if (linkError) setLinkError(undefined);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault();
                        applyLink();
                      }
                    }}
                  />
                  <div className="flex items-center justify-end gap-1.5">
                    {editor?.isActive('link') ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        leftIcon={<Unlink className="h-3 w-3" />}
                        onClick={() => {
                          editor.chain().focus().unsetLink().run();
                          setLinkOpen(false);
                        }}
                      >
                        Remove
                      </Button>
                    ) : null}
                    <Button type="button" size="sm" onClick={applyLink}>
                      Apply
                    </Button>
                  </div>
                </div>
              </Popover>

              <div className="ms-auto flex items-center gap-0.5">
                <ToolbarButton
                  label="Undo"
                  disabled={disabled || !editor?.can().undo()}
                  onClick={() => editor?.chain().focus().undo().run()}
                >
                  <Undo2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                </ToolbarButton>
                <ToolbarButton
                  label="Redo"
                  disabled={disabled || !editor?.can().redo()}
                  onClick={() => editor?.chain().focus().redo().run()}
                >
                  <Redo2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                </ToolbarButton>
              </div>
            </div>
          ) : null}

          <div
            id={controlId}
            aria-describedby={describedBy}
            aria-invalid={invalid}
            style={{ minHeight }}
            className={cn(
              'px-3.5 py-3 text-sm text-text',
              '[&_.ProseMirror]:min-h-[inherit] [&_.ProseMirror]:outline-none',
              '[&_.ProseMirror_p.is-editor-empty:first-child::before]:pointer-events-none [&_.ProseMirror_p.is-editor-empty:first-child::before]:float-start [&_.ProseMirror_p.is-editor-empty:first-child::before]:h-0 [&_.ProseMirror_p.is-editor-empty:first-child::before]:text-text-3 [&_.ProseMirror_p.is-editor-empty:first-child::before]:content-[attr(data-placeholder)]',
              '[&_.ProseMirror_h2]:mt-3 [&_.ProseMirror_h2]:mb-1.5 [&_.ProseMirror_h2]:text-lg [&_.ProseMirror_h2]:font-semibold',
              '[&_.ProseMirror_h3]:mt-2.5 [&_.ProseMirror_h3]:mb-1 [&_.ProseMirror_h3]:text-base [&_.ProseMirror_h3]:font-semibold',
              '[&_.ProseMirror_ul]:my-1.5 [&_.ProseMirror_ul]:list-disc [&_.ProseMirror_ul]:ps-5',
              '[&_.ProseMirror_ol]:my-1.5 [&_.ProseMirror_ol]:list-decimal [&_.ProseMirror_ol]:ps-5',
              '[&_.ProseMirror_blockquote]:my-2 [&_.ProseMirror_blockquote]:border-s-2 [&_.ProseMirror_blockquote]:border-brand [&_.ProseMirror_blockquote]:ps-3 [&_.ProseMirror_blockquote]:text-text-2',
              '[&_.ProseMirror_code]:rounded-xs [&_.ProseMirror_code]:bg-surface-2 [&_.ProseMirror_code]:px-1 [&_.ProseMirror_code]:py-0.5 [&_.ProseMirror_code]:font-mono [&_.ProseMirror_code]:text-xs',
              '[&_.ProseMirror_a]:text-brand-text [&_.ProseMirror_a]:underline [&_.ProseMirror_a]:underline-offset-2',
            )}
          >
            <EditorContent editor={editor} />
          </div>

          <div className="flex items-center justify-between border-t border-border-subtle bg-surface-2/40 px-3 py-1.5 text-caption text-text-3">
            <span>Markdown shortcuts supported</span>
            <span className="font-mono tabular-nums">
              {wordCount} {wordCount === 1 ? 'word' : 'words'} · {charCount}
              {maxLength ? ` / ${maxLength}` : ''} chars
            </span>
          </div>
        </div>
      )}
    </Field>
  );
}
