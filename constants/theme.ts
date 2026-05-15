// UOC — Universal Omni Compiler
// Design Tokens + Terminal Themes + App Themes

export const Colors = {
  // Base surfaces
  bg:          '#0a0d12',
  bgSecondary: '#0f1319',
  bgCard:      '#131820',
  bgElevated:  '#1a2030',
  bgInput:     '#0d1117',

  // Primary accent — terminal green
  primary:     '#00ff88',
  primaryDim:  '#00cc6a',
  primaryMuted:'#00ff8822',

  // Secondary — cyan
  secondary:   '#00d4ff',
  secondaryDim:'#00aacc',

  // Semantic
  success:     '#00ff88',
  warning:     '#ffaa00',
  error:       '#ff4444',
  info:        '#00d4ff',

  // Text
  textPrimary:  '#e8f0fe',
  textSecondary:'#8899aa',
  textMuted:    '#445566',
  textCode:     '#a8ff78',
  textHex:      '#ff9f43',

  // Borders
  border:       '#1e2a38',
  borderActive: '#00ff8844',

  // Language tag colors
  langC:       '#555599',
  langCpp:     '#6677cc',
  langPython:  '#3474a7',
  langAda:     '#cc7700',
  langRust:    '#cc5500',
  langGo:      '#00aabb',
  langJava:    '#cc4444',
  langZsh:     '#888888',
};

export const FontSizes = {
  xs:   11,
  sm:   13,
  base: 15,
  md:   17,
  lg:   20,
  xl:   24,
  xxl:  30,
};

export const Spacing = {
  xs:  4,
  sm:  8,
  md:  16,
  lg:  24,
  xl:  32,
  xxl: 48,
};

export const Radius = {
  sm:  4,
  md:  8,
  lg:  12,
  xl:  16,
  pill:99,
};

export const FontFamily = {
  mono:    'Courier New',
  monoAlt: 'Menlo',
};

// ─── Terminal Theme Interface ────────────────────────────────────────────────

export interface TerminalTheme {
  id: string;
  name: string;
  bg: string;
  bgSecondary: string;
  bgElevated: string;
  bgCard: string;
  bgInput: string;
  text: string;
  textMuted: string;
  primary: string;
  secondary: string;
  error: string;
  warning: string;
  success: string;
  string: string;
  keyword: string;
  comment: string;
  number: string;
  border: string;
  // Extra
  bgCard2?: string;
}

