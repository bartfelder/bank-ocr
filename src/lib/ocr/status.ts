import { isValidChecksum } from "./checksum";

export type AccountStatus = "OK" | "ERR" | "ILL";

/**
 * Determines the status of a parsed account number string.
 *
 * Priority:
 *   1. Contains '?' → 'ILL'  (one or more illegible digits)
 *   2. Valid checksum → 'OK'
 *   3. Invalid checksum → 'ERR'
 */
export function getStatus(account: string): AccountStatus {
    if (account.includes("?")) return "ILL";
    return isValidChecksum(account) ? "OK" : "ERR";
}
