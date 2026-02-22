import { describe, it, expect } from "vitest";
import { isValidChecksum } from "./checksum";
import { getStatus } from "./status";

// ---------------------------------------------------------------------------
// isValidChecksum
// ---------------------------------------------------------------------------

describe("isValidChecksum", () => {
    // --- Valid accounts ---
    it("validates the spec example 345882865", () => {
        // (5 + 2·6 + 3·8 + 4·2 + 5·8 + 6·8 + 7·5 + 8·4 + 9·3) = 231, 231 % 11 = 0
        expect(isValidChecksum("345882865")).toBe(true);
    });

    it("validates 000000000 (all zeros)", () => {
        expect(isValidChecksum("000000000")).toBe(true);
    });

    it("validates 000000051 (use case 3 entry)", () => {
        // (1 + 2·5 + 3·0 + … ) = 1 + 10 = 11, 11 % 11 = 0
        expect(isValidChecksum("000000051")).toBe(true);
    });

    it("validates 123456789 (use case 1 mixed entry)", () => {
        // (9 + 2·8 + 3·7 + 4·6 + 5·5 + 6·4 + 7·3 + 8·2 + 9·1) = 165, 165 % 11 = 0
        expect(isValidChecksum("123456789")).toBe(true);
    });

    // --- Hex accounts ---
    it("validates BBBBBBBBB (all 11s)", () => {
        // 45 * 11 = 495, 495 % 11 = 0
        expect(isValidChecksum("BBBBBBBBB")).toBe(true);
    });

    it("validates 000000A11 (contains A=10)", () => {
        // 3*10 + 2*1 + 1*1 = 33, 33 % 11 = 0
        expect(isValidChecksum("000000A11")).toBe(true);
    });


    // --- Invalid accounts ---
    it("rejects 664371495 (ERR example from spec)", () => {
        expect(isValidChecksum("664371495")).toBe(false);
    });

    it("rejects 000000001 (off-by-one from 000000000)", () => {
        expect(isValidChecksum("000000001")).toBe(false);
    });

    it("rejects a string containing '?'", () => {
        expect(isValidChecksum("49006771?")).toBe(false);
    });

    it("rejects a string that is too short", () => {
        expect(isValidChecksum("12345678")).toBe(false);
    });

    it("rejects a string that is too long", () => {
        expect(isValidChecksum("1234567890")).toBe(false);
    });
});

// ---------------------------------------------------------------------------
// getStatus
// ---------------------------------------------------------------------------

describe("getStatus", () => {
    it("returns OK for a valid account number", () => {
        expect(getStatus("345882865")).toBe("OK");
    });

    it("returns OK for 000000000", () => {
        expect(getStatus("000000000")).toBe("OK");
    });

    it("returns OK for 000000051", () => {
        expect(getStatus("000000051")).toBe("OK");
    });

    it("returns OK for 123456789", () => {
        expect(getStatus("123456789")).toBe("OK");
    });

    it("returns ERR for an account with a bad checksum", () => {
        expect(getStatus("664371495")).toBe("ERR");
    });

    it("returns ILL when the account contains a '?'", () => {
        expect(getStatus("49006771?")).toBe("ILL");
    });

    it("returns ILL when the account contains multiple '?'", () => {
        expect(getStatus("1234?678?")).toBe("ILL");
    });

    it("ILL takes priority over ERR (bad checksum AND illegible)", () => {
        // Even if all-? would fail checksum, status should be ILL not ERR
        expect(getStatus("?????????")).toBe("ILL");
    });
});
