import type { ComponentPropsWithoutRef, ForwardRefExoticComponent, ReactNode, RefAttributes } from 'react';
import type { Defaults, IconData, IconInput, IconOptions, LogoData, LogoOptions } from './types';
export type { Defaults, IconData, IconInput, IconOptions, LogoData, LogoOptions } from './types';
type Svg = Omit<ComponentPropsWithoutRef<'svg'>, 'color' | 'strokeWidth' | 'lang' | 'icon'>;
export interface IconProps extends IconOptions, Svg { icon: IconInput }
export interface LogoProps extends LogoOptions, Svg { logo: LogoData }
export declare const Icon: ForwardRefExoticComponent<IconProps & RefAttributes<SVGSVGElement>>;
export declare const Logo: ForwardRefExoticComponent<LogoProps & RefAttributes<SVGSVGElement>>;
/** Size, stroke, colour and language for every icon inside. Can be nested. */
export declare function IconDefaults(props: Defaults & { children?: ReactNode }): ReactNode;
/** Props of a component made with component(). It also takes the names Lucide, Phosphor, Remix and Tabler use. */
export interface ComponentProps extends Omit<IconOptions, 'strokeWidth'>, Omit<Svg, 'stroke'> {
  strokeWidth?: number | string; absoluteStrokeWidth?: boolean; title?: string; mirrored?: boolean; stroke?: number | string;
  weight?: 'thin' | 'light' | 'regular' | 'bold' | 'fill' | 'duotone';
}
/** Turns icon data into a component of its own: const Bot = component(AgentIcon). */
export declare function component(icon: IconInput, weights?: { fill?: IconData; duotone?: IconData }): ForwardRefExoticComponent<ComponentProps & RefAttributes<SVGSVGElement>>;
export declare function component(logo: LogoData): ForwardRefExoticComponent<Omit<LogoProps, 'logo'> & RefAttributes<SVGSVGElement>>;
export { localized } from './locale';
