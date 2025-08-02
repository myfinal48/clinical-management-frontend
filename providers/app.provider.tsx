import {ThemeProvider, QueryProvider, SessionProviders} from "@/providers";
import {Toaster} from "@/components/ui/sonner";
import { NotificationProvider } from "@/context/NotificationContext";

export function AppProvider({children}: Readonly<{ children: React.ReactNode; }>) {
    return (
        <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
        >
            <QueryProvider>
                <SessionProviders>
                    <NotificationProvider>
                        {children}
                    </NotificationProvider>
                </SessionProviders>
            </QueryProvider>
            <Toaster
                position={"top-right"}
                richColors={true}
                closeButton={true}
            />
        </ThemeProvider>
    );
}