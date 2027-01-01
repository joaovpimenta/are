import type { CSSProperties } from 'react';

export type AreTheme = {
  background: string;
  surface: string;
  surfaceRaised: string;
  text: string;
  muted: string;
  accent: string;
  accentSoft: string;
  success: string;
  danger: string;
  warning: string;
  metal: string;
  metalDark: string;
  metalLight: string;
  ink: string;
  glow: string;
};

export const defaultTheme: AreTheme = {
  background: '#092620', surface: '#164339', surfaceRaised: '#326457',
  text: '#fff3d2', muted: '#e5cfa4', accent: '#f6ce81', accentSoft: '#763023',
  success: '#92e8be', danger: '#ff9381', warning: '#f6c773',
  metal: '#ca9146', metalDark: '#613b21', metalLight: '#ffe5a2',
  ink: '#102525', glow: '#ffdc94',
};

export const amberTheme: AreTheme = {
  ...defaultTheme,
  background: '#29170e', surface: '#582b1a', surfaceRaised: '#864721',
  accent: '#ffd289', accentSoft: '#195046', glow: '#ffc466',
  ink: '#281710', metal: '#e29b53', metalDark: '#70472c',
};

export const paper = {
  '--print-paper': '#f9dfab', '--print-light': '#ffefcb', '--print-edge': '#db973c57',
  '--print-rule': '#966030', '--print-ink': '#332015', '--print-wine': '#79212a',
  '--print-success': '#125039', '--print-disabled': '#5c5749',
} as const;

export type ThreeTheme = {
  housing: string;
  housingRaised: string;
  face: string;
  label: string;
  accent: string;
  accentSoft: string;
  success: string;
  danger: string;
  warning: string;
  metal: string;
  metalDark: string;
  metalLight: string;
  glow: string;
};

export function toThreeTheme(theme: AreTheme): ThreeTheme {
  return {
    housing: theme.surface,
    housingRaised: theme.surfaceRaised,
    face: theme.ink,
    label: theme.text,
    accent: theme.accent,
    accentSoft: theme.accentSoft,
    success: theme.success,
    danger: theme.danger,
    warning: theme.warning,
    metal: theme.metal,
    metalDark: theme.metalDark,
    metalLight: theme.metalLight,
    glow: theme.glow,
  };
}

export function toObjectThemeStyle(theme: AreTheme): CSSProperties {
  return {
    ...paper,
    '--print-desk': theme.background,
    '--object-accent': theme.accent,
    '--object-accent-soft': theme.accentSoft,
    '--object-surface': theme.surface,
    '--object-surface-raised': theme.surfaceRaised,
    '--object-text': theme.text,
    '--object-muted': theme.muted,
    '--object-success': theme.success,
    '--object-danger': theme.danger,
    '--object-warning': theme.warning,
    '--object-metal': theme.metal,
  } as CSSProperties;
}

export function toLabThemeStyle(theme: AreTheme): CSSProperties {
  return {
    '--are-bg': theme.background,
    '--are-surface': theme.surface,
    '--are-surface-raised': theme.surfaceRaised,
    '--are-text': theme.text,
    '--are-muted': theme.muted,
    '--are-accent': theme.accent,
    '--are-accent-soft': theme.accentSoft,
    '--are-success': theme.success,
    '--are-danger': theme.danger,
    '--are-warning': theme.warning,
  } as CSSProperties;
}
