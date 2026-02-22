import { Card, CardContent, CardFooter, CardHeader } from "./components/ui/card";
import { Button } from "./components/ui/button";

export default function App() {
    return <main className="flex items-center justify-center h-screen">
        <Card className="w-full max-w-md mx-auto">
            <CardHeader>
                <h1 className="text-2xl font-bold">Bank OCR</h1>
            </CardHeader>
            <CardContent>
                <p className="text-sm text-muted-foreground">Upload a file to parse it into account numbers.</p>
            </CardContent>
            <CardFooter>
                <Button variant="default">Upload</Button>
            </CardFooter>
        </Card>
    </main>;
}
