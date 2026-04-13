"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarRail,
} from "@/components/ui/sidebar"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
    LayoutDashboard,
    FolderOpen,
    Cpu,
    Activity,
    BookMarked,
    Trophy,
    ChevronUp,
    LogOut,
    Settings,
    Layers,
} from "lucide-react"

// ── Nav items ─────────────────────────────────────────────────────────────────

const navItems = [
    { title: "Overview", url: "/home",          icon: LayoutDashboard },
    { title: "Projects", url: "/home/projects", icon: FolderOpen },
]

// Decision Log is now live — it sends the user to the projects list.
// The actual panel opens on the canvas page when the user picks a project.
// Keeping it here as navigation to /home/projects makes the intent clear
// while the feature matures. When you want a dedicated ADR overview page
// later, swap the url to /home/decisions.
const liveToolItems = [
    { title: "Decision Log", url: "/home/projects", icon: BookMarked },
]

const comingSoonItems = [
    { title: "AI Reviewer",     icon: Cpu,      badge: "Phase 3" },
    { title: "Load Simulator",  icon: Activity, badge: "Phase 4" },
    { title: "Leaderboard",     icon: Trophy,   badge: "Phase 5" },
]

// ── Component ─────────────────────────────────────────────────────────────────

interface AppSidebarProps {
    userEmail?: string
}

export function AppSidebar({ userEmail }: AppSidebarProps) {
    const pathname = usePathname()

    const handleLogout = () => {
        if (typeof window !== "undefined") {
            localStorage.removeItem("token")
            window.location.href = "/login"
        }
    }

    const initials = userEmail ? userEmail.slice(0, 2).toUpperCase() : "U"

    return (
        <Sidebar collapsible="icon">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/home">
                                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                                    <Layers className="size-4" />
                                </div>
                                <div className="flex flex-col gap-0.5 leading-none">
                                    <span className="font-semibold text-sm">DevFlow</span>
                                    <span className="text-xs text-muted-foreground">System Design Platform</span>
                                </div>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                {/* Main nav */}
                <SidebarGroup>
                    <SidebarGroupLabel>Platform</SidebarGroupLabel>
                    <SidebarMenu>
                        {navItems.map((item) => (
                            <SidebarMenuItem key={item.title}>
                                <SidebarMenuButton asChild isActive={pathname === item.url} tooltip={item.title}>
                                    <Link href={item.url}>
                                        <item.icon />
                                        <span>{item.title}</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        ))}
                    </SidebarMenu>
                </SidebarGroup>

                {/* Live tools */}
                <SidebarGroup>
                    <SidebarGroupLabel>Tools</SidebarGroupLabel>
                    <SidebarMenu>
                        {liveToolItems.map((item) => (
                            <SidebarMenuItem key={item.title}>
                                <SidebarMenuButton asChild isActive={pathname === item.url} tooltip={item.title}>
                                    <Link href={item.url}>
                                        <item.icon />
                                        <span>{item.title}</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        ))}

                        {/* Coming soon */}
                        {comingSoonItems.map((item) => (
                            <SidebarMenuItem key={item.title}>
                                <SidebarMenuButton
                                    disabled
                                    tooltip={`${item.title} — ${item.badge}`}
                                    className="opacity-50 cursor-not-allowed"
                                >
                                    <item.icon />
                                    <span>{item.title}</span>
                                    <span className="ml-auto text-[10px] font-medium text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                                        {item.badge}
                                    </span>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        ))}
                    </SidebarMenu>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <SidebarMenuButton
                                    size="lg"
                                    className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                                >
                                    <Avatar className="h-8 w-8 rounded-lg">
                                        <AvatarFallback className="rounded-lg text-xs">
                                            {initials}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="grid flex-1 text-left text-sm leading-tight">
                                        <span className="truncate text-xs text-muted-foreground">
                                            {userEmail ?? "user@devflow.com"}
                                        </span>
                                    </div>
                                    <ChevronUp className="ml-auto size-4" />
                                </SidebarMenuButton>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                                className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
                                side="bottom"
                                align="end"
                                sideOffset={4}
                            >
                                <DropdownMenuItem disabled>
                                    <Settings className="size-4" />
                                    Settings
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                                    <LogOut className="size-4" />
                                    Sign out
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>

            <SidebarRail />
        </Sidebar>
    )
}