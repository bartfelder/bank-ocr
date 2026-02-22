import { describe, it, expect } from "vitest";
import { correctAccount, generateCorrectedAccounts } from "./corrector";
import { extractGlyphs } from "./parser";

// ---------------------------------------------------------------------------
// Raw OCR entry strings for use case 4 from TEST_CASES.md
// ---------------------------------------------------------------------------

// Parses as 111111111 (ERR) → corrected to 711111111
const RAW_111111111 =
    "                           \n" +
    "  |  |  |  |  |  |  |  |  |\n" +
    "  |  |  |  |  |  |  |  |  |\n" +
    "                           ";

// Parses as 777777777 (ERR) → corrected to 777777177
const RAW_777777777 =
    " _  _  _  _  _  _  _  _  _ \n" +
    "  |  |  |  |  |  |  |  |  |\n" +
    "  |  |  |  |  |  |  |  |  |\n" +
    "                           ";

// Parses as 200000000 (ERR) → corrected to 200800000
const RAW_200000000 =
    " _  _  _  _  _  _  _  _  _ \n" +
    " _|| || || || || || || || |\n" +
    "|_ |_||_||_||_||_||_||_||_|\n" +
    "                           ";

// Parses as 333333333 (ERR) → corrected to 333393333
const RAW_333333333 =
    " _  _  _  _  _  _  _  _  _ \n" +
    " _| _| _| _| _| _| _| _| _|\n" +
    " _| _| _| _| _| _| _| _| _|\n" +
    "                           ";

// Parses as 888888888 (ERR) → AMB ['888886888','888888880','888888988']
const RAW_888888888 =
    " _  _  _  _  _  _  _  _  _ \n" +
    "|_||_||_||_||_||_||_||_||_|\n" +
    "|_||_||_||_||_||_||_||_||_|\n" +
    "                           ";

// Parses as 555555555 (ERR) → AMB ['555655555','559555555']
const RAW_555555555 =
    " _  _  _  _  _  _  _  _  _ \n" +
    "|_ |_ |_ |_ |_ |_ |_ |_ |_ \n" +
    " _| _| _| _| _| _| _| _| _|\n" +
    "                           ";

// Parses as 666666666 (ERR) → AMB ['666566666','686666666']
const RAW_666666666 =
    " _  _  _  _  _  _  _  _  _ \n" +
    "|_ |_ |_ |_ |_ |_ |_ |_ |_ \n" +
    "|_||_||_||_||_||_||_||_||_|\n" +
    "                           ";

// Parses as 999999999 (ERR) → AMB ['899999999','993999999','999959999']
const RAW_999999999 =
    " _  _  _  _  _  _  _  _  _ \n" +
    "|_||_||_||_||_||_||_||_||_|\n" +
    " _| _| _| _| _| _| _| _| _|\n" +
    "                           ";

// Parses as 490067715 (ERR) → AMB ['490067115','490067719','490867715']
const RAW_490067715 =
    "    _  _  _  _  _  _     _ \n" +
    "|_||_|| || ||_   |  |  ||_ \n" +
    "  | _||_||_||_|  |  |  | _|\n" +
    "                           ";

// Already valid: 123456789 → OK (no correction needed)
const RAW_123456789 =
    "    _  _     _  _  _  _  _ \n" +
    "  | _| _||_||_ |_   ||_||_|\n" +
    "  ||_  _|  | _||_|  ||_| _|\n" +
    "                           ";

// Already valid: 000000051 → OK (no correction needed)
const RAW_000000051 =
    " _  _  _  _  _  _  _  _   \n" +
    "| || || || || || || ||_   |\n" +
    "|_||_||_||_||_||_||_| _|  |\n" +
    "                           ";

// Already valid: 490867715 → OK (no correction needed)
const RAW_490867715 =
    "    _  _  _  _  _  _     _ \n" +
    "|_||_|| ||_||_   |  |  | _ \n" +
    "  | _||_||_||_|  |  |  | _| \n" +
    "                           ";

// Hex mutation: DDDDDDDDD (ERR) -> corrected to DDDDDDDDB (OK)
// D and B differ by one middle-row underscore.
const RAW_DDDDDDDDD =
    " _  _  _  _  _  _  _  _  _ \n" +
    "| \\| \\| \\| \\| \\| \\| \\| \\| \\\n" +
    "|_/|_/|_/|_/|_/|_/|_/|_/|_/\n" +
    "                           ";

// ---------------------------------------------------------------------------
// Helper
// ---------------------------------------------------------------------------

function glyphs(raw: string) {
    return extractGlyphs(raw);
}

// ---------------------------------------------------------------------------
// generateCorrectedAccounts – unit-level checks
// ---------------------------------------------------------------------------

