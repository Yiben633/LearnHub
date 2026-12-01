import { onlineManager, useMutation } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { AppProviders } from './app-providers';

it('does not defer an offline mutation until the browser reconnects', async () => {
  const send = vi.fn().mockRejectedValue(new TypeError('offline'));
  const originalOnline = onlineManager.isOnline();
  onlineManager.setOnline(false);

  try {
    const { result, unmount } = renderHook(
      () => useMutation({ mutationFn: send }),
      { wrapper: AppProviders },
    );
    try {
      await act(async () => {
        await expect(result.current.mutateAsync()).rejects.toThrow('offline');
      });
      expect(result.current.isPaused).toBe(false);
      await act(async () => onlineManager.setOnline(true));
      expect(send).toHaveBeenCalledOnce();
    } finally {
      unmount();
    }
  } finally {
    onlineManager.setOnline(originalOnline);
  }
});
