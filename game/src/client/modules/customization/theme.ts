// Missing from the installed typings.
declare function GetExternalKvpString(resource: string, key: string): string | null;

const exp = (global as any).exports;

interface Theme {
  mode?: 'dark' | 'light';
  accent?: string;
  radius?: number;
  blur?: number;
  speed?: number;
  /** Whether ox_lib has a theme window that can be opened. */
  hasSelector?: boolean;
}

function hasSelector(): boolean {
  try {
    return Boolean(exp.ox_lib.getTheme());
  } catch {
    return false;
  }
}

/** The player's theme, read straight from where ox_lib saves it, so that both interfaces look the same. */
function getSavedTheme(): Theme {
  try {
    const saved = JSON.parse(GetExternalKvpString('ox_lib', 'ox_theme') || '{}');

    return saved && typeof saved === 'object' ? saved : {};
  } catch {
    return {};
  }
}

export function getTheme(theme: Theme = getSavedTheme()): Theme {
  return {
    ...theme,
    accent: theme.accent || GetConvar('ox:primaryColor', 'blue'),
    hasSelector: hasSelector(),
  };
}

export function registerTheme(): void {
  // Sent when the theme is saved, and also while the player is trying one out.
  on('ox_lib:themeChanged', (theme: Theme) => {
    SendNuiMessage(JSON.stringify({ type: 'appearance_theme', payload: getTheme(theme) }));
  });

  RegisterNuiCallbackType('appearance_open_theme');

  on('__cfx_nui:appearance_open_theme', (_: any, cb: (arg: any) => void): void => {
    cb({});

    try {
      exp.ox_lib.openThemeSettings();
    } catch {
      // ox_lib was stopped while the editor was open.
    }
  });
}
