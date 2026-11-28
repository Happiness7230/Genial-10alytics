import { zodResolver } from '@hookform/resolvers/zod';
import {
  useForm,
  type DefaultValues,
  type FieldValues,
  type Path,
  type Resolver,
  type UseFormProps,
  type UseFormReturn,
} from 'react-hook-form';
import type { ZodType, ZodTypeDef } from 'zod';
import { isApiError } from '@/lib/http';

export interface UseZodFormOptions<TFieldValues extends FieldValues> {
  schema: ZodType<TFieldValues, ZodTypeDef, unknown>;
  defaultValues?: DefaultValues<TFieldValues> | undefined;
  mode?: UseFormProps<TFieldValues>['mode'];
  reValidateMode?: UseFormProps<TFieldValues>['reValidateMode'];
  shouldFocusError?: boolean | undefined;
}

/**
 * Typed React Hook Form wrapper bound to a Zod schema with focus-first-error enabled.
 */
export function useZodForm<TFieldValues extends FieldValues>({
  schema,
  defaultValues,
  mode = 'onBlur',
  reValidateMode = 'onChange',
  shouldFocusError = true,
}: UseZodFormOptions<TFieldValues>): UseFormReturn<TFieldValues> {
  const resolver = zodResolver(
    schema as Parameters<typeof zodResolver>[0],
  ) as unknown as Resolver<TFieldValues>;

  return useForm<TFieldValues>({
    ...(defaultValues !== undefined ? { defaultValues } : {}),
    mode,
    reValidateMode,
    shouldFocusError,
    resolver,
  });
}

/**
 * Maps server field errors (e.g., from ApiError.fieldErrors) onto React Hook Form fields.
 */
export function applyServerErrors<TFieldValues extends FieldValues>(
  form: UseFormReturn<TFieldValues>,
  error: unknown,
): string | null {
  if (!isApiError(error)) {
    return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
  }

  if (error.fieldErrors) {
    for (const [field, msg] of Object.entries(error.fieldErrors)) {
      form.setError(field as Path<TFieldValues>, {
        type: 'server',
        message: msg,
      });
    }
  }

  return error.message;
}
