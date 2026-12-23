import type { IconInput, IconOptions } from './types';
/** Any MapLibre GL or Mapbox GL map. */
export interface PieceMap { hasImage(id: string): boolean; addImage(id: string, image: ImageData, options?: { pixelRatio?: number }): unknown }
/** A piece, an icon or a diagram as pixels, for maps and canvas libraries. ratio is the pixel density, 1 unless you set it. */
export declare function toImageData(input: IconInput, options?: Omit<IconOptions, 'size'> & { size?: number; ratio?: number }): Promise<ImageData>;
/** Adds each piece to the map under the name you give it. Use [piece, options] to change its colour. */
export declare function addPieces(map: PieceMap, pieces: Record<string, IconInput | [IconInput, IconOptions]>, options?: { /** Pixels on the map. Default 40. */ size?: number; ratio?: number }): Promise<void>;
