import { useRef } from 'react';
import { useSearchParams } from 'react-router';

export function useAdminPage() {
  const [params, setParams] = useSearchParams();
  const raw = params.get('page') ?? '';
  const value = Number(raw);
  const page = /^[1-9][0-9]*$/.test(raw) && value <= 2_147_483_647 ? value : 1;
  const heading = useRef<HTMLHeadingElement>(null);

  function change(name: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    if (name !== 'page') next.delete('page');
    else heading.current?.focus();
    setParams(next, { replace: name === 'q', preventScrollReset: true });
  }

  return {
    params,
    page,
    heading,
    change,
    goToPage: (next: number) => change('page', next > 1 ? String(next) : ''),
  };
}
