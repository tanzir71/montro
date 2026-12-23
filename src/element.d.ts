import type { IconInput, LogoData } from './types';
export type { IconData, IconInput, LogoData } from './types';
/** Makes icons and logos available to <montro-icon name="...">. Logos are named "logo:claude", diagrams "diagram:rag", pieces "piece:car". */
export declare function register(...items: (IconInput | LogoData)[]): void;
export declare function register(items: (IconInput | LogoData)[]): void;
export declare class MontroIcon extends HTMLElement { icon: IconInput | LogoData | undefined; render(): void }
declare global { interface HTMLElementTagNameMap { 'montro-icon': MontroIcon } }