export const TERMINAL_THEMES: TerminalTheme[] = [
  {
    id: 'uoc',
    name: 'UOC Default',
    bg:          '#0a0d12',
    bgSecondary: '#0f1319',
    bgElevated:  '#1a2030',
    bgCard:      '#131820',
    bgInput:     '#0d1117',
    text:        '#e8f0fe',
    textMuted:   '#445566',
    primary:     '#00ff88',
    secondary:   '#00d4ff',
    error:       '#ff4444',
    warning:     '#ffaa00',
    success:     '#00ff88',
    string:      '#a8ff78',
    keyword:     '#00d4ff',
    comment:     '#445566',
    number:      '#ff9f43',
    border:      '#1e2a38',
  },
  {
    id: 'dracula',
    name: 'Dracula',
    bg:          '#282a36',
    bgSecondary: '#21222c',
    bgElevated:  '#343746',
    bgCard:      '#2d2f3f',
    bgInput:     '#191a26',
    text:        '#f8f8f2',
    textMuted:   '#6272a4',
    primary:     '#50fa7b',
    secondary:   '#8be9fd',
    error:       '#ff5555',
    warning:     '#ffb86c',
    success:     '#50fa7b',
    string:      '#f1fa8c',
    keyword:     '#ff79c6',
    comment:     '#6272a4',
    number:      '#bd93f9',
    border:      '#44475a',
  },
  {
    id: 'monokai',
    name: 'Monokai',
    bg:          '#272822',
    bgSecondary: '#1e1f1c',
    bgElevated:  '#3e3d32',
    bgCard:      '#32322b',
    bgInput:     '#1a1b18',
    text:        '#f8f8f2',
    textMuted:   '#75715e',
    primary:     '#a6e22e',
    secondary:   '#66d9e8',
    error:       '#f92672',
    warning:     '#fd971f',
    success:     '#a6e22e',
    string:      '#e6db74',
    keyword:     '#f92672',
    comment:     '#75715e',
    number:      '#ae81ff',
    border:      '#3e3d32',
  },
  {
    id: 'nord',
    name: 'Nord',
    bg:          '#2e3440',
    bgSecondary: '#242933',
    bgElevated:  '#3b4252',
    bgCard:      '#313744',
    bgInput:     '#1e2228',
    text:        '#eceff4',
    textMuted:   '#4c566a',
    primary:     '#a3be8c',
    secondary:   '#88c0d0',
    error:       '#bf616a',
    warning:     '#ebcb8b',
    success:     '#a3be8c',
    string:      '#a3be8c',
    keyword:     '#81a1c1',
    comment:     '#4c566a',
    number:      '#b48ead',
    border:      '#3b4252',
  },
  {
    id: 'solarized',
    name: 'Solarized Dark',
    bg:          '#002b36',
    bgSecondary: '#073642',
    bgElevated:  '#094656',
    bgCard:      '#053d4a',
    bgInput:     '#001f28',
    text:        '#839496',
    textMuted:   '#586e75',
    primary:     '#859900',
    secondary:   '#2aa198',
    error:       '#dc322f',
    warning:     '#b58900',
    success:     '#859900',
    string:      '#2aa198',
    keyword:     '#268bd2',
    comment:     '#586e75',
    number:      '#d33682',
    border:      '#073642',
  },
  {
    id: 'onedark',
    name: 'One Dark',
    bg:          '#282c34',
    bgSecondary: '#21252b',
    bgElevated:  '#2c313c',
    bgCard:      '#2a2f3a',
    bgInput:     '#1c2028',
    text:        '#abb2bf',
    textMuted:   '#5c6370',
    primary:     '#98c379',
    secondary:   '#61afef',
    error:       '#e06c75',
    warning:     '#e5c07b',
    success:     '#98c379',
    string:      '#98c379',
    keyword:     '#c678dd',
    comment:     '#5c6370',
    number:      '#d19a66',
    border:      '#3e4451',
  },
  {
    id: 'gruvbox',
    name: 'Gruvbox Dark',
    bg:          '#282828',
    bgSecondary: '#1d2021',
    bgElevated:  '#3c3836',
    bgCard:      '#32302f',
    bgInput:     '#1c1c1c',
    text:        '#ebdbb2',
    textMuted:   '#665c54',
    primary:     '#b8bb26',
    secondary:   '#83a598',
    error:       '#fb4934',
    warning:     '#fabd2f',
    success:     '#b8bb26',
    string:      '#b8bb26',
    keyword:     '#fb4934',
    comment:     '#928374',
    number:      '#d3869b',
    border:      '#504945',
  },
  {
    id: 'synthwave',
    name: 'Synthwave 84',
    bg:          '#1a1a2e',
    bgSecondary: '#16213e',
    bgElevated:  '#0f3460',
    bgCard:      '#1e2547',
    bgInput:     '#12102a',
    text:        '#e2d9f3',
    textMuted:   '#6655aa',
    primary:     '#f72585',
    secondary:   '#4cc9f0',
    error:       '#f72585',
    warning:     '#ffd60a',
    success:     '#52b788',
    string:      '#7209b7',
    keyword:     '#4cc9f0',
    comment:     '#6655aa',
    number:      '#ffd60a',
    border:      '#0f3460',
  },
  {
    id: 'catppuccin',
    name: 'Catppuccin Mocha',
    bg:          '#1e1e2e',
    bgSecondary: '#181825',
    bgElevated:  '#313244',
    bgCard:      '#262637',
    bgInput:     '#11111b',
    text:        '#cdd6f4',
    textMuted:   '#585b70',
    primary:     '#a6e3a1',
    secondary:   '#89dceb',
    error:       '#f38ba8',
    warning:     '#f9e2af',
    success:     '#a6e3a1',
    string:      '#a6e3a1',
    keyword:     '#cba6f7',
    comment:     '#585b70',
    number:      '#fab387',
    border:      '#313244',
  },
  {
    id: 'tokyonight',
    name: 'Tokyo Night',
    bg:          '#1a1b26',
    bgSecondary: '#16161e',
    bgElevated:  '#24283b',
    bgCard:      '#1f2335',
    bgInput:     '#13141f',
    text:        '#a9b1d6',
    textMuted:   '#565f89',
    primary:     '#9ece6a',
    secondary:   '#7dcfff',
    error:       '#f7768e',
    warning:     '#e0af68',
    success:     '#9ece6a',
    string:      '#9ece6a',
    keyword:     '#7aa2f7',
    comment:     '#565f89',
    number:      '#ff9e64',
    border:      '#24283b',
  },
  {
    id: 'palenight',
    name: 'Palenight',
    bg:          '#292d3e',
    bgSecondary: '#212132',
    bgElevated:  '#343a50',
    bgCard:      '#303446',
    bgInput:     '#1c1f2b',
    text:        '#d0d0d0',
    textMuted:   '#676e95',
    primary:     '#c3e88d',
    secondary:   '#89ddff',
    error:       '#f07178',
    warning:     '#ffcb6b',
    success:     '#c3e88d',
    string:      '#c3e88d',
    keyword:     '#c792ea',
    comment:     '#676e95',
    number:      '#f78c6c',
    border:      '#3c435e',
  },
  {
    id: 'solarized_light',
    name: 'Solarized Light',
    bg:          '#fdf6e3',
    bgSecondary: '#eee8d5',
    bgElevated:  '#e8e0cc',
    bgCard:      '#f4eedd',
    bgInput:     '#fdf6e3',
    text:        '#657b83',
    textMuted:   '#93a1a1',
    primary:     '#859900',
    secondary:   '#2aa198',
    error:       '#dc322f',
    warning:     '#b58900',
    success:     '#859900',
    string:      '#2aa198',
    keyword:     '#268bd2',
    comment:     '#93a1a1',
    number:      '#d33682',
    border:      '#d3cdb8',
  },
];

