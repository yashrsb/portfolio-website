import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import i18n from 'i18next';
import CommandPalette from './CommandPalette';

const navigateMock = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return { ...actual, useNavigate: () => navigateMock };
});

const setPreferenceMock = vi.fn();
vi.mock('../../context/ThemeContext', () => ({
  useTheme: () => ({ theme: 'light', preference: 'system', setPreference: setPreferenceMock }),
}));

vi.mock('../../hooks', () => ({
  useProfile: () => ({
    profile: { resumeUrl: 'https://example.com/resume.pdf' },
    loading: false,
  }),
  useSocial: () => ({
    socialLinks: [{ id: 1, platform: 'github', url: 'https://github.com/yashrsb' }],
    loading: false,
  }),
}));

function renderPalette(props = {}) {
  const onClose = vi.fn();
  render(
    <MemoryRouter>
      <CommandPalette isOpen onClose={onClose} {...props} />
    </MemoryRouter>,
  );
  return { onClose };
}

describe('CommandPalette', () => {
  beforeEach(() => {
    navigateMock.mockClear();
    setPreferenceMock.mockClear();
  });

  it('renders dialog, search, and command groups', () => {
    renderPalette();
    expect(screen.getByRole('dialog', { name: /command palette/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/search commands/i)).toBeInTheDocument();
    expect(screen.getByRole('listbox', { name: /commands/i })).toBeInTheDocument();
    expect(screen.getByText('Navigation')).toBeInTheDocument();
    expect(screen.getByText('Appearance')).toBeInTheDocument();
  });

  it('filters commands and shows empty state', () => {
    renderPalette();
    fireEvent.change(screen.getByLabelText(/search commands/i), {
      target: { value: 'zzzz-no-match' },
    });
    expect(screen.getByText(/no commands match/i)).toBeInTheDocument();
  });

  it('supports keyboard navigation and executes on Enter', async () => {
    const { onClose } = renderPalette();
    const input = screen.getByLabelText(/search commands/i);
    input.focus();
    fireEvent.keyDown(window, { key: 'ArrowDown' });
    fireEvent.keyDown(window, { key: 'Enter' });
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it('closes on Escape', () => {
    const { onClose } = renderPalette();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalled();
  });

  it('closes on backdrop click', () => {
    const { onClose } = renderPalette();
    fireEvent.mouseDown(screen.getByRole('presentation'));
    fireEvent.click(screen.getByRole('presentation'));
    // backdrop uses click target check; click the element itself
    const backdrop = screen.getByRole('presentation');
    fireEvent.click(backdrop, { target: backdrop, currentTarget: backdrop });
    expect(onClose).toHaveBeenCalled();
  });

  it('executes theme action with existing theme API', () => {
    const { onClose } = renderPalette();
    fireEvent.click(screen.getByText('Dark Theme'));
    expect(setPreferenceMock).toHaveBeenCalledWith('dark');
    expect(onClose).toHaveBeenCalled();
  });

  it('calls setPreference for Light and System themes', () => {
    const { onClose } = renderPalette();
    fireEvent.click(screen.getByText('Light Theme'));
    expect(setPreferenceMock).toHaveBeenCalledWith('light');
    fireEvent.click(screen.getByText('System Theme'));
    expect(setPreferenceMock).toHaveBeenCalledWith('system');
    expect(onClose).toHaveBeenCalled();
  });

  it('marks the active appearance by preference, not resolved theme', () => {
    renderPalette();
    // preference is 'system' in this mock, so System Theme should be active
    const systemBadge = screen.getByText('Current').closest('[data-command-item="true"]');
    expect(systemBadge).toHaveTextContent('System Theme');
    expect(screen.getByText('Light Theme').closest('[data-command-item="true"]')).not.toHaveTextContent('Current');
    expect(screen.getByText('Dark Theme').closest('[data-command-item="true"]')).not.toHaveTextContent('Current');
  });
});

describe('CommandPalette i18n', () => {
  beforeEach(() => {
    i18n.changeLanguage('en');
    navigateMock.mockClear();
    setPreferenceMock.mockClear();
  });

  it('renders English navigation labels', () => {
    renderPalette();
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('About')).toBeInTheDocument();
    expect(screen.getByText('Experience')).toBeInTheDocument();
    expect(screen.getByText('Skills')).toBeInTheDocument();
    expect(screen.getByText('Projects')).toBeInTheDocument();
    expect(screen.getByText('Blog')).toBeInTheDocument();
    expect(screen.getByText('Education')).toBeInTheDocument();
    expect(screen.getByText('Contact')).toBeInTheDocument();
  });

  it('renders English category labels', () => {
    renderPalette();
    expect(screen.getByText('Navigation')).toBeInTheDocument();
    expect(screen.getByText('Appearance')).toBeInTheDocument();
    expect(screen.getByText('Actions')).toBeInTheDocument();
    expect(screen.getByText('Social')).toBeInTheDocument();
  });

  it('renders English search placeholder', () => {
    renderPalette();
    const input = screen.getByLabelText(/search commands/i);
    expect(input).toHaveAttribute('placeholder', 'Search pages, actions, and more...');
  });

  it('renders Hindi navigation labels after language switch', () => {
    i18n.changeLanguage('hi');
    renderPalette();
    expect(screen.getByText('होम')).toBeInTheDocument();
    expect(screen.getByText('परिचय')).toBeInTheDocument();
    expect(screen.getByText('अनुभव')).toBeInTheDocument();
    expect(screen.getByText('कौशल')).toBeInTheDocument();
    expect(screen.getByText('प्रोजेक्ट्स')).toBeInTheDocument();
    expect(screen.getByText('ब्लॉग')).toBeInTheDocument();
    expect(screen.getByText('शिक्षा')).toBeInTheDocument();
    expect(screen.getByText('संपर्क')).toBeInTheDocument();
  });

  it('renders Hindi category labels after language switch', () => {
    i18n.changeLanguage('hi');
    renderPalette();
    expect(screen.getByText('नेविगेशन')).toBeInTheDocument();
    expect(screen.getByText('दिखावट')).toBeInTheDocument();
    expect(screen.getByText('क्रियाएं')).toBeInTheDocument();
    expect(screen.getByText('सोशल')).toBeInTheDocument();
  });

  it('renders Hindi search placeholder after language switch', () => {
    i18n.changeLanguage('hi');
    renderPalette();
    const input = screen.getByLabelText(/कमांड खोजें/i);
    expect(input).toHaveAttribute('placeholder', 'पेज, क्रियाएं और अधिक खोजें...');
  });

  it('updates navigation labels immediately when language changes', () => {
    renderPalette();
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.queryByText('होम')).not.toBeInTheDocument();

    act(() => {
      i18n.changeLanguage('hi');
    });

    expect(screen.getByText('होम')).toBeInTheDocument();
    expect(screen.queryByText('Home')).not.toBeInTheDocument();

    act(() => {
      i18n.changeLanguage('en');
    });

    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.queryByText('होम')).not.toBeInTheDocument();
  });

  it('updates search placeholder immediately when language changes', () => {
    renderPalette();
    const input = screen.getByLabelText(/search commands/i);
    expect(input).toHaveAttribute('placeholder', 'Search pages, actions, and more...');

    act(() => {
      i18n.changeLanguage('hi');
    });

    const hindiInput = screen.getByLabelText(/कमांड खोजें/i);
    expect(hindiInput).toHaveAttribute('placeholder', 'पेज, क्रियाएं और अधिक खोजें...');
  });

  it('shows empty state in active language (English)', () => {
    renderPalette();
    fireEvent.change(screen.getByLabelText(/search commands/i), {
      target: { value: 'zzzz-no-match' },
    });
    expect(screen.getByText(/No commands match/)).toBeInTheDocument();
  });

  it('shows empty state in active language (Hindi)', () => {
    i18n.changeLanguage('hi');
    renderPalette();
    fireEvent.change(screen.getByLabelText(/कमांड खोजें/i), {
      target: { value: 'zzzz-no-match' },
    });
    expect(screen.getByText(/कोई कमांड नहीं मिला/)).toBeInTheDocument();
  });

  it('search matching and filtering still work in Hindi', () => {
    i18n.changeLanguage('hi');
    renderPalette();
    const input = screen.getByLabelText(/कमांड खोजें/i);
    fireEvent.change(input, { target: { value: 'होम' } });
    expect(screen.getByText('होम')).toBeInTheDocument();
  });

  it('search matching and filtering still work in English', () => {
    renderPalette();
    const input = screen.getByLabelText(/search commands/i);
    fireEvent.change(input, { target: { value: 'home' } });
    expect(screen.getByText('Home')).toBeInTheDocument();
  });
});
