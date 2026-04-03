// canvas/layout.tsx
//
// This layout sits INSIDE (dashboard)/layout.tsx which renders:
//   <SidebarProvider>
//     <AppSidebar />
//     <SidebarInset>        ← our children land here
//       {children}
//     </SidebarInset>
//   </SidebarProvider>
//
// SidebarInset is already a flex-1 div that fills remaining width.
// We just need to ensure the canvas page fills full height without
// the DashboardHeader breadcrumb bar that other dashboard pages use.
//
// The `h-screen` on the wrapper div below makes SidebarInset
// stretch to full viewport height for this route only.

export default function CanvasLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <div style={{ height: "100vh", overflow: "hidden" }}>
            {children}
        </div>
    )
}