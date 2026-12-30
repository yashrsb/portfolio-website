import i18n from '../../i18n';

/**
 * Command registry for the Command Palette.
 * Commands are grouped by category and can be filtered/searched.
 */

const NAVIGATION_ITEMS = [
  { labelKey: 'nav.home', path: '/', icon: 'home', keywords: ['home', 'landing'] },
  { labelKey: 'nav.about', path: '/about', icon: 'about', keywords: ['about', 'bio', 'profile'] },
  { labelKey: 'nav.experience', path: '/experience', icon: 'experience', keywords: ['experience', 'work', 'career', 'jobs'] },
  { labelKey: 'nav.skills', path: '/skills', icon: 'skills', keywords: ['skills', 'tech', 'stack', 'technologies'] },
  { labelKey: 'nav.projects', path: '/projects', icon: 'projects', keywords: ['projects', 'portfolio', 'work', 'apps'] },
  { labelKey: 'nav.blog', path: '/blog', icon: 'blog', keywords: ['blog', 'posts', 'articles', 'writing'] },
  { labelKey: 'nav.education', path: '/education', icon: 'education', keywords: ['education', 'school', 'university', 'degree'] },
  { labelKey: 'nav.contact', path: '/contact', icon: 'contact', keywords: ['contact', 'email', 'message', 'reach'] },
];

function safeExternalUrl(url) {
  if (!url || typeof url !== 'string') return null;
  try {
    if (url.startsWith('mailto:')) return url;
    const parsed = new URL(url);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.toString();
  } catch {
    return null;
  }
  return null;
}

/**
 * Creates navigation commands from the navigation configuration.
 * @param {Function} navigate - React Router navigate function
 * @returns {Array} Navigation commands
 */
export function createNavigationCommands(navigate) {
  return NAVIGATION_ITEMS.map((item) => {
    const label = i18n.t(item.labelKey, { defaultValue: item.labelKey });
    return {
      id: `nav-${item.path}`,
      title: label,
      description: i18n.t('commandPalette.goToPage', { page: label, defaultValue: `Go to ${label} page` }),
      category: 'Navigation',
      keywords: item.keywords,
      action: () => navigate(item.path),
      icon: item.icon,
    };
  });
}

/**
 * Creates theme commands using the theme context.
 * @param {string} _currentTheme - Resolved theme ('light' | 'dark'), unused for active state
 * @param {Function} setPreference - Theme preference setter (accepts 'light' | 'dark' | 'system')
 * @param {string} preference - Current preference ('light' | 'dark' | 'system')
 * @returns {Array} Theme commands
 */
export function createThemeCommands(_currentTheme, setPreference, preference) {
  const themes = [
    { id: 'light', labelKey: 'commandPalette.theme.light', descriptionKey: 'commandPalette.theme.lightDesc', keywords: ['light', 'day', 'bright'] },
    { id: 'dark', labelKey: 'commandPalette.theme.dark', descriptionKey: 'commandPalette.theme.darkDesc', keywords: ['dark', 'night', 'dim'] },
    { id: 'system', labelKey: 'commandPalette.theme.system', descriptionKey: 'commandPalette.theme.systemDesc', keywords: ['system', 'auto', 'preference'] },
  ];

  return themes.map((theme) => ({
    id: `theme-${theme.id}`,
    title: i18n.t(theme.labelKey, { defaultValue: theme.labelKey }),
    description: i18n.t(theme.descriptionKey, { defaultValue: theme.descriptionKey }),
    category: 'Appearance',
    keywords: theme.keywords,
    action: () => setPreference(theme.id),
    icon: theme.id,
    isActive: preference === theme.id,
  }));
}

/**
 * Creates resume command using profile data.
 * @param {Object|null} profile - Profile data from API
 * @returns {Array} Resume command (empty if no resume URL)
 */
export function createResumeCommand(profile) {
  const resumeUrl = safeExternalUrl(profile?.resumeUrl || profile?.resume_url);
  if (!resumeUrl) return [];

  return [
    {
      id: 'action-resume',
      title: i18n.t('commandPalette.resume.title', { defaultValue: 'Open Resume' }),
      description: i18n.t('commandPalette.resume.description', { defaultValue: 'View or download resume' }),
      category: 'Actions',
      keywords: ['resume', 'cv', 'download', 'document'],
      action: () => {
        window.open(resumeUrl, '_blank', 'noopener,noreferrer');
      },
      icon: 'document',
    },
  ];
}

/**
 * Creates social commands from social links.
 * @param {Array} socialLinks - Social links from API
 * @returns {Array} Social commands
 */
export function createSocialCommands(socialLinks) {
  if (!Array.isArray(socialLinks) || !socialLinks.length) return [];

  const platformLabels = {
    github: 'GitHub',
    linkedin: 'LinkedIn',
    twitter: 'Twitter',
    leetcode: 'LeetCode',
    medium: 'Medium',
    email: 'Email',
  };

  const platformKeywords = {
    github: ['github', 'code', 'repos', 'git'],
    linkedin: ['linkedin', 'linked in', 'professional', 'network'],
    twitter: ['twitter', 'x', 'tweets', 'social'],
    leetcode: ['leetcode', 'algorithms', 'coding', 'problems'],
    medium: ['medium', 'blog', 'articles', 'writing'],
    email: ['email', 'mail', 'contact', 'message'],
  };

  return socialLinks
    .map((link) => {
      const url = safeExternalUrl(link?.url);
      if (!url) return null;
      const platform = (link?.platform || '').toLowerCase();
      return {
        id: `social-${link.id || platform || url}`,
        title: i18n.t('commandPalette.social.open', { platform: platformLabels[platform] || link.platform || 'Social link', defaultValue: `Open {{platform}}` }),
        description: i18n.t('commandPalette.social.visit', { platform: platformLabels[platform] || link.platform || 'profile', defaultValue: `Visit {{platform}}` }),
        category: 'Social',
        keywords: platformKeywords[platform] || [platform].filter(Boolean),
        action: () => {
          if (url.startsWith('mailto:')) {
            window.location.href = url;
            return;
          }
          window.open(url, '_blank', 'noopener,noreferrer');
        },
        icon: platform || 'external',
      };
    })
    .filter(Boolean);
}

/**
 * Gets all commands for the palette.
 * @param {Object} deps - Dependencies (navigate, theme, setPreference, preference, profile, socialLinks)
 * @returns {Array} All commands combined
 */
export function getAllCommands({ navigate, theme, setPreference, preference, profile, socialLinks }) {
  return [
    ...createNavigationCommands(navigate),
    ...createThemeCommands(theme, setPreference, preference || theme),
    ...createResumeCommand(profile),
    ...createSocialCommands(socialLinks),
  ];
}

/**
 * Category order for display.
 */
export const CATEGORY_ORDER = ['Navigation', 'Appearance', 'Actions', 'Social'];

/**
 * Category icon kinds (rendered as SVG in the component).
 */
export const CATEGORY_ICONS = {
  Navigation: 'navigation',
  Appearance: 'appearance',
  Actions: 'action',
  Social: 'social',
};
