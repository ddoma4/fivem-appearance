import { useEffect, useRef } from 'react';
import type { Theme } from './theme';

export interface Events {
  appearance_display: { theme?: Theme & { hasSelector?: boolean } };
  appearance_hide: object;
  appearance_theme: Theme & { hasSelector?: boolean };
}

declare function GetParentResourceName(): string;

type Mock = (event: string, data: unknown) => unknown;
let mock: Mock | undefined;

/** Answers the requests while developing in a browser. */
export const setMock = (value: Mock) => (mock = value);

export async function post<T = unknown>(event: string, data: unknown = {}): Promise<T> {
  if (mock) return structuredClone(mock(event, data)) as T;

  const response = await fetch(`https://${GetParentResourceName()}/${event}`, {
    method: 'post',
    headers: { 'Content-Type': 'application/json; charset=UTF-8' },
    body: JSON.stringify(data),
  });

  return response.json();
}

export function useNuiEvent<T extends keyof Events>(type: T, handler: (payload: Events[T]) => void) {
  const latest = useRef(handler);
  latest.current = handler;

  useEffect(() => {
    const listener = ({ data }: MessageEvent) => {
      if (data?.type === type) latest.current(data.payload);
    };

    window.addEventListener('message', listener);
    return () => window.removeEventListener('message', listener);
  }, [type]);
}
