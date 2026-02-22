import { describe, it, expect } from "vitest";
import { parseGlyph, parseEntry, parseFile } from "./parser";

// ---------------------------------------------------------------------------
// Glyph definitions (copied from TEST_CASES.md, kept readable per spec clues)
// ---------------------------------------------------------------------------

const ZERO =
    " _  _  _  _  _  _  _  _  _ \n" +
    "| || || || || || || || || |\n" +
    "|_||_||_||_||_||_||_||_||_|\n" +
    "                           ";

const ONE =
    "                           \n" +
    "  |  |  |  |  |  |  |  |  |\n" +
    "  |  |  |  |  |  |  |  |  |\n" +
    "                           ";

const TWO =
    " _  _  _  _  _  _  _  _  _ \n" +
    " _| _| _| _| _| _| _| _| _|\n" +
    "|_ |_ |_ |_ |_ |_ |_ |_ |_ \n" +
    "                           ";

const THREE =
    " _  _  _  _  _  _  _  _  _ \n" +
    " _| _| _| _| _| _| _| _| _|\n" +
    " _| _| _| _| _| _| _| _| _|\n" +
    "                           ";

const FOUR =
    "                           \n" +
    "|_||_||_||_||_||_||_||_||_|\n" +
    "  |  |  |  |  |  |  |  |  |\n" +
    "                           ";

const FIVE =
    " _  _  _  _  _  _  _  _  _ \n" +
    "|_ |_ |_ |_ |_ |_ |_ |_ |_ \n" +
    " _| _| _| _| _| _| _| _| _|\n" +
    "                           ";

const SIX =
    " _  _  _  _  _  _  _  _  _ \n" +
    "|_ |_ |_ |_ |_ |_ |_ |_ |_ \n" +
    "|_||_||_||_||_||_||_||_||_|\n" +
    "                           ";

const SEVEN =
    " _  _  _  _  _  _  _  _  _ \n" +
    "  |  |  |  |  |  |  |  |  |\n" +
    "  |  |  |  |  |  |  |  |  |\n" +
    "                           ";

const EIGHT =
    " _  _  _  _  _  _  _  _  _ \n" +
    "|_||_||_||_||_||_||_||_||_|\n" +
    "|_||_||_||_||_||_||_||_||_|\n" +
    "                           ";

const NINE =
    " _  _  _  _  _  _  _  _  _ \n" +
    "|_||_||_||_||_||_||_||_||_|\n" +
    " _| _| _| _| _| _| _| _| _|\n" +
    "                           ";

const ONE_TWO_THREE_FOUR_FIVE_SIX_SEVEN_EIGHT_NINE =
    "    _  _     _  _  _  _  _ \n" +
    "  | _| _||_||_ |_   ||_||_|\n" +
    "  ||_  _|  | _||_|  ||_| _|\n" +
    "                           ";

// use case 3 entries
const ZERO_ZERO_ZERO_ZERO_ZERO_ZERO_ZERO_FIVE_ONE =
    " _  _  _  _  _  _  _  _   \n" +
    "| || || || || || || ||_   |\n" +
    "|_||_||_||_||_||_||_| _|  |\n" +
    "                           ";

// 49006771? — digit 9 at position 8 is illegible
const FOUR_NINE_ZERO_ZERO_SIX_SEVEN_SEVEN_ONE_ILL =
    "    _  _  _  _  _  _     _ \n" +
    "|_||_|| || ||_   |  |  | _ \n" +
    "  | _||_||_||_|  |  |  | _|\n" +
    "                           ";

// 1234?678? — positions 4 and 8 are illegible
const ONE_TWO_THREE_FOUR_ILL_SIX_SEVEN_EIGHT_ILL =
    "    _  _     _  _  _  _  _ \n" +
    "  | _| _||_| _ |_   ||_||_|\n" +
    "  ||_  _|  | _||_|  ||_| _ \n" +
    "                           ";

// Hex OCR entries (A-F)
const A =
    " _  _  _  _  _  _  _  _  _ \n" +
    "|_||_||_||_||_||_||_||_||_|\n" +
    "| || || || || || || || || |\n" +
    "                           ";

