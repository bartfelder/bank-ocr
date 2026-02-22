import { isValidChecksum } from "./checksum";

export type AccountStatus = "OK" | "ERR" | "ILL" | "AMB";

/**
 * Determines the basic status of a parsed account number string.
 * Does NOT apply error correction – use getStatusWithCorrection for that.
 *
 * Priority:
 *   1. Contains '?' → 'ILL'
 *   2. Valid checksum → 'OK'
 *   3. Invalid checksum → 'ERR'
 */
export function getStatus(account: string): AccountStatus {
    if (account.includes("?")) return "ILL";
    return isValidChecksum(account) ? "OK" : "ERR";
}
