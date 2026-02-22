/**
 * Calculates the Bank OCR checksum for a 9-digit account number string.
 *
 * Formula (from spec):
 *   position names: d9 d8 d7 d6 d5 d4 d3 d2 d1   (d1 = rightmost digit)
 *   (d1 + 2·d2 + 3·d3 + … + 9·d9) mod 11 = 0
 *
 * Returns false immediately if the string contains any non-digit character
 * (e.g. '?') or is not exactly 9 characters long.
 */
export function isValidChecksum(account: string): boolean {
    if (account.length !== 9) return false;

    let sum = 0;
    for (let i = 0; i < 9; i++) {
        const ch = account[8 - i]; // d1 at index 8, d9 at index 0
        const digit = parseInt(ch, 16);
        if (isNaN(digit)) return false;   // '?' or any non-digit → invalid
        sum += (i + 1) * digit;           // weight is (i+1): 1 for d1 … 9 for d9
    }

    return sum % 11 === 0;
}