const B =
    " _  _  _  _  _  _  _  _  _ \n" +
    "|_\\|_\\|_\\|_\\|_\\|_\\|_\\|_\\|_\\\n" +
    "|_/|_/|_/|_/|_/|_/|_/|_/|_/\n" +
    "                           ";

const C =
    " _  _  _  _  _  _  _  _  _ \n" +
    "|  |  |  |  |  |  |  |  |  \n" +
    "|_ |_ |_ |_ |_ |_ |_ |_ |_ \n" +
    "                           ";

const D =
    " _  _  _  _  _  _  _  _  _ \n" +
    "| \\| \\| \\| \\| \\| \\| \\| \\| \\\n" +
    "|_/|_/|_/|_/|_/|_/|_/|_/|_/\n" +
    "                           ";

const E =
    " _  _  _  _  _  _  _  _  _ \n" +
    "|_ |_ |_ |_ |_ |_ |_ |_ |_ \n" +
    "|_ |_ |_ |_ |_ |_ |_ |_ |_ \n" +
    "                           ";

const F =
    " _  _  _  _  _  _  _  _  _ \n" +
    "|_ |_ |_ |_ |_ |_ |_ |_ |_ \n" +
    "|  |  |  |  |  |  |  |  |  \n" +
    "                           ";

// ---------------------------------------------------------------------------
// parseGlyph tests
// ---------------------------------------------------------------------------

describe("parseGlyph", () => {
    it("recognises the '0' glyph", () => {
        expect(parseGlyph(" _ ", "| |", "|_|")).toBe("0");
    });

    it("recognises the '1' glyph", () => {
        expect(parseGlyph("   ", "  |", "  |")).toBe("1");
    });

    it("recognises the '2' glyph", () => {
        expect(parseGlyph(" _ ", " _|", "|_ ")).toBe("2");
    });

    it("recognises the '3' glyph", () => {
        expect(parseGlyph(" _ ", " _|", " _|")).toBe("3");
    });

    it("recognises the '4' glyph", () => {
        expect(parseGlyph("   ", "|_|", "  |")).toBe("4");
    });

    it("recognises the '5' glyph", () => {
        expect(parseGlyph(" _ ", "|_ ", " _|")).toBe("5");
    });

    it("recognises the '6' glyph", () => {
        expect(parseGlyph(" _ ", "|_ ", "|_|")).toBe("6");
    });

    it("recognises the '7' glyph", () => {
        expect(parseGlyph(" _ ", "  |", "  |")).toBe("7");
    });

    it("recognises the '8' glyph", () => {
        expect(parseGlyph(" _ ", "|_|", "|_|")).toBe("8");
    });

    it("recognises the '9' glyph", () => {
        expect(parseGlyph(" _ ", "|_|", " _|")).toBe("9");
    });

    it("recognises the 'A' glyph", () => {
        expect(parseGlyph(" _ ", "|_|", "| |")).toBe("A");
    });

    it("recognises the 'B' glyph", () => {
        expect(parseGlyph(" _ ", "|_\\", "|_/")).toBe("B");
    });

    it("recognises the 'C' glyph", () => {
        expect(parseGlyph(" _ ", "|  ", "|_ ")).toBe("C");
    });

    it("recognises the 'D' glyph", () => {
        expect(parseGlyph(" _ ", "| \\", "|_/")).toBe("D");
    });

    it("recognises the 'E' glyph", () => {
        expect(parseGlyph(" _ ", "|_ ", "|_ ")).toBe("E");
    });

    it("recognises the 'F' glyph", () => {
        expect(parseGlyph(" _ ", "|_ ", "|  ")).toBe("F");
    });

    it("returns '?' for an unknown glyph", () => {
        expect(parseGlyph("XXX", "XXX", "XXX")).toBe("?");
    });
});

// ---------------------------------------------------------------------------
// parseEntry tests  (use case 1 from TEST_CASES.md)
// ---------------------------------------------------------------------------

