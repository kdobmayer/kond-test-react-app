import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { usePreferencesStore, WIDGET_REGISTRY, DEFAULTS } from '../stores/preferencesStore';
import DashboardCustomizer from './DashboardCustomizer';

function defaultState() {
  return {
    visibleWidgets: [...DEFAULTS.visibleWidgets],
    widgetOrder: [...DEFAULTS.widgetOrder],
    layout: DEFAULTS.layout as 'grid' | 'list',
  };
}

describe('DashboardCustomizer', () => {
  beforeEach(() => {
    localStorage.clear();
    usePreferencesStore.setState(defaultState());
  });

  it('renders all widget labels from WIDGET_REGISTRY', () => {
    render(<DashboardCustomizer onClose={() => {}} />);
    for (const widget of WIDGET_REGISTRY) {
      expect(screen.getByText(widget.label)).toBeInTheDocument();
    }
  });

  it('shows checked checkboxes for visible widgets and unchecked for hidden', () => {
    usePreferencesStore.setState({ visibleWidgets: ['1', 'line-chart'] });
    render(<DashboardCustomizer onClose={() => {}} />);

    for (const widget of WIDGET_REGISTRY) {
      const checkbox = screen.getByRole('checkbox', { name: widget.label });
      if (['1', 'line-chart'].includes(widget.id)) {
        expect(checkbox).toBeChecked();
      } else {
        expect(checkbox).not.toBeChecked();
      }
    }
  });

  it('calls toggleWidget with the correct ID when a checkbox is clicked', async () => {
    const user = userEvent.setup();
    const toggleWidget = vi.fn();
    usePreferencesStore.setState({ toggleWidget } as Parameters<typeof usePreferencesStore.setState>[0]);

    render(<DashboardCustomizer onClose={() => {}} />);

    const firstWidget = WIDGET_REGISTRY[0];
    const checkbox = screen.getByRole('checkbox', { name: firstWidget.label });
    await user.click(checkbox);

    expect(toggleWidget).toHaveBeenCalledWith(firstWidget.id);
  });

  it('calls onClose when the close button is clicked', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<DashboardCustomizer onClose={onClose} />);

    await user.click(screen.getByRole('button', { name: 'Close customizer' }));
    expect(onClose).toHaveBeenCalledOnce();
  });
});
