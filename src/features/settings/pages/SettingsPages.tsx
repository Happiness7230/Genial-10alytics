import { Laptop, ShieldCheck, Smartphone } from 'lucide-react';
import { useState } from 'react';
import { z } from 'zod';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ColorPicker } from '@/components/ui/ColorPicker';
import { Form, FormActions, FormField, FormSection } from '@/components/ui/Form';
import { Input } from '@/components/ui/Input';
import { PasswordInput } from '@/components/ui/PasswordInput';
import { Select } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { SegmentedControl } from '@/components/ui/ToggleGroup';
import { useAuth } from '@/hooks/useAuth';
import { useI18n } from '@/hooks/useI18n';
import { useInstallPrompt } from '@/hooks/useInstallPrompt';
import { useTheme } from '@/hooks/useTheme';
import { useZodForm } from '@/hooks/useZodForm';
import { ACCENT_PRESETS } from '@/lib/color';
import { LOCALE_OPTIONS, type LocaleCode } from '@/lib/i18n';
import { DENSITY_MODES } from '@/lib/theme';
import { notify } from '@/lib/toast';

const profileFormSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.'),
  email: z.string().trim().email('Enter a valid email address.'),
  title: z.string().trim().max(80),
});

export function SettingsProfilePage() {
  const { user } = useAuth();
  const form = useZodForm({
    schema: profileFormSchema,
    defaultValues: {
      name: user?.name ?? 'Ada Lovelace',
      email: user?.email ?? 'ada@genial.example.com',
      title: 'Principal Systems Architect',
    },
  });

  return (
    <Card>
      <Form
        form={form}
        warnOnUnsavedChanges
        onSubmit={async () => {
          await Promise.resolve();
          notify.success('Profile preferences saved');
        }}
      >
        <FormSection
          title="Personal profile"
          description="Your display name and contact email across notifications."
          columns={2}
        >
          <FormField
            form={form}
            name="name"
            label="Full name"
            required
            render={({ field, id, describedBy, invalid }) => (
              <Input
                id={id}
                aria-describedby={describedBy}
                aria-invalid={invalid}
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
          <FormField
            form={form}
            name="email"
            label="Email address"
            required
            render={({ field, id, describedBy, invalid }) => (
              <Input
                id={id}
                type="email"
                aria-describedby={describedBy}
                aria-invalid={invalid}
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
          <FormField
            form={form}
            name="title"
            label="Role title"
            render={({ field, id }) => (
              <Input id={id} value={field.value} onChange={field.onChange} />
            )}
          />
        </FormSection>
        <FormActions />
      </Form>
    </Card>
  );
}

export function SettingsAppearancePage() {
  const {
    preferences,
    accentHex,
    accentContrast,
    setTheme,
    setDensity,
    setAccentPreset,
    setCustomAccentHex,
    setFontScale,
    setReducedMotion,
    resetPreferences,
  } = useTheme();
  const { locale, setLocale } = useI18n();
  const { canInstall, installed, promptInstall } = useInstallPrompt();

  return (
    <div className="space-y-6">
      <Card className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-4">
          <div>
            <h2 className="text-sm font-semibold text-text">Theme, Density &amp; Locale</h2>
            <p className="text-xs text-text-3">
              Persisted preferences applied before first paint with OKLCH contrast checks.
            </p>
          </div>
          <Button type="button" size="sm" variant="ghost" onClick={resetPreferences}>
            Reset defaults
          </Button>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div className="space-y-2">
            <p className="text-xs font-medium text-text">Color scheme</p>
            <SegmentedControl
              ariaLabel="Theme mode"
              value={preferences.theme}
              onValueChange={setTheme}
              options={[
                { value: 'light', label: 'Light' },
                { value: 'dark', label: 'Dark' },
                { value: 'system', label: 'System' },
              ]}
            />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-text">Interface density</p>
            <SegmentedControl
              ariaLabel="Density mode"
              value={preferences.density}
              onValueChange={setDensity}
              options={DENSITY_MODES.map((m) => ({
                value: m,
                label: m.charAt(0).toUpperCase() + m.slice(1),
              }))}
            />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-text">Font scale</p>
            <SegmentedControl
              ariaLabel="Font scale"
              value={String(preferences.fontScale)}
              onValueChange={(val) => {
                setFontScale(Number(val));
              }}
              options={[
                { value: '0.9', label: '90%' },
                { value: '1', label: '100%' },
                { value: '1.1', label: '110%' },
                { value: '1.2', label: '120%' },
              ]}
            />
          </div>

          <div className="space-y-2">
            <Select
              label="Language & Direction"
              value={locale}
              onValueChange={(next) => {
                setLocale(next as LocaleCode);
              }}
              options={LOCALE_OPTIONS.map((opt) => ({
                value: opt.code,
                label: `${opt.nativeLabel} (${opt.dir.toUpperCase()})`,
              }))}
            />
          </div>
        </div>

        <div className="space-y-3 border-t border-border-subtle pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-medium text-text">Accent color</p>
            <Badge tone={accentContrast.passesAll ? 'success' : 'warning'}>
              AA Contrast {accentContrast.onSolidContrast.toFixed(1)}:1
            </Badge>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {ACCENT_PRESETS.map((preset) => (
              <Button
                key={preset.id}
                type="button"
                size="sm"
                variant={preferences.accentPreset === preset.id ? 'secondary' : 'ghost'}
                onClick={() => {
                  setAccentPreset(preset.id);
                }}
              >
                <span
                  aria-hidden="true"
                  className="me-1.5 h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: preset.hex }}
                />
                {preset.label}
              </Button>
            ))}
          </div>
          <div className="max-w-xs">
            <ColorPicker
              label="Custom accent hex"
              value={accentHex}
              onChange={(hex) => {
                setCustomAccentHex(hex);
              }}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle pt-4">
          <Switch
            label="Reduce motion"
            description="Replace translations and shimmers with 80ms opacity transitions."
            checked={preferences.reducedMotion === 'reduce'}
            onCheckedChange={(checked) => {
              setReducedMotion(checked ? 'reduce' : 'no-preference');
            }}
          />

          {canInstall ? (
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => {
                void promptInstall();
              }}
            >
              Install desktop app
            </Button>
          ) : installed ? (
            <Badge tone="success">Installed as PWA</Badge>
          ) : null}
        </div>
      </Card>
    </div>
  );
}

const passwordUpdateSchema = z
  .object({
    currentPassword: z.string().min(8, 'Enter your current password.'),
    newPassword: z.string().min(10, 'New password must be at least 10 characters.'),
  });

export function SettingsSecurityPage() {
  const [mfaEnabled, setMfaEnabled] = useState(true);
  const form = useZodForm({
    schema: passwordUpdateSchema,
    defaultValues: { currentPassword: '', newPassword: '' },
  });

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="mt-0.5 h-4 w-4 text-success-text" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-semibold text-text">Two-factor authentication</h2>
              <p className="text-xs text-text-3">
                Require authenticator TOTP or passkey verification on every sign-in.
              </p>
            </div>
          </div>
          <Switch
            label="Require MFA"
            checked={mfaEnabled}
            onCheckedChange={(next) => {
              setMfaEnabled(next);
              notify.success(next ? 'MFA enabled' : 'MFA disabled');
            }}
          />
        </div>
      </Card>

      <Card>
        <Form
          form={form}
          onSubmit={async () => {
            await Promise.resolve();
            form.reset();
            notify.success('Password rotated');
          }}
        >
          <FormSection
            title="Change password"
            description="Uses zxcvbn entropy scoring and invalidates stale sessions."
            columns={2}
          >
            <FormField
              form={form}
              name="currentPassword"
              label="Current password"
              required
              render={({ field, id, describedBy, invalid }) => (
                <PasswordInput
                  id={id}
                  aria-describedby={describedBy}
                  aria-invalid={invalid}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
            <FormField
              form={form}
              name="newPassword"
              label="New password"
              required
              render={({ field, id }) => (
                <PasswordInput
                  id={id}
                  showStrengthMeter
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          </FormSection>
          <FormActions submitLabel="Update password" />
        </Form>
      </Card>

      <Card className="space-y-3">
        <h2 className="text-sm font-semibold text-text">Active sessions</h2>
        <div className="divide-y divide-border-subtle text-xs">
          <div className="flex items-center justify-between py-2.5">
            <span className="flex items-center gap-2.5">
              <Laptop className="h-4 w-4 text-text-3" aria-hidden="true" />
              <span>
                <strong className="font-medium text-text">Windows · Chrome</strong>
                <span className="ms-2 text-text-3">Current session</span>
              </span>
            </span>
            <Badge tone="success" size="sm">
              Active
            </Badge>
          </div>
          <div className="flex items-center justify-between py-2.5">
            <span className="flex items-center gap-2.5">
              <Smartphone className="h-4 w-4 text-text-3" aria-hidden="true" />
              <span className="text-text-2">iOS · Genial Mobile PWA</span>
            </span>
            <span className="text-text-3">2h ago</span>
          </div>
        </div>
      </Card>
    </div>
  );
}
