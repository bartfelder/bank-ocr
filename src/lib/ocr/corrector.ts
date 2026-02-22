import { type Glyph, GLYPH_TO_DIGIT, glyphKey } from "./digits";
import { isValidChecksum } from "./checksum";
import { getStatus, type AccountStatus } from "./status";

export type CorrectionResult = {
    result: string;
    status: AccountStatus;
    alternatives?: string[];
};

/**
 * Returns the possible replacement characters when adding or removing
 * exactly one pipe or underscore from a single character position.
 *
 * Rules:
 *   ' ' → ['|', '_']   (add a pipe or underscore)
 *   '|' → [' ']        (remove the pipe)
 *   '_' → [' ']        (remove the underscore)
 */
function getCharMutations(ch: string): string[] {
    if (ch === " ") return ["|", "_", "\\", "/"];
    if (ch === "|" || ch === "_" || ch === "\\" || ch === "/") return [" "];
    return [];
}

/**
 * Given a raw glyph, returns all digit characters reachable by exactly one
 * character mutation (add or remove one pipe/underscore).
 */
function getGlyphAlternatives(glyph: Glyph): string[] {
    const [top, mid, bot] = glyph;
    const rows = [top, mid, bot];
    const digits: string[] = [];

    for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 3; col++) {
            const original = rows[row][col];
            for (const replacement of getCharMutations(original)) {
                // Build a mutated copy of the 3 rows
                const mutated = rows.map((r, ri) =>
                    ri === row ? r.slice(0, col) + replacement + r.slice(col + 1) : r
                ) as [string, string, string];

                const digit = GLYPH_TO_DIGIT.get(glyphKey(mutated));
                if (digit !== undefined) {
                    digits.push(digit);
                }
            }
        }
    }

    return digits;
}

/**
 * Generates all 9-digit account strings reachable from the given account
 * by mutating exactly one character in exactly one digit glyph, filtering
 * to those that have a valid checksum.
 *
 * Results are sorted and deduplicated.
 */
export function generateCorrectedAccounts(
    account: string,
    glyphs: Glyph[]
): string[] {
    const valid = new Set<string>();

    for (let pos = 0; pos < 9; pos++) {
        const alternatives = getGlyphAlternatives(glyphs[pos]);
        for (const alt of alternatives) {
            // Don't include mutations that produce the same digit (no-op)
            if (alt === account[pos]) continue;
            const candidate =
                account.slice(0, pos) + alt + account.slice(pos + 1);
            if (isValidChecksum(candidate)) {
                valid.add(candidate);
            }
        }
    }

    return [...valid].sort();
}

/**
 * Attempts to correct an ERR or ILL account number.
 *
 * - Already OK → returned as-is
 * - One valid alternative → status OK with the corrected number
 * - Multiple alternatives  → status AMB with original number + alternatives list
 * - No valid alternatives  → status ILL
 */
export function correctAccount(
    account: string,
    glyphs: Glyph[]
): CorrectionResult {
    const baseStatus = getStatus(account);

    // OK accounts need no correction
    if (baseStatus === "OK") {
        return { result: account, status: "OK" };
    }

    const alternatives = generateCorrectedAccounts(account, glyphs);

    if (alternatives.length === 1) {
        return { result: alternatives[0], status: "OK" };
    }

    if (alternatives.length > 1) {
        return { result: account, status: "AMB", alternatives };
    }

    // No valid alternative found
    return { result: account, status: "ILL" };
}
