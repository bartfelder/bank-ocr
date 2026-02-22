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
 * Parse a single 4-line OCR entry into a 9-character account number string.
 * Each digit occupies columns [i*3 .. i*3+2] across the first 3 lines.
 * The 4th line is blank and ignored.
 *
 * Unknown glyphs are represented as "?".
 */
export function parseEntry(entry: string): string {
    // Normalise line endings and split into lines
    const lines = entry.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");

    // We need at least 3 data lines; tolerate a trailing blank 4th line
    const [top = "", mid = "", bot = ""] = lines;

    let result = "";
    for (let i = 0; i < DIGIT_COUNT; i++) {
        const col = i * DIGIT_WIDTH;
        const topSlice = top.slice(col, col + DIGIT_WIDTH).padEnd(DIGIT_WIDTH);
        const midSlice = mid.slice(col, col + DIGIT_WIDTH).padEnd(DIGIT_WIDTH);
        const botSlice = bot.slice(col, col + DIGIT_WIDTH).padEnd(DIGIT_WIDTH);
        result += parseGlyph(topSlice, midSlice, botSlice);
    }
    return result;
}

/**
 * Parse a full OCR file (as a string) into an array of account number strings.
 * Entries are separated by blank lines; each entry is 4 lines tall.
 */
export function parseFile(content: string): string[] {
    if (!content.trim()) return [];

    // Normalise line endings
    const normalised = content.replace(/\r\n/g, "\n").replace(/\r/g, "\n");

    // Split into chunks of ENTRY_LINES lines
    const lines = normalised.split("\n");
    const results: string[] = [];

    for (let i = 0; i + ENTRY_LINES <= lines.length; i += ENTRY_LINES) {
        const chunk = lines.slice(i, i + ENTRY_LINES).join("\n");
        // Skip entirely empty/whitespace chunks
        if (chunk.trim()) {
            results.push(parseEntry(chunk));
        }
    }

    return results;
}
