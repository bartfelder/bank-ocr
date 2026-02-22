import { useRef, useState } from "react";
import { Card, CardContent, CardHeader } from "./components/ui/card";
import { Button } from "./components/ui/button";
import { parseFile } from "./lib/ocr/parser";

type ParseState =
    | { status: "idle" }
    | { status: "results"; accounts: string[] }
    | { status: "error"; message: string };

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
            const accounts = parseFile(content);
            if (accounts.length === 0) {
                setState({ status: "error", message: "No account numbers found in the file." });
            } else {
                setState({ status: "results", accounts });
            }
        };
        reader.onerror = () => {
            setState({ status: "error", message: "Failed to read the selected file." });
        };
        reader.readAsText(file);
    }

    return (
        <main className="flex flex-col items-center justify-center min-h-screen gap-6 p-6 bg-background">
            {/* Hidden file input */}
            <input
                ref={inputRef}
                type="file"
                accept=".txt,text/plain"
                className="hidden"
                onChange={handleFileChange}
            />

            <Card className="w-full max-w-lg">
                <CardHeader>
                    <h1 className="text-2xl font-bold">Bank OCR</h1>
                    <p className="text-sm text-muted-foreground">
                        Select a scanned OCR text file to parse it into account numbers.
                    </p>
                </CardHeader>
                <CardContent>
                    <Button onClick={() => inputRef.current?.click()}>
                        Upload file
                    </Button>
                </CardContent>
            </Card>

            {state.status === "error" && (
                <p className="text-sm text-destructive">{state.message}</p>
            )}

            {state.status === "results" && (
                <Card className="w-full max-w-lg">
                    <CardHeader>
                        <h2 className="text-lg font-semibold">
                            Parsed accounts ({state.accounts.length})
                        </h2>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm border-collapse">
                                <thead>
                                    <tr className="border-b">
                                        <th className="text-left py-2 px-3 font-medium text-muted-foreground">
                                            #
                                        </th>
                                        <th className="text-left py-2 px-3 font-medium text-muted-foreground">
                                            Account Number
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {state.accounts.map((account, idx) => (
                                        <tr
                                            key={idx}
                                            className="border-b last:border-0 hover:bg-muted/50"
                                        >
                                            <td className="py-2 px-3 text-muted-foreground">
                                                {idx + 1}
                                            </td>
                                            <td className="py-2 px-3 font-mono">
                                                {account.includes("?") ? (
                                                    <>
                                                        {account.split("").map((ch, i) =>
                                                            ch === "?" ? (
                                                                <span key={i} className="text-destructive font-bold">
                                                                    ?
                                                                </span>
                                                            ) : (
                                                                <span key={i}>{ch}</span>
                                                            )
                                                        )}
                                                    </>
                                                ) : (
                                                    account
                                                )}
                                            </td>
                                        </tr>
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
