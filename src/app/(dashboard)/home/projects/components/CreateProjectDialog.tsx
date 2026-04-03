"use client"

import { useState } from "react"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus } from "lucide-react"
import { useCreateProjectMutation } from "@/lib/rtk-queries/projects-rtk/projectsApi"

interface CreateProjectDialogProps {
    onCreated?: () => void // optional, kept for compatibility
}

export function CreateProjectDialog({ onCreated }: CreateProjectDialogProps) {
    const [open, setOpen] = useState(false)
    const [name, setName] = useState("")
    const [createProject, { isLoading, error }] = useCreateProjectMutation()

    const handleSubmit = async () => {
        if (!name.trim()) return
        try {
            await createProject({ name: name.trim() }).unwrap()
            setOpen(false)
            setName("")
            onCreated?.()
        } catch {
            // error displayed via RTK error state below
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button size="sm">
                    <Plus className="size-4 mr-1.5" />
                    New Project
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[420px]">
                <DialogHeader>
                    <DialogTitle>Create Project</DialogTitle>
                    <DialogDescription>
                        Give your architecture project a name. You can design and version your system diagrams inside it.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-3 py-2">
                    <Label htmlFor="project-name">Project name</Label>
                    <Input
                        id="project-name"
                        placeholder="e.g. Uber System Design"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                        autoFocus
                    />
                    {error && (
                        <p className="text-sm text-destructive">Failed to create project. Try again.</p>
                    )}
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)}>
                        Cancel
                    </Button>
                    <Button onClick={handleSubmit} disabled={isLoading || !name.trim()}>
                        {isLoading ? "Creating..." : "Create"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}