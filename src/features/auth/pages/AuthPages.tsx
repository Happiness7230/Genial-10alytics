import { ArrowRight, KeyRound, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { AuthLayout } from '@/app/layouts/AuthLayout';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Form, FormField } from '@/components/ui/Form';
import { Input } from '@/components/ui/Input';
import { OTPInput } from '@/components/ui/OTPInput';
import { PasswordInput } from '@/components/ui/PasswordInput';
import { useAuth } from '@/hooks/useAuth';
import { useI18n } from '@/hooks/useI18n';
import { useZodForm } from '@/hooks/useZodForm';
import { createDemoSession } from '@/lib/auth';
import { getEnv } from '@/lib/env';
import type { Role } from '@/lib/permissions';
import { safeRedirectPath } from '@/lib/security';
import { notify } from '@/lib/toast';

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
});

const signupSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name.'),
  workspace: z.string().trim().min(2, 'Enter a workspace name.'),
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(10, 'Password must be at least 10 characters.'),
});

const forgotSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
});

const resetSchema = z
  .object({
    password: z.string().min(10, 'Password must be at least 10 characters.'),
    confirmPassword: z.string().min(10, 'Confirm your password.'),
  })
  .refine((vals) => vals.password === vals.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match.',
  });

export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { loginWithSession } = useAuth();
  const { t } = useI18n();
  const env = getEnv();
  const nextPath = safeRedirectPath(searchParams.get('next'), '/dashboard');

  const form = useZodForm({
    schema: loginSchema,
    defaultValues: { email: 'ada@genial.example.com', password: '' },
  });

  const handleDemoRole = (role: Role) => {
    loginWithSession(createDemoSession(role));
    notify.success(`Signed in as ${role}`);
    void navigate(nextPath, { replace: true });
  };

  return (
    <AuthLayout title={t('auth.signInTitle')} subtitle={t('auth.signInSubtitle')}>
      <Form
        form={form}
        onSubmit={async () => {
          await Promise.resolve();
          loginWithSession(createDemoSession('owner'));
          notify.success('Signed in to Genial');
          void navigate(nextPath, { replace: true });
        }}
      >
        <div className="space-y-4">
          <FormField
            form={form}
            name="email"
            label="Work email"
            required
            render={({ field, id, describedBy, invalid }) => (
              <Input
                id={id}
                type="email"
                autoComplete="email"
                aria-describedby={describedBy}
                aria-invalid={invalid}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            )}
          />

          <FormField
            form={form}
            name="password"
            label="Password"
            required
            render={({ field, id }) => (
              <PasswordInput
                id={id}
                autoComplete="current-password"
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />

          <div className="flex items-center justify-between text-xs">
            <Link to="/forgot-password" className="font-medium text-brand-text hover:underline">
              Forgot password?
            </Link>
            <Link to="/signup" className="text-text-2 hover:text-text hover:underline">
              Create workspace
            </Link>
          </div>

          <Button
            type="submit"
            fullWidth
            loading={form.formState.isSubmitting}
            rightIcon={<ArrowRight className="h-4 w-4 rtl:rotate-180" />}
          >
            Sign in
          </Button>
        </div>
      </Form>

      {env.VITE_ENABLE_MSW ? (
        <div className="mt-5 border-t border-border-subtle pt-4">
          <p className="mb-2 flex items-center gap-1.5 text-caption font-medium uppercase tracking-wider text-text-3">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Quick demo sessions
          </p>
          <div className="grid grid-cols-2 gap-2">
            {(['owner', 'admin', 'member', 'viewer'] as const).map((role) => (
              <Button
                key={role}
                type="button"
                size="sm"
                variant="secondary"
                className="capitalize"
                onClick={() => {
                  handleDemoRole(role);
                }}
              >
                {role}
              </Button>
            ))}
          </div>
        </div>
      ) : null}
    </AuthLayout>
  );
}

export function SignupPage() {
  const navigate = useNavigate();
  const { loginWithSession } = useAuth();
  const { t } = useI18n();
  const [step, setStep] = useState<'account' | 'verify'>('account');
  const [otp, setOtp] = useState('');

  const form = useZodForm({
    schema: signupSchema,
    defaultValues: { fullName: '', workspace: '', email: '', password: '' },
  });

  return (
    <AuthLayout
      title={t('auth.signUpTitle')}
      subtitle="Start with token-grade design primitives and fail-closed defaults."
    >
      {step === 'account' ? (
        <Form
          form={form}
          onSubmit={async () => {
            await Promise.resolve();
            setStep('verify');
          }}
        >
          <div className="space-y-4">
            <FormField
              form={form}
              name="fullName"
              label="Full name"
              required
              render={({ field, id, describedBy, invalid }) => (
                <Input
                  id={id}
                  aria-describedby={describedBy}
                  aria-invalid={invalid}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
            />
            <FormField
              form={form}
              name="workspace"
              label="Workspace name"
              required
              render={({ field, id, describedBy, invalid }) => (
                <Input
                  id={id}
                  aria-describedby={describedBy}
                  aria-invalid={invalid}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
            />
            <FormField
              form={form}
              name="email"
              label="Work email"
              required
              render={({ field, id, describedBy, invalid }) => (
                <Input
                  id={id}
                  type="email"
                  aria-describedby={describedBy}
                  aria-invalid={invalid}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
            />
            <FormField
              form={form}
              name="password"
              label="Password"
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
            <Button type="submit" fullWidth>
              Continue
            </Button>
            <p className="text-center text-xs text-text-3">
              Already have an account?{' '}
              <Link to="/login" className="font-medium text-brand-text hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </Form>
      ) : (
        <div className="space-y-4">
          <Alert
            tone="info"
            title="Verification code sent"
            description={`Enter the 6-digit code sent to ${form.getValues('email') || 'your email'}.`}
          />
          <OTPInput length={6} value={otp} onChange={setOtp} />
          <div className="flex items-center justify-between gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setStep('account');
              }}
            >
              Back
            </Button>
            <Button
              type="button"
              disabled={otp.length < 6}
              onClick={() => {
                loginWithSession(createDemoSession('owner'));
                notify.success('Workspace created');
                void navigate('/dashboard', { replace: true });
              }}
            >
              Verify &amp; launch
            </Button>
          </div>
        </div>
      )}
    </AuthLayout>
  );
}

export function ForgotPasswordPage() {
  const { t } = useI18n();
  const [sent, setSent] = useState(false);
  const form = useZodForm({
    schema: forgotSchema,
    defaultValues: { email: '' },
  });

  return (
    <AuthLayout
      title={t('auth.forgotTitle')}
      subtitle="We will send a time-limited single-use reset link."
    >
      {sent ? (
        <div className="space-y-4">
          <Alert
            tone="success"
            title="Check your inbox"
            description="If an account matches that address, a reset link is on its way."
          />
          <div className="flex items-center justify-between text-xs">
            <Link to="/reset-password" className="font-medium text-brand-text hover:underline">
              Open reset form
            </Link>
            <Link to="/login" className="text-text-2 hover:text-text">
              Back to sign in
            </Link>
          </div>
        </div>
      ) : (
        <Form
          form={form}
          onSubmit={async () => {
            await Promise.resolve();
            setSent(true);
          }}
        >
          <div className="space-y-4">
            <FormField
              form={form}
              name="email"
              label="Account email"
              required
              render={({ field, id, describedBy, invalid }) => (
                <Input
                  id={id}
                  type="email"
                  aria-describedby={describedBy}
                  aria-invalid={invalid}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
            />
            <Button type="submit" fullWidth>
              Send reset instructions
            </Button>
            <p className="text-center text-xs text-text-3">
              <Link to="/login" className="text-brand-text hover:underline">
                Return to sign in
              </Link>
            </p>
          </div>
        </Form>
      )}
    </AuthLayout>
  );
}

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const form = useZodForm({
    schema: resetSchema,
    defaultValues: { password: '', confirmPassword: '' },
  });

  return (
    <AuthLayout
      title={t('auth.resetTitle')}
      subtitle="Choose a strong password you have not used elsewhere."
    >
      <Form
        form={form}
        onSubmit={async () => {
          await Promise.resolve();
          notify.success('Password updated');
          void navigate('/login');
        }}
      >
        <div className="space-y-4">
          <FormField
            form={form}
            name="password"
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
          <FormField
            form={form}
            name="confirmPassword"
            label="Confirm password"
            required
            render={({ field, id }) => (
              <PasswordInput
                id={id}
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
          <Button type="submit" fullWidth leftIcon={<KeyRound className="h-4 w-4" />}>
            Update password
          </Button>
        </div>
      </Form>
    </AuthLayout>
  );
}
