import { cn } from "@/lib/utils"

interface LoadingContentProps {
    className?: string
    loadingText?: string
}

export const LoadingContent = ({className, loadingText}: LoadingContentProps) => {
    return (
        <div className={cn("flex items-center justify-center py-12", className)}>
            <div className="text-center">
                <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-muted-foreground">{ loadingText ?? "Chargement en cours..."}</p>
            </div>
        </div>
    )
}