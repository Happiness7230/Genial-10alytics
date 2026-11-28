import {
  Check,
  Layers,
  Moon,
  Palette,
  Plus,
  Sparkles,
  Sun,
} from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AreaChartCard, MapView, Sparkline, VIZ_COLORS } from '@/components/modules';
import { PageHeader } from '@/components/shared/PageHeader';
import {
  Accordion,
  Alert,
  Avatar,
  AvatarGroup,
  Badge,
  Breadcrumbs,
  Button,
  ButtonGroup,
  Card,
  Checkbox,
  CodeBlock,
  ColorPicker,
  Combobox,
  CopyButton,
  CurrencyInput,
  DatePicker,
  Dialog,
  Drawer,
  EmptyState,
  IconButton,
  Input,
  JSONViewer,
  Kbd,
  NumberInput,
  OTPInput,
  Pagination,
  PasswordInput,
  PhoneInput,
  Popover,
  Progress,
  RadioGroup,
  Rating,
  RichTextEditor,
  SegmentedControl,
  Select,
  Skeleton,
  Slider,
  Spinner,
  SplitButton,
  StatCard,
  StatGrid,
  Stepper,
  Switch,
  TableOfContents,
  Tabs,
  Tag,
  TagInput,
  Timeline,
  TimePicker,
  Toggle,
  Tooltip,
  TreeView,
} from '@/components/ui';
import { useI18n } from '@/hooks/useI18n';
import { useTheme } from '@/hooks/useTheme';
import {
  ACCENT_PRESETS,
  SCALE_STEPS,
  generateBrandScale,
} from '@/lib/color';
import { LOCALE_OPTIONS } from '@/lib/i18n';
import { DURATION_MS } from '@/lib/motion';
import { DENSITY_MODES } from '@/lib/theme';
import { notify } from '@/lib/toast';

const TOC_HEADINGS = [
  { id: 'foundations', label: 'Foundations & Tokens', level: 2 as const },
  { id: 'typography', label: 'Typography & Elevation', level: 2 as const },
  { id: 'actions', label: 'Actions & Feedback', level: 2 as const },
  { id: 'inputs', label: 'Inputs & Selection', level: 2 as const },
  { id: 'display', label: 'Display & Overlays', level: 2 as const },
  { id: 'modules', label: 'Navigation & Modules', level: 2 as const },
];

