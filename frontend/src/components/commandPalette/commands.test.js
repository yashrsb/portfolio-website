import { describe, it, expect, vi, beforeEach } from 'vitest';
import i18n from 'i18next';
import {
  createNavigationCommands,
  createThemeCommands,
  createResumeCommand,
  createSocialCommands,
} from './commands';

describe('commandPalette commands', () => {
  beforeEach(() => {
    i18n.changeLanguage('en');
  });

  it('creates navigation commands', () => {
    const navigate = vi.fn();
    const cmds = createNavigationCommands(navigate);
    expect(cmds.length).toBeGreaterThan(0);
    expect(cmds.find((c) => c.id === 'nav-/')).toBeTruthy();
    cmds[0].action();
    expect(navigate).toHaveBeenCalled();
  });

  it('renders English navigation labels', () => {
    const navigate = vi.fn();
    const cmds = createNavigationCommands(navigate);
    const home = cmds.find((c) => c.id === 'nav-/');
    const about = cmds.find((c) => c.id === 'nav-/about');
    expect(home.title).toBe('Home');
    expect(about.title).toBe('About');
  });

  it('renders Hindi navigation labels after language switch', () => {
    i18n.changeLanguage('hi');
    const navigate = vi.fn();
    const cmds = createNavigationCommands(navigate);
    const home = cmds.find((c) => c.id === 'nav-/');
    const about = cmds.find((c) => c.id === 'nav-/about');
    expect(home.title).toBe('होम');
    expect(about.title).toBe('परिचय');
  });

  it('keeps navigation identifiers and routes unchanged', () => {
    const navigate = vi.fn();
    const cmds = createNavigationCommands(navigate);
    expect(cmds.find((c) => c.id === 'nav-/')).toBeTruthy();
    expect(cmds.find((c) => c.id === 'nav-/about')).toBeTruthy();
    expect(cmds.find((c) => c.id === 'nav-/contact')).toBeTruthy();
  });

  it('marks active theme by preference', () => {
    const setPreference = vi.fn();
    const cmds = createThemeCommands('light', setPreference, 'system');
    expect(cmds.find((c) => c.id === 'theme-system')?.isActive).toBe(true);
    cmds.find((c) => c.id === 'theme-dark')?.action();
    expect(setPreference).toHaveBeenCalledWith('dark');
  });

  it('marks active theme by preference when light is selected', () => {
    const cmds = createThemeCommands('light', vi.fn(), 'light');
    expect(cmds.find((c) => c.id === 'theme-light')?.isActive).toBe(true);
    expect(cmds.find((c) => c.id === 'theme-dark')?.isActive).toBe(false);
    expect(cmds.find((c) => c.id === 'theme-system')?.isActive).toBe(false);
  });

  it('returns resume command only for safe URLs', () => {
    expect(createResumeCommand(null)).toEqual([]);
    expect(createResumeCommand({ resumeUrl: 'javascript:alert(1)' })).toEqual([]);
    const cmds = createResumeCommand({ resumeUrl: 'https://example.com/resume.pdf' });
    expect(cmds).toHaveLength(1);
  });

  it('filters unsafe social links and handles mailto', () => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => null);
    const cmds = createSocialCommands([
      { id: 1, platform: 'github', url: 'https://github.com/x' },
      { id: 2, platform: 'bad', url: 'javascript:1' },
      { id: 3, platform: 'email', url: 'mailto:test@example.com' },
    ]);
    expect(cmds.map((c) => c.id)).toEqual(['social-1', 'social-3']);
    cmds[0].action();
    expect(open).toHaveBeenCalled();
    open.mockRestore();
  });
});