// ─── Terminal Emulator Themes (for CLI tab) ───────────────────────────────────

export const EMULATOR_THEMES = [
  { id: 'iterm2',     name: 'iTerm2 Default',   bg: '#000000', fg: '#efefef', cursor: '#ffffff', selection: '#414141' },
  { id: 'wezterm',    name: 'WezTerm Dark',      bg: '#121212', fg: '#c0c0c0', cursor: '#00ff88', selection: '#2d4f67' },
  { id: 'alacritty',  name: 'Alacritty Default', bg: '#1e1e2e', fg: '#cdd6f4', cursor: '#f5e0dc', selection: '#585b70' },
  { id: 'ghostty',    name: 'Ghostty Dark',      bg: '#131313', fg: '#dddddd', cursor: '#ffffff', selection: '#264f78' },
  { id: 'xfce4',      name: 'XFCE4 Terminal',    bg: '#121212', fg: '#d3d7cf', cursor: '#00ff00', selection: '#2e3436' },
  { id: 'gnome',      name: 'GNOME Terminal',    bg: '#171421', fg: '#d0cfcc', cursor: '#ffffff', selection: '#554466' },
  { id: 'konsole',    name: 'Konsole Breeze',    bg: '#1b1e20', fg: '#fcfcfc', cursor: '#fcfcfc', selection: '#2980b9' },
  { id: 'kitty',      name: 'Kitty Dark',        bg: '#000000', fg: '#dddddd', cursor: '#dddddd', selection: '#555555' },
];

// ─── Font Families ────────────────────────────────────────────────────────────

export const FONT_FAMILIES = [
  { id: 'Courier New',          label: 'Courier New',        category: 'Monospace' },
  { id: 'monospace',            label: 'System Mono',        category: 'Monospace' },
  { id: 'Menlo',                label: 'Menlo',              category: 'Monospace' },
  { id: 'Monaco',               label: 'Monaco',             category: 'Monospace' },
  { id: 'Consolas',             label: 'Consolas',           category: 'Monospace' },
  { id: 'Lucida Console',       label: 'Lucida Console',     category: 'Monospace' },
  { id: 'Inconsolata',          label: 'Inconsolata',        category: 'Monospace' },
  { id: 'Fira Code',            label: 'Fira Code',          category: 'Ligature' },
  { id: 'JetBrains Mono',       label: 'JetBrains Mono',     category: 'Ligature' },
  { id: 'Hack',                 label: 'Hack',               category: 'Ligature' },
  { id: 'Source Code Pro',      label: 'Source Code Pro',    category: 'Ligature' },
  { id: 'Cascadia Code',        label: 'Cascadia Code',      category: 'Ligature' },
  { id: 'Ubuntu Mono',          label: 'Ubuntu Mono',        category: 'System' },
  { id: 'DejaVu Sans Mono',     label: 'DejaVu Sans Mono',   category: 'System' },
  { id: 'Noto Mono',            label: 'Noto Mono',          category: 'System' },
  { id: 'Space Mono',           label: 'Space Mono',         category: 'System' },
  { id: 'IBM Plex Mono',        label: 'IBM Plex Mono',      category: 'System' },
  { id: 'PT Mono',              label: 'PT Mono',            category: 'System' },
  { id: 'Anonymous Pro',        label: 'Anonymous Pro',      category: 'System' },
  { id: 'Roboto Mono',          label: 'Roboto Mono',        category: 'System' },
];

export const FONT_SIZES = [8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 20, 22, 24];

// ─── Line Heights ─────────────────────────────────────────────────────────────
export const LINE_HEIGHTS = [1.0, 1.2, 1.4, 1.5, 1.6, 1.8, 2.0];

// ─── Cursor Styles ────────────────────────────────────────────────────────────
export const CURSOR_STYLES = ['block', 'underline', 'beam'];