export function DesignSystemPage() {
  const navigate = useNavigate();
  const {
    preferences,
    resolvedTheme,
    accentHex,
    accentContrast,
    toggleTheme,
    setDensity,
    setAccentPreset,
    setCustomAccentHex,
  } = useTheme();
  const { locale, setLocale } = useI18n();

  const [categoryFilter, setCategoryFilter] = useState('all');
  const [buttonLoading, setButtonLoading] = useState(false);
  const [togglePressed, setTogglePressed] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [page, setPage] = useState(2);
  const [rating, setRating] = useState(4);
  const [sliderVal, setSliderVal] = useState<number[]>([64]);
  const [tags, setTags] = useState<string[]>(['design-tokens', 'oklch', 'wcag-aa']);
  const [comboVal, setComboVal] = useState<string[]>(['react']);
  const [selectVal, setSelectVal] = useState('pro');
  const [radioVal, setRadioVal] = useState('comfortable');
  const [switchVal, setSwitchVal] = useState(true);
  const [checkVal, setCheckVal] = useState(true);
  const [otp, setOtp] = useState('429018');
  const [numVal, setNumVal] = useState<number | undefined>(24);
  const [currencyVal, setCurrencyVal] = useState<number | undefined>(199);
  const [dateVal, setDateVal] = useState<string>('2026-11-28');
  const [timeVal, setTimeVal] = useState<string>('09:30');
  const [richHtml, setRichHtml] = useState('<p>Tokenized <strong>rich text</strong> with DOMPurify.</p>');

  const scale = generateBrandScale(accentHex);

  const showSection = (section: string) =>
    categoryFilter === 'all' || categoryFilter === section;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Genial Design System"
        description="Living reference for OKLCH color scales, typography, motion choreography, accessible primitives, and studio modules."
        primaryAction={{
          label: resolvedTheme === 'dark' ? 'Light theme' : 'Dark theme',
          icon: resolvedTheme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />,
          onClick: toggleTheme,
        }}
        tabs={
          <SegmentedControl
            ariaLabel="Filter design system sections"
            value={categoryFilter}
            onValueChange={setCategoryFilter}
            options={[
              { value: 'all', label: 'All' },
              { value: 'foundations', label: 'Foundations' },
              { value: 'actions', label: 'Actions & Inputs' },
              { value: 'display', label: 'Display & Overlays' },
              { value: 'modules', label: 'Modules' },
            ]}
          />
        }
      />

      {/* Live Playground Controls */}
      <Card className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5">
            <Palette className="h-4 w-4 text-brand-text" aria-hidden="true" />
            <span className="text-xs font-medium text-text">Accent:</span>
            {ACCENT_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                aria-label={`Accent ${preset.label}`}
                onClick={() => {
                  setAccentPreset(preset.id);
                }}
                className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-border transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]"
                style={{ backgroundColor: preset.hex }}
              >
                {preferences.accentPreset === preset.id ? (
                  <Check className="h-3 w-3 text-white" aria-hidden="true" />
                ) : null}
              </button>
            ))}
          </div>

          <Badge tone={accentContrast.passesAll ? 'success' : 'warning'} className="tabular-nums">
            Contrast {accentContrast.onSolidContrast.toFixed(2)}:1
          </Badge>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <SegmentedControl
            ariaLabel="Preview density"
            size="sm"
            value={preferences.density}
            onValueChange={setDensity}
            options={DENSITY_MODES.map((d) => ({
              value: d,
              label: d.charAt(0).toUpperCase() + d.slice(1),
            }))}
          />

          <SegmentedControl
            ariaLabel="Preview locale"
            size="sm"
            value={locale}
            onValueChange={setLocale}
            options={LOCALE_OPTIONS.map((l) => ({
              value: l.code,
              label: l.code.toUpperCase(),
            }))}
          />
        </div>
      </Card>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-10 lg:col-span-9">
          {showSection('foundations') ? (
            <section id="foundations" className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-text">Foundations &amp; OKLCH Color Scale</h2>
                <p className="text-xs text-text-3">
                  11 perceptual OKLCH stops generated dynamically from the active brand seed ({accentHex}).
                </p>
              </div>

              <Card className="space-y-5">
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-11">
                  {SCALE_STEPS.map((step) => (
                    <div key={step} className="space-y-1">
                      <div
                        className="h-11 rounded-md border border-border-subtle shadow-e0"
                        style={{ backgroundColor: scale.hex[step] }}
                      />
                      <div className="font-mono text-caption font-medium tabular-nums text-text">
                        {step}
                      </div>
                      <div className="font-mono text-[10px] text-text-3">{scale.hex[step]}</div>
                    </div>
                  ))}
                </div>

                <div className="grid gap-4 border-t border-border-subtle pt-4 sm:grid-cols-2">
                  <ColorPicker
                    label="Custom OKLCH brand seed"
                    value={accentHex}
                    onChange={setCustomAccentHex}
                  />

                  <div className="space-y-2">
                    <p className="text-xs font-medium text-text">Colorblind-safe Viz Palette</p>
                    <div className="flex flex-wrap gap-2">
                      {VIZ_COLORS.map((token, idx) => (
                        <div key={token} className="flex items-center gap-1.5 rounded-md border border-border bg-surface-2 px-2 py-1">
                          <span
                            aria-hidden="true"
                            className="h-3 w-3 rounded-xs"
                            style={{ backgroundColor: token }}
                          />
                          <span className="font-mono text-caption text-text-2">viz-{idx + 1}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>

              <div id="typography" className="grid gap-4 lg:grid-cols-2">
                <Card className="space-y-3">
                  <h3 className="text-sm font-semibold text-text">Typography &amp; Tabular Numerals</h3>
                  <div className="space-y-2 border-t border-border-subtle pt-3">
                    <div className="text-2xl font-semibold tracking-tight text-text">
                      Display Heading · 24/32
                    </div>
                    <div className="text-base font-medium text-text">
                      Section Heading · 16/24
                    </div>
                    <p className="text-sm text-text-2">
                      Body UI Copy · 14/20 Inter Variable with optical tracking.
                    </p>
                    <div className="flex items-center gap-4 font-mono text-sm tabular-nums text-brand-text">
                      <span>1,284.00</span>
                      <span>99.98%</span>
                      <span>$76,400</span>
                    </div>
                  </div>
                </Card>

                <Card className="space-y-3">
                  <h3 className="text-sm font-semibold text-text">Elevation &amp; Motion Tokens</h3>
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <div className="rounded-lg border border-border bg-surface p-3 text-center text-xs shadow-e1">
                      e1 Card
                    </div>
                    <div className="rounded-lg border border-border bg-surface p-3 text-center text-xs shadow-e3">
                      e3 Bar
                    </div>
                    <div className="rounded-lg border border-border bg-surface p-3 text-center text-xs shadow-e5">
                      e5 Modal
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2">
                    {Object.entries(DURATION_MS).map(([name, ms]) => (
                      <Badge key={name} tone="neutral" className="font-mono tabular-nums">
                        {name}: {ms}ms
                      </Badge>
                    ))}
                  </div>
                </Card>
              </div>
            </section>
          ) : null}

          {showSection('actions') ? (
            <section id="actions" className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-text">Actions &amp; Specialized Inputs</h2>
                <p className="text-xs text-text-3">
                  Consistent focus rings, 80ms press scale feedback, and pointer-coarse touch targets.
                </p>
              </div>

              <Card className="space-y-5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Button
                    loading={buttonLoading}
                    onClick={() => {
                      setButtonLoading(true);
                      setTimeout(() => {
                        setButtonLoading(false);
                      }, 700);
                    }}
                  >
                    Primary
                  </Button>
                  <Button variant="secondary">Secondary</Button>
                  <Button variant="outline">Outline</Button>
                  <Button variant="ghost">Ghost</Button>
                  <Button variant="destructive">Destructive</Button>
                  <Button variant="premium" leftIcon={<Sparkles className="h-3.5 w-3.5" />}>
                    Premium
                  </Button>
                  <Button disabled>Disabled</Button>
                </div>

                <div className="flex flex-wrap items-center gap-3 border-t border-border-subtle pt-4">
                  <IconButton aria-label="Add item" variant="secondary">
                    <Plus className="h-4 w-4" />
                  </IconButton>
                  <ButtonGroup>
                    <Button size="sm" variant="secondary">Day</Button>
                    <Button size="sm" variant="secondary">Week</Button>
                    <Button size="sm" variant="secondary">Month</Button>
                  </ButtonGroup>
                  <SplitButton
                    label="Deploy"
                    onPrimaryClick={() => {
                      notify.success('Triggered deployment');
                    }}
                    actions={[
                      {
                        id: 'preview',
                        label: 'Deploy preview',
                        onSelect: () => {
                          notify.info('Preview deploy queued');
                        },
                      },
                    ]}
                  />
                  <Toggle pressed={togglePressed} onPressedChange={setTogglePressed}>
                    Pin sidebar
                  </Toggle>
                  <CopyButton value="npm run verify" label="Copy verify" />
                  <Kbd>⌘ K</Kbd>
                  <Spinner size="sm" label="Loading" />
                </div>
              </Card>

              <Card id="inputs" className="grid gap-4 sm:grid-cols-2">
                <Input label="Workspace slug" placeholder="genial-studio" helperText="Lowercase alphanumeric only." clearable />
                <Input label="Error example" defaultValue="invalid@" error="Enter a valid email address." />
                <NumberInput label="Seat limit" value={numVal} onChange={setNumVal} min={1} max={500} />
                <CurrencyInput label="Monthly cap" currency="USD" value={currencyVal} onChange={setCurrencyVal} />
                <PhoneInput label="Support line" defaultValue="+14155552671" />
                <PasswordInput label="Password strength" showStrengthMeter defaultValue="Studio-Tokens-2026!" />
                <Select
                  label="Environment tier"
                  value={selectVal}
                  onValueChange={setSelectVal}
                  options={[
                    { value: 'starter', label: 'Starter' },
                    { value: 'pro', label: 'Production Pro' },
                    { value: 'enterprise', label: 'Enterprise' },
                  ]}
                />
                <Combobox
                  label="Frameworks"
                  multiple
                  value={comboVal}
                  onChange={setComboVal}
                  options={[
                    { value: 'react', label: 'React 18' },
                    { value: 'vite', label: 'Vite 6' },
                    { value: 'tailwind', label: 'Tailwind CSS' },
                  ]}
                />
                <TagInput label="Keywords" value={tags} onChange={setTags} />
                <div className="space-y-3">
                  <OTPInput label="2FA verification code" value={otp} onChange={setOtp} />
                  <Rating label="Confidence score" value={rating} onChange={setRating} />
                </div>
                <Slider label="Throughput allocation" value={sliderVal} onValueChange={setSliderVal} showTooltip />
                <div className="grid grid-cols-2 gap-3">
                  <DatePicker label="Release date" value={dateVal} onChange={setDateVal} />
                  <TimePicker label="Window" value={timeVal} onChange={setTimeVal} />
                </div>
                <div className="space-y-2.5">
                  <Checkbox
                    label="Enforce strict CSP Trusted Types"
                    checked={checkVal}
                    onCheckedChange={(next) => {
                      setCheckVal(next === true);
                    }}
                  />
                  <Switch
                    label="Live optimistic mutations"
                    checked={switchVal}
                    onCheckedChange={setSwitchVal}
                  />
                </div>
                <RadioGroup
                  label="Density preset"
                  value={radioVal}
                  onValueChange={setRadioVal}
                  orientation="horizontal"
                  options={[
                    { value: 'compact', label: 'Compact' },
                    { value: 'comfortable', label: 'Comfortable' },
                    { value: 'relaxed', label: 'Relaxed' },
                  ]}
                />
              </Card>
            </section>
          ) : null}

          {showSection('display') ? (
            <section id="display" className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-text">Display, Feedback &amp; Overlays</h2>
                <p className="text-xs text-text-3">
                  Layered elevation surfaces, animated Radix overlays, and sanitized data viewers.
                </p>
              </div>

              <StatGrid>
                <StatCard
                  label="Token Coverage"
                  value={100}
                  formatValue={(v) => `${Math.round(v)}%`}
                  delta={{ value: 'AA/AAA', trend: 'up', positiveIsGood: true }}
                  sparkline={[82, 88, 94, 97, 100]}
                />
                <StatCard
                  label="Route Chunks"
                  value={18}
                  delta={{ value: 'Lazy', trend: 'neutral' }}
                  sparkline={[12, 14, 15, 16, 18]}
                />
              </StatGrid>

              <Card className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="brand" dot>Brand</Badge>
                  <Badge tone="success" dot>Success</Badge>
                  <Badge tone="warning" dot>Warning</Badge>
                  <Badge tone="danger" dot>Danger</Badge>
                  <Badge tone="info" dot>Info</Badge>
                  <Tag tone="brand" onRemove={() => undefined}>Removable tag</Tag>
                  <Avatar name="Ada Lovelace" presence="online" size="sm" />
                  <AvatarGroup
                    items={[
                      { id: '1', name: 'Ada Lovelace' },
                      { id: '2', name: 'Grace Hopper' },
                      { id: '3', name: 'Alan Turing' },
                      { id: '4', name: 'Barbara Liskov' },
                    ]}
                    max={3}
                  />
                </div>

                <Progress value={72} showValue />
                <div className="grid gap-3 sm:grid-cols-2">
                  <Skeleton className="h-10 rounded-md" />
                  <Skeleton className="h-10 rounded-md" />
                </div>

                <Alert
                  tone="info"
                  title="Layered shadows & top inner highlight"
                  description="Dark mode separates elevation levels using calibrated luminance steps instead of inverted light colors."
                />

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => {
                      setDialogOpen(true);
                    }}
                  >
                    Open Dialog
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => {
                      setDrawerOpen(true);
                    }}
                  >
                    Open Drawer
                  </Button>
                  <Popover
                    title="Token tip"
                    trigger={<Button type="button" variant="outline">Open Popover</Button>}
                  >
                    <p className="text-xs text-text-2">
                      Overlays animate in 180ms with cubic-bezier(0.16, 1, 0.3, 1).
                    </p>
                  </Popover>
                  <Tooltip content="Shortcut-aware tooltip" shortcut="⌘ K">
                    <Button type="button" variant="ghost">Hover Tooltip</Button>
                  </Tooltip>
                </div>

                <Tabs
                  items={[
                    {
                      value: 'accordion',
                      label: 'Accordion & Tree',
                      content: (
                        <div className="grid gap-4 pt-2 sm:grid-cols-2">
                          <Accordion
                            items={[
                              {
                                value: 'a',
                                title: 'Why OKLCH?',
                                content: 'Uniform perceptual lightness guarantees consistent contrast across custom brand hues.',
                              },
                            ]}
                          />
                          <TreeView
                            nodes={[
                              {
                                id: 'root',
                                label: 'src/components',
                                children: [
                                  { id: 'ui', label: 'ui/ (45+ primitives)' },
                                  { id: 'modules', label: 'modules/ (5 rich modules)' },
                                ],
                              },
                            ]}
                          />
                        </div>
                      ),
                    },
                    {
                      value: 'security',
                      label: 'Code & Redacted JSON',
                      content: (
                        <div className="grid gap-4 pt-2 sm:grid-cols-2">
                          <CodeBlock
                            language="ts"
                            code={`const token = getAccessToken(); // in-memory only`}
                          />
                          <JSONViewer
                            data={{
                              workspace: 'Genial',
                              apiKey: 'secret_never_render',
                              status: 'healthy',
                            }}
                          />
                        </div>
                      ),
                    },
                    {
                      value: 'empty',
                      label: 'Empty & Timeline',
                      content: (
                        <div className="grid gap-4 pt-2 sm:grid-cols-2">
                          <EmptyState
                            variant="first-use"
                            title="Ready for data"
                            description="Connect a source or import CSV records."
                          />
                          <Timeline
                            items={[
                              {
                                id: 't1',
                                title: 'Phase 11 gallery live',
                                timestamp: '2026-11-28T09:00:00Z',
                                tone: 'success',
                              },
                            ]}
                          />
                        </div>
                      ),
                    },
                  ]}
                />
              </Card>
            </section>
          ) : null}

          {showSection('modules') ? (
            <section id="modules" className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-text">Navigation, Editor &amp; Rich Modules</h2>
                <p className="text-xs text-text-3">
                  Composite workflows built strictly from the foundation tokens.
                </p>
              </div>

              <Card className="space-y-5">
                <Breadcrumbs
                  items={[
                    { label: 'Genial', to: '/dashboard' },
                    { label: 'Design System' },
                  ]}
                />
                <Stepper
                  currentStep={1}
                  steps={[
                    { id: 's1', title: 'Tokens' },
                    { id: 's2', title: 'Components' },
                    { id: 's3', title: 'Ship' },
                  ]}
                />
                <Pagination page={page} pageSize={10} totalItems={50} onPageChange={setPage} />
                <RichTextEditor label="Sanitized Tiptap editor" value={richHtml} onChange={setRichHtml} minHeight={120} />
              </Card>

              <div className="grid gap-4 lg:grid-cols-2">
                <AreaChartCard
                  title="Latency percentile"
                  xKey="hour"
                  height={200}
                  data={[
                    { hour: '08:00', p95: 19 },
                    { hour: '10:00', p95: 15 },
                    { hour: '12:00', p95: 14 },
                  ]}
                  series={[{ key: 'p95', label: 'p95 (ms)' }]}
                />
                <MapView
                  height={200}
                  searchable={false}
                  markers={[
                    { id: 'iad', label: 'US East', lat: 38.9, lng: -77.0, metric: '11ms', tone: 'success' },
                    { id: 'fra', label: 'EU Central', lat: 50.1, lng: 8.6, metric: '15ms', tone: 'brand' },
                  ]}
                />
              </div>

              <Card className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Layers className="h-4 w-4 text-brand-text" aria-hidden="true" />
                  <span className="text-xs font-medium text-text">
                    Explore full-screen Kanban, Calendar, Import Wizard, and Server DataTable routes
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Sparkline values={[12, 16, 14, 21, 24]} label="Gallery usage trend" />
                  <Button size="sm" variant="secondary" onClick={() => { void navigate('/workflows/kanban'); }}>
                    Kanban
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => { void navigate('/workflows/calendar'); }}>
                    Calendar
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => { void navigate('/users'); }}>
                    DataTable
                  </Button>
                </div>
              </Card>
            </section>
          ) : null}
        </div>

        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-20">
            <TableOfContents headings={TOC_HEADINGS} />
          </div>
        </aside>
      </div>

      <Dialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="Studio Dialog"
        description="Scroll-aware modal with focus trap and ESC dismissal."
        footer={
          <Button
            onClick={() => {
              setDialogOpen(false);
            }}
          >
            Close
          </Button>
        }
      >
        <p className="text-sm text-text-2">
          Background fades first while the panel enters 40ms later with subtle scale and translation.
        </p>
      </Dialog>

      <Drawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        title="Inspector Drawer"
        description="Slide-over panel supporting responsive sizing and focus restoration."
      >
        <p className="text-sm text-text-2">
          All overlay primitives respect <code className="font-mono text-xs">prefers-reduced-motion</code>.
        </p>
      </Drawer>
    </div>
  );
}
