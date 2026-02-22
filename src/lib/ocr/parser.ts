import { glyphKey, GLYPH_TO_DIGIT, type Glyph } from "./digits";

const ENTRY_LINES = 4;
const DIGIT_WIDTH = 3;
const DIGIT_COUNT = 9;

/**
 * Parse a single 3×3 glyph cell into a digit character.
 * Returns "?" if the glyph is not recognised.
 */
export function parseGlyph(top: string, mid: string, bot: string): string {
    const key = glyphKey([top, mid, bot] as Glyph);
    return GLYPH_TO_DIGIT.get(key) ?? "?";
}

/**
 * Slice a 4-line entry into 9 raw Glyph tuples without decoding them.
 * Used by the corrector to mutate individual character positions.
 */
export function extractGlyphs(entry: string): Glyph[] {
    const lines = entry.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
    const [top = "", mid = "", bot = ""] = lines;
    const glyphs: Glyph[] = [];
    for (let i = 0; i < DIGIT_COUNT; i++) {
        const col = i * DIGIT_WIDTH;
        glyphs.push([
            top.slice(col, col + DIGIT_WIDTH).padEnd(DIGIT_WIDTH),
            mid.slice(col, col + DIGIT_WIDTH).padEnd(DIGIT_WIDTH),
            bot.slice(col, col + DIGIT_WIDTH).padEnd(DIGIT_WIDTH),
        ]);
    }
    return glyphs;
}

/**
 * Parse a single 4-line OCR entry into a 9-character account number string.
 * Each digit occupies columns [i*3 .. i*3+2] across the first 3 lines.
 * The 4th line is blank and ignored.
 *
 * Unknown glyphs are represented as "?".
 */
export function parseEntry(entry: string): string {
    const glyphs = extractGlyphs(entry);
    return glyphs.map(([t, m, b]) => parseGlyph(t, m, b)).join("");
}

/** A parsed OCR entry carrying both the account string and the raw glyphs. */
export type ParsedEntry = { account: string; glyphs: Glyph[] };

/**
 * Parse a full OCR file (as a string) into an array of ParsedEntry objects.
 * Entries are separated by blank lines; each entry is 4 lines tall.
 */
export function parseFile(content: string): ParsedEntry[] {
    if (!content.trim()) return [];

    const normalised = content.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    const lines = normalised.split("\n");
    const results: ParsedEntry[] = [];

    for (let i = 0; i + ENTRY_LINES <= lines.length; i += ENTRY_LINES) {
        const chunk = lines.slice(i, i + ENTRY_LINES).join("\n");
        if (chunk.trim()) {
            results.push({
                account: parseEntry(chunk),
                glyphs: extractGlyphs(chunk),
            });
        }
    }

    return results;
}
