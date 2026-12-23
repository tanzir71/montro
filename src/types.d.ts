export type { IconData, IconLayer } from '../dist/types';
export type { LogoData } from '../dist/logos';
import type { IconData } from '../dist/types';
export interface LocalizedIcon { readonly icon: IconData; readonly byLang: Readonly<Record<string, IconData>> }
export type IconInput = IconData | LocalizedIcon;
export interface Defaults {
  /** Pixels as a number, or any CSS length as a string. Default 24, 32 for a piece and 96 for a diagram. */ size?: number | string;
  /** Line, duotone and two tone only. Bulk and solid ignore it. Default 1.5. */ strokeWidth?: number;
  /** Keeps the line at strokeWidth on screen, whatever the size. */ absoluteStroke?: boolean;
  /** Default currentColor. */ color?: string;
  /** Diagrams only: the colour of the part where the work is now. Default is the same as color. */ accent?: string;
  /** Picks a version of a localized icon, for example "bn" or "ar-EG". */ lang?: string;
}
export interface IconOptions extends Defaults {
  /** Turns the drawing clockwise, in degrees. Pieces are drawn facing up, which is 0. */ heading?: number;
  /** Pieces only: the soft shadow on the ground. On unless you turn it off. */ shadow?: boolean;
  /** Pieces only: soft greys instead of colour, so the pieces that need attention stand out. Use "dark" on a dark screen. */ quiet?: boolean | 'dark';
  /** Names the icon for screen readers. Without it the icon is hidden from them. */ label?: string;
  /** true always flips, false never flips. Leave it out to follow @tanziro/montro/rtl.css. */ mirror?: boolean;
}
export interface LogoOptions {
  size?: number | string;
  /** "brand" uses the owner's colour. Default currentColor. */ color?: 'brand' | (string & {});
  /** A quiet rounded frame around the logo. A string sets its background. */ tile?: boolean | string;
  /** Default is the logo's own name. An empty string hides it from screen readers. */ label?: string;
}
