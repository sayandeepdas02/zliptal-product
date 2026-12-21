'use client';

import { API_SCOPES, API_SCOPE_LABELS, type ApiScope } from '@/lib/shared';

/** Checkbox list of API scopes with plain-language descriptions. `allowed` limits what can be ticked. */
export function ScopePicker({
  value,
  onChange,
  allowed = [...API_SCOPES],
}: {
  value: ApiScope[];
  onChange: (next: ApiScope[]) => void;
  allowed?: ApiScope[];
}) {
  const toggle = (scope: ApiScope) =>
    onChange(value.includes(scope) ? value.filter((s) => s !== scope) : [...value, scope]);
  return (
    <fieldset className="space-y-2">
      {API_SCOPES.filter((s) => allowed.includes(s)).map((scope) => (
        <label key={scope} className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-border p-3 text-sm">
          <input
            type="checkbox"
            className="mt-0.5 size-4 accent-primary"
            checked={value.includes(scope)}
            onChange={() => toggle(scope)}
          />
          <span>
            <span className="font-medium">{API_SCOPE_LABELS[scope].label}</span>
            <span className="block text-xs text-muted-foreground">{API_SCOPE_LABELS[scope].description}</span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}
