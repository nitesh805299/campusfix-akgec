/**
 * CampusFix Brand & Theme Token Configuration
 * -------------------------------------------
 * The exact brand color palette can be updated here and in src/index.css
 * under `:root` and `.dark` without touching component files.
 *
 * Values are RGB triplets so Tailwind CSS opacity modifiers (e.g. bg-brand-primary/20)
 * work seamlessly across both Light and Dark modes.
 */
export const BRAND_THEME_CONFIG = {
  brandName: 'CampusFix',
  tagline: 'AKGEC Campus Maintenance & Grievance Desk',
  defaultMode: 'dark',
  storageKey: 'campusfix_theme_mode',
  paletteNote:
    'Default palette uses AKGEC-inspired Crimson & Slate tokens. Update CSS variables in src/index.css to apply the final brand colors.',
  light: {
    brandPrimary: '158 27 50',
    brandPrimaryHover: '128 20 39',
    brandSecondary: '30 41 59',
    brandAccent: '217 119 6',
    surfaceBase: '248 250 252',
    surfaceElevated: '255 255 255',
    surfaceMuted: '241 245 249',
    inkPrimary: '15 23 42',
    inkSecondary: '71 85 105',
    inkMuted: '100 116 139',
  },
  dark: {
    brandPrimary: '225 49 78',
    brandPrimaryHover: '244 63 94',
    brandSecondary: '148 163 184',
    brandAccent: '245 158 11',
    surfaceBase: '9 13 22',
    surfaceElevated: '17 24 39',
    surfaceMuted: '30 41 59',
    inkPrimary: '248 250 252',
    inkSecondary: '203 213 225',
    inkMuted: '148 163 184',
  },
};
