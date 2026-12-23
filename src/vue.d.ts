import type { DefineComponent, FunctionalComponent, SVGAttributes } from 'vue';
import type { Defaults, IconData, IconInput, IconOptions, LogoData, LogoOptions } from './types';
export type { Defaults, IconData, IconInput, IconOptions, LogoData, LogoOptions } from './types';
type Svg = Omit<SVGAttributes, 'color' | 'strokeWidth' | 'mask'>;
export type IconProps = IconOptions & { icon: IconInput };
export type LogoProps = LogoOptions & { logo: LogoData };
export declare const Icon: DefineComponent<IconProps>;
export declare const Logo: DefineComponent<LogoProps>;
/** Size, stroke, colour and language for every icon inside. Can be nested. */
export declare const IconDefaults: DefineComponent<Defaults>;
/** Turns icon data into a component of its own: const Bot = component(AgentIcon). */
export declare function component(icon: IconInput | LogoData, weights?: { fill?: IconData; duotone?: IconData }): FunctionalComponent<Omit<IconOptions, 'strokeWidth'> & Svg & { strokeWidth?: number | string; absoluteStrokeWidth?: boolean; weight?: string; mirrored?: boolean }>;
export { localized } from './locale';
