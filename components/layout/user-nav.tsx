"use client"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { LogoutButton } from "@/components/global/logout-button"
import type { AuthSession } from "@/types/next-auth"

interface UserNavProps {
    session: AuthSession
}

export function UserNav({ session }: Readonly<UserNavProps>) {
    const user = session?.user

    if (!user) return null

    const toTitleCase = (s: string) =>
        s
            .split(/[\s._-]+/)
            .filter(Boolean)
            .map((p) => p.charAt(0).toUpperCase() + p.slice(1).toLowerCase())
            .join(" ")

    const fullName = `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim()
    const emailLocal = (user.email ?? "").split("@")[0]
    const nameFromEmail = emailLocal ? toTitleCase(emailLocal) : ""
    const fallbackName = (user.name && user.name.trim()) || nameFromEmail || "Utilisateur"
    const displayName = fullName || fallbackName
    const hasProperName = Boolean(fullName)

    const initials =
        displayName
            ?.split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase()
            .slice(0, 2) ?? "U"

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-8 w-8">
                        <AvatarImage src={user.image ?? ""} alt={displayName} />
                        <AvatarFallback>{initials}</AvatarFallback>
                    </Avatar>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-64" align="end" forceMount>
                <DropdownMenuLabel className="font-normal py-2">
                    <div className="flex flex-col items-center text-center space-y-1 px-3">
                        <p className={"text-base md:text-lg font-semibold leading-tight truncate max-w-[15rem] " + (hasProperName ? "uppercase" : "") }>
                            {displayName}
                        </p>
                    </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <div className="p-1">
                    <LogoutButton />
                </div>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
