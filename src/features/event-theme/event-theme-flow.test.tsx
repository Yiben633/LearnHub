import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, it, vi } from 'vitest';

import { EventDecorationLayer } from './event-decoration-layer';
import { EventThemeAdminPage } from './event-theme-admin-page';
import {
  EventThemeContext,
  type EventThemeContextValue,
} from './event-theme-context';
import { defaultEventTheme } from './event-theme-model';
import { setEventTheme } from './event-theme-service';

vi.mock('./event-theme-service', () => ({ setEventTheme: vi.fn() }));

const save = vi.mocked(setEventTheme);

beforeEach(() => save.mockReset());

it('previews locally and activates only after server confirmation', async () => {
  const accepted = vi.fn<EventThemeContextValue['accept']>();
  const context: EventThemeContextValue = {
    settings: { ...defaultEventTheme, version: 1 },
    loading: false,
    fetching: false,
    error: false,
    connected: true,
    retry: vi.fn(),
    accept: accepted,
  };
  save.mockResolvedValue({
    ...context.settings,
    activeTheme: 'tet',
    version: 2,
  });
  render(
    <QueryClientProvider client={new QueryClient()}>
      <EventThemeContext.Provider value={context}>
        <EventThemeAdminPage />
      </EventThemeContext.Provider>
    </QueryClientProvider>,
  );
  await userEvent.click(
    screen.getByRole('button', { name: 'Xem trước Tết Nguyên đán' }),
  );
  expect(
    screen.getByRole('heading', { name: 'Xem trước: Tết Nguyên đán' }),
  ).toBeVisible();
  expect(save).not.toHaveBeenCalled();
  expect(
    screen
      .getByRole('region', { name: 'Khung xem trước' })
      .querySelector('.event-decoration-layer'),
  ).toHaveAttribute('data-theme', 'tet');
  await userEvent.click(
    screen.getAllByRole('button', { name: 'Kích hoạt' })[0]!,
  );
  expect(save).not.toHaveBeenCalled();
  await userEvent.click(
    screen.getByRole('button', { name: 'Xác nhận kích hoạt' }),
  );
  await waitFor(() => expect(save).toHaveBeenCalledExactlyOnceWith('tet', 1));
  expect(accepted).toHaveBeenCalledWith(
    expect.objectContaining({ activeTheme: 'tet', version: 2 }),
  );
  expect(screen.getByRole('status')).toHaveTextContent(
    'Đã lưu giao diện Tết Nguyên đán.',
  );
});

it('replaces the visible event layer and removes it for default', () => {
  const view = render(<EventDecorationLayer theme="tet" effectsEnabled />);
  expect(view.container.querySelectorAll('.event-particle')).toHaveLength(6);
  expect(
    view.container.querySelector('.event-decoration-layer'),
  ).toHaveAttribute('data-theme', 'tet');
  view.rerender(<EventDecorationLayer theme="halloween" effectsEnabled />);
  expect(view.container.querySelectorAll('.event-particle svg')).toHaveLength(
    6,
  );
  expect(
    view.container.querySelector('.event-decoration-layer'),
  ).toHaveAttribute('data-theme', 'halloween');
  view.rerender(
    <EventDecorationLayer theme="halloween" effectsEnabled={false} />,
  );
  expect(view.container.querySelector('.event-decoration-layer')).toBeNull();
  view.rerender(<EventDecorationLayer theme="default" effectsEnabled />);
  expect(view.container.querySelector('.event-decoration-layer')).toBeNull();
});

it('pauses on hidden tabs and resumes after a theme change', () => {
  const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
  try {
    const view = render(<EventDecorationLayer theme="tet" effectsEnabled />);
    const layer = () => view.container.querySelector('.event-decoration-layer');
    hidden.mockReturnValue(true);
    document.dispatchEvent(new Event('visibilitychange'));
    expect(layer()).toHaveAttribute('data-paused');
    view.rerender(<EventDecorationLayer theme="christmas" effectsEnabled />);
    expect(layer()).toHaveAttribute('data-paused');
    hidden.mockReturnValue(false);
    document.dispatchEvent(new Event('visibilitychange'));
    expect(layer()).not.toHaveAttribute('data-paused');
  } finally {
    hidden.mockRestore();
  }
});
