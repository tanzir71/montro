import type { IconInput, IconOptions, LogoData, LogoOptions } from './types';
export type { IconData, IconInput, IconOptions, LogoData, LogoOptions } from './types';
type Extra = { attributes?: Record<string, string | number> };
/** An icon or a logo as an SVG string. */
export declare function toSvg(icon: IconInput, options?: IconOptions & Extra): string;
export declare function toSvg(logo: LogoData, options?: LogoOptions & Extra): string;
/** The same, ready for an img src or a CSS url(). */
export declare function toDataUri(icon: IconInput, options?: IconOptions & Extra): string;
export declare function toDataUri(logo: LogoData, options?: LogoOptions & Extra): string;
