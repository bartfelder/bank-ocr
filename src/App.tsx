import { useRef, useState } from "react";
import { Card, CardContent, CardHeader } from "./components/ui/card";
import { Button } from "./components/ui/button";
import { parseFile } from "./lib/ocr/parser";
import { correctAccount } from "./lib/ocr/corrector";
import type { AccountStatus } from "./lib/ocr/status";

type Row = {
    account: string;
    accountStatus: AccountStatus;
    alternatives?: string[];
};

type ParseState =
    | { status: "idle" }
    | { status: "results"; rows: Row[] }
    | { status: "error"; message: string };

const STATUS_CLASSES: Record<AccountStatus, string> = {
    OK: "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300",
    ERR: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
    ILL: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
    AMB: "bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300",
};

function AccountCell({ account }: { account: string }) {
    return (
        <span className="font-mono">
            {account.split("").map((ch, i) =>
                ch === "?" ? (
                    <span key={i} className="text-destructive font-bold">?</span>
                ) : (
                    <span key={i}>{ch}</span>
                )
            )}
        </span>
    );
}

export default function App() {
    const inputRef = useRef<HTMLInputElement>(null);
    const [state, setState] = useState<ParseState>({ status: "idle" });

    function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const content = event.target?.result;
            if (typeof content !== "string") {
                setState({ status: "error", message: "Could not read file." });
                return;
            }
            const entries = parseFile(content);
            if (entries.length === 0) {
                setState({ status: "error", message: "No account numbers found in the file." });
                return;
            }
            const rows: Row[] = entries.map(({ account, glyphs }) => {
                const correction = correctAccount(account, glyphs);
                return {
                    account: correction.result,
                    accountStatus: correction.status,
                    alternatives: correction.alternatives,
                };
            });
            setState({ status: "results", rows });
        };
        reader.onerror = () =>
            setState({ status: "error", message: "Failed to read the selected file." });
        reader.readAsText(file);
    }

    return (
        <main className="flex flex-col items-center justify-center min-h-screen gap-6 p-6 bg-background">
            <input
                ref={inputRef}
                type="file"
                accept=".txt,text/plain"
                className="hidden"
                onChange={handleFileChange}
            />

            <Card className="w-full max-w-2xl">
                <CardHeader>
                    <h1 className="text-2xl font-bold">Bank OCR</h1>
                    <p className="text-sm text-muted-foreground">
                        Select a scanned OCR text file to parse and validate account numbers.
                    </p>
                </CardHeader>
                <CardContent>
                    <Button onClick={() => inputRef.current?.click()}>Upload file</Button>
                </CardContent>
            </Card>

            {state.status === "error" && (
                <p className="text-sm text-destructive">{state.message}</p>
            )}

            {state.status === "results" && (
                <Card className="w-full max-w-2xl">
                    <CardHeader>
                        <h2 className="text-lg font-semibold">
                            Parsed accounts ({state.rows.length})
                        </h2>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm border-collapse">
                                <thead>
                                    <tr className="border-b">
                                        <th className="text-left py-2 px-3 font-medium text-muted-foreground w-8">#</th>
                                        <th className="text-left py-2 px-3 font-medium text-muted-foreground">Account Number</th>
                                        <th className="text-left py-2 px-3 font-medium text-muted-foreground">Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {state.rows.map(({ account, accountStatus, alternatives }, idx) => (
                                        <>
                                            <tr
                                                key={idx}
                                                className="border-b last:border-0 hover:bg-muted/50"
                                            >
                                                <td className="py-2 px-3 text-muted-foreground">{idx + 1}</td>
                                                <td className="py-2 px-3">
                                                    <AccountCell account={account} />
                                                </td>
                                                <td className="py-2 px-3">
                                                    <span className={`inline-block px-2 py-0.5 rounded text-xs font-semibold ${STATUS_CLASSES[accountStatus]}`}>
                                                        {accountStatus}
                                                    </span>
                                                </td>
                                            </tr>
                                            {alternatives && alternatives.length > 0 && (
                                                <tr key={`${idx}-amb`} className="border-b last:border-0 bg-muted/20">
                                                    <td />
                                                    <td colSpan={2} className="py-1 px-3 text-xs text-muted-foreground font-mono">
                                                        Alternatives: [{alternatives.join(", ")}]
                                                    </td>
                                                </tr>
                                            )}
                                        </>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            )}
        </main>
    );
}
