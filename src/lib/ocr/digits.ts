/**
 * Each digit is represented as a tuple of three 3-character strings:
 *   [top row, middle row, bottom row]
 *
 * Keeping them stacked like this makes the map human-readable and aligns
 * with the spec's recommendation.
 */
export type Glyph = [string, string, string];

export const DIGIT_GLYPHS: Record<string, Glyph> = {
    "0": [
        " _ ",
        "| |",
        "|_|",
    ],
    "1": [
        "   ",
        "  |",
        "  |",
    ],
    "2": [
        " _ ",
        " _|",
        "|_ ",
    ],
    "3": [
        " _ ",
        " _|",
        " _|",
    ],
    "4": [
        "   ",
        "|_|",
        "  |",
    ],
    "5": [
        " _ ",
        "|_ ",
        " _|",
    ],
    "6": [
        " _ ",
        "|_ ",
        "|_|",
    ],
    "7": [
        " _ ",
        "  |",
        "  |",
    ],
    "8": [
        " _ ",
        "|_|",
        "|_|",
    ],
    "9": [
        " _ ",
        "|_|",
        " _|",
    ],
    "A": [
        " _ ",
        "|_|",
        "| |",
    ],
    "B": [
        " _ ",
        "|_\\",
        "|_/",
    ],
    "C": [
        " _ ",
        "|  ",
        "|_ ",
    ],
    "D": [
        " _ ",
        "| \\",
        "|_/",
    ],
    "E": [
        " _ ",
        "|_ ",
        "|_ ",
    ],
    "F": [
        " _ ",
        "|_ ",
        "|  ",
    ],
};

/**
 * Reverse lookup: glyph key → digit character.
 * The key is formed by joining all three rows with a pipe so it can be used
 * as a plain object/Map key.
 */
export const GLYPH_TO_DIGIT: Map<string, string> = new Map(
    Object.entries(DIGIT_GLYPHS).map(([digit, glyph]) => [glyphKey(glyph), digit])
);

export function glyphKey([top, mid, bot]: Glyph): string {
    return `${top}|${mid}|${bot}`;
}
