import type { Component, Snippet } from 'svelte'; import type { SVGAttributes } from 'svelte/elements';
import type { Defaults, IconInput, IconOptions, LogoData, LogoOptions } from '../types';
export type { Defaults, IconData, IconInput, IconOptions, LogoData, LogoOptions } from '../types';
type Svg = Omit<SVGAttributes<SVGSVGElement>, 'color' | 'lang' | 'children'>;
export declare const Icon: Component<IconOptions & Svg & { icon: IconInput; children?: Snippet }>;
export declare const Logo: Component<LogoOptions & Svg & { logo: LogoData }>;
/** Size, stroke, colour and language for every icon inside. Can be nested. */
export declare const IconDefaults: Component<Defaults & { children?: Snippet }>;
export { localized } from '../locale';