describe("parseEntry – use case 1 (all-same digit entries)", () => {
    it("parses 000000000", () => {
        expect(parseEntry(ZERO)).toBe("000000000");
    });

    it("parses 111111111", () => {
        expect(parseEntry(ONE)).toBe("111111111");
    });

    it("parses 222222222", () => {
        expect(parseEntry(TWO)).toBe("222222222");
    });

    it("parses 333333333", () => {
        expect(parseEntry(THREE)).toBe("333333333");
    });

    it("parses 444444444", () => {
        expect(parseEntry(FOUR)).toBe("444444444");
    });

    it("parses 555555555", () => {
        expect(parseEntry(FIVE)).toBe("555555555");
    });

    it("parses 666666666", () => {
        expect(parseEntry(SIX)).toBe("666666666");
    });

    it("parses 777777777", () => {
        expect(parseEntry(SEVEN)).toBe("777777777");
    });

    it("parses 888888888", () => {
        expect(parseEntry(EIGHT)).toBe("888888888");
    });

    it("parses 999999999", () => {
        expect(parseEntry(NINE)).toBe("999999999");
    });

    it("parses 123456789", () => {
        expect(parseEntry(ONE_TWO_THREE_FOUR_FIVE_SIX_SEVEN_EIGHT_NINE)).toBe("123456789");
    });

    it("parses AAAAAAAAA", () => {
        expect(parseEntry(A)).toBe("AAAAAAAAA");
    });

    it("parses BBBBBBBBB", () => {
        expect(parseEntry(B)).toBe("BBBBBBBBB");
    });

    it("parses CCCCCCCCC", () => {
        expect(parseEntry(C)).toBe("CCCCCCCCC");
    });

    it("parses DDDDDDDDD", () => {
        expect(parseEntry(D)).toBe("DDDDDDDDD");
    });

    it("parses EEEEEEEEE", () => {
        expect(parseEntry(E)).toBe("EEEEEEEEE");
    });

    it("parses FFFFFFFFF", () => {
        expect(parseEntry(F)).toBe("FFFFFFFFF");
    });
});

// ---------------------------------------------------------------------------
// parseEntry tests  (use case 3 from TEST_CASES.md)
// ---------------------------------------------------------------------------

describe("parseEntry – use case 3 (illegible digits)", () => {
    it("parses 000000051", () => {
        expect(parseEntry(ZERO_ZERO_ZERO_ZERO_ZERO_ZERO_ZERO_FIVE_ONE)).toBe("000000051");
    });

    it("returns ? for illegible digit in 49006771?", () => {
        expect(parseEntry(FOUR_NINE_ZERO_ZERO_SIX_SEVEN_SEVEN_ONE_ILL)).toBe("49006771?");
    });

    it("returns ? for two illegible digits in 1234?678?", () => {
        expect(parseEntry(ONE_TWO_THREE_FOUR_ILL_SIX_SEVEN_EIGHT_ILL)).toBe("1234?678?");
    });
});

// ---------------------------------------------------------------------------
// parseFile tests
// ---------------------------------------------------------------------------

describe("parseFile", () => {
    it("returns empty array for empty string", () => {
        expect(parseFile("")).toEqual([]);
    });

    it("returns empty array for whitespace-only input", () => {
        expect(parseFile("   \n\n   ")).toEqual([]);
    });

    it("parses a single entry", () => {
        expect(parseFile(ZERO).map(e => e.account)).toEqual(["000000000"]);
    });

    it("parses multiple entries in sequence", () => {
        const file = [ZERO, ONE, TWO].join("\n");
        expect(parseFile(file).map(e => e.account)).toEqual(["000000000", "111111111", "222222222"]);
    });

    it("parses all use case 1 entries from a combined file", () => {
        const file = [ZERO, ONE, TWO, THREE, FOUR, FIVE, SIX, SEVEN, EIGHT, NINE,
            ONE_TWO_THREE_FOUR_FIVE_SIX_SEVEN_EIGHT_NINE].join("\n");
        expect(parseFile(file).map(e => e.account)).toEqual([
            "000000000", "111111111", "222222222", "333333333", "444444444",
            "555555555", "666666666", "777777777", "888888888", "999999999",
            "123456789",
        ]);
    });
});