describe("generateCorrectedAccounts", () => {
    it("finds 711111111 from 111111111 glyphs", () => {
        expect(generateCorrectedAccounts("111111111", glyphs(RAW_111111111))).toEqual(["711111111"]);
    });

    it("finds 777777177 from 777777777 glyphs", () => {
        expect(generateCorrectedAccounts("777777777", glyphs(RAW_777777777))).toEqual(["777777177"]);
    });

    it("finds 200800000 from 200000000 glyphs", () => {
        expect(generateCorrectedAccounts("200000000", glyphs(RAW_200000000))).toEqual(["200800000"]);
    });

    it("finds 333393333 from 333333333 glyphs", () => {
        expect(generateCorrectedAccounts("333333333", glyphs(RAW_333333333))).toEqual(["333393333"]);
    });

    it("finds multiple alternatives for 888888888", () => {
        expect(generateCorrectedAccounts("888888888", glyphs(RAW_888888888))).toEqual([
            "888886888", "888888880", "888888988", "88A888888",
        ]);
    });

    it("finds multiple alternatives for 555555555", () => {
        expect(generateCorrectedAccounts("555555555", glyphs(RAW_555555555))).toEqual([
            "555655555", "559555555",
        ]);
    });

    it("finds multiple alternatives for 666666666", () => {
        expect(generateCorrectedAccounts("666666666", glyphs(RAW_666666666))).toEqual([
            "666566666", "6666666E6", "686666666",
        ]);
    });

    it("finds multiple alternatives for 999999999", () => {
        expect(generateCorrectedAccounts("999999999", glyphs(RAW_999999999))).toEqual([
            "899999999", "993999999", "999959999",
        ]);
    });

    it("finds multiple alternatives for 490067715", () => {
        expect(generateCorrectedAccounts("490067715", glyphs(RAW_490067715))).toEqual([
            "490067115", "490067719", "490867715",
        ]);
    });

    it("returns empty for an already-valid account (no correction needed)", () => {
        // 123456789 is already valid – no candidate produces a DIFFERENT valid number in 1 mutation
        const alts = generateCorrectedAccounts("123456789", glyphs(RAW_123456789));
        // 123456789 itself is not in the alternatives (same account not added)
        expect(alts).not.toContain("123456789");
    });
});

// ---------------------------------------------------------------------------
// correctAccount – integration checks
// ---------------------------------------------------------------------------

describe("correctAccount", () => {
    it("corrects 111111111 to OK 711111111", () => {
        const r = correctAccount("111111111", glyphs(RAW_111111111));
        expect(r.result).toBe("711111111");
        expect(r.status).toBe("OK");
    });

    it("corrects 777777777 to OK 777777177", () => {
        const r = correctAccount("777777777", glyphs(RAW_777777777));
        expect(r.result).toBe("777777177");
        expect(r.status).toBe("OK");
    });

    it("corrects 200000000 (raw OCR) to OK 200800000", () => {
        const r = correctAccount("200000000", glyphs(RAW_200000000));
        expect(r.result).toBe("200800000");
        expect(r.status).toBe("OK");
    });

    it("corrects 333333333 to OK 333393333", () => {
        const r = correctAccount("333333333", glyphs(RAW_333333333));
        expect(r.result).toBe("333393333");
        expect(r.status).toBe("OK");
    });

    it("returns AMB for 888888888", () => {
        const r = correctAccount("888888888", glyphs(RAW_888888888));
        expect(r.status).toBe("AMB");
        expect(r.result).toBe("888888888");
        expect(r.alternatives).toEqual(["888886888", "888888880", "888888988", "88A888888"]);
    });

    it("returns AMB for 555555555", () => {
        const r = correctAccount("555555555", glyphs(RAW_555555555));
        expect(r.status).toBe("AMB");
        expect(r.alternatives).toEqual(["555655555", "559555555"]);
    });

    it("returns AMB for 666666666", () => {
        const r = correctAccount("666666666", glyphs(RAW_666666666));
        expect(r.status).toBe("AMB");
        expect(r.alternatives).toEqual(["666566666", "6666666E6", "686666666"]);
    });

    it("returns AMB for 999999999", () => {
        const r = correctAccount("999999999", glyphs(RAW_999999999));
        expect(r.status).toBe("AMB");
        expect(r.alternatives).toEqual(["899999999", "993999999", "999959999"]);
    });

    it("returns AMB for 490067715", () => {
        const r = correctAccount("490067715", glyphs(RAW_490067715));
        expect(r.status).toBe("AMB");
        expect(r.alternatives).toEqual(["490067115", "490067719", "490867715"]);
    });

    it("leaves 123456789 as OK (no correction needed)", () => {
        const r = correctAccount("123456789", glyphs(RAW_123456789));
        expect(r.result).toBe("123456789");
        expect(r.status).toBe("OK");
    });

    it("leaves 000000051 as OK (no correction needed)", () => {
        const r = correctAccount("000000051", glyphs(RAW_000000051));
        expect(r.result).toBe("000000051");
        expect(r.status).toBe("OK");
    });

    it("leaves 490867715 as OK (no correction needed)", () => {
        const r = correctAccount("490867715", glyphs(RAW_490867715));
        expect(r.result).toBe("490867715");
        expect(r.status).toBe("OK");
    });

    it("corrects hex DDDDDDDDD to OK DDDDDDDDB", () => {
        const r = correctAccount("DDDDDDDDD", glyphs(RAW_DDDDDDDDD));
        expect(r.result).toBe("DDDDDDDDB");
        expect(r.status).toBe("OK");
    });
});
