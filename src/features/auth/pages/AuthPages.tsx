import { ArrowRight, ShieldCheck } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { AuthLayout } from '@/app/layouts/AuthLayout';
import { Button } from '@/components/ui/Button';
import { Form, FormField } from '@/components/ui/Form';
import { Input } from '@/components/ui/Input';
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

export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { loginWithSession } = useAuth();
  const { t } = useI18n();
  const env = getEnv();
  const nextPath = safeRedirectPath(searchParams.get('next'), '/compass/shock-recovery');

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
          notify.success('Signed in to Capacity Compass');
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

          <p className="text-xs text-text-3">
            Access is provisioned by your health board administrator.
          </p>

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
