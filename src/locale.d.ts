import type { IconData, IconInput, LocalizedIcon } from './types';
/** An icon that changes with the language: localized(BoldIcon, { bn: BoldIcon_bn }) */
export declare function localized(icon: IconData, byLang: Record<string, IconData>): LocalizedIcon;
export declare function resolve(icon: IconInput, lang?: string): IconData;
