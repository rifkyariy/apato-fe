/**
 * Design preview switch. Off (default) = what a new user sees: empty states wherever the API has no data yet.
 * On (`NEXT_PUBLIC_SAMPLE_DATA=1` in .env.local) = the Apato design's sample numbers, badged "Data contoh".
 */
export const SAMPLE = process.env.NEXT_PUBLIC_SAMPLE_DATA === '1';

export const sample = <T>(data: readonly T[]): T[] => (SAMPLE ? [...data] : []);
