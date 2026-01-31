import { IconChecklist, IconChevronDown, IconChevronRight, IconChevronsLeft, IconChevronsRight, IconFolder, IconHomeFilled, IconTank, IconUser, IconUsers } from "@tabler/icons-react";
import { useState } from "react";
import { Link, Outlet } from "react-router-dom";

export default function SidebarLayout() {
    const [open, setOpen] = useState(true);
    const [foldersOpen, setFoldersOpen] = useState(true);

    return (
        <div className="flex h-screen text-white overflow-hidden">
            {/* Sidebar */}
            <aside
                className={`${open ? "w-64" : "w-16"
                    } transition-all duration-300 bg-[#27272a] flex flex-col m-4 rounded-2xl p-2 group`}
            >
                <div className={`h-16 flex items-center ${open ? "px-6 justify-between" : "justify-center"}`}>
                    {open ? (
                        <div className="flex items-center gap-3 font-bold text-lg whitespace-nowrap">
                            <IconTank size={24} />
                            Taskflow
                        </div>
                    ) : (
                        <button onClick={() => setOpen(true)} className="flex justify-center text-zinc-400 hover:text-white transition-colors w-full">
                            <IconChevronsRight className="group-hover:block hidden" size={24} />
                            <IconTank className="group-hover:hidden block" size={24} />
                        </button>
                    )}
                    {open && (
                        <button onClick={() => setOpen(false)} className="text-zinc-400 hover:text-white transition-colors">
                            <IconChevronsLeft size={24} />
                        </button>
                    )}
                </div>

                <nav className="flex-1 overflow-y-auto py-4 space-y-1 px-2">
                    <NavItem icon={<IconHomeFilled size={20} />} label="Dashboard" open={open} href="/" />
                    <NavItem icon={<IconChecklist size={20} />} label="Tasks" open={open} href="/tasks" />
                    <NavItem icon={<IconUsers size={20} />} label="Teams" open={open} href="/teams" />

                    {/* Folders with Sub Items */}
                    <div className="space-y-1">
                        <NavItem
                            icon={<IconFolder size={20} />}
                            label="Folders"
                            open={open}
                            expandable={open}
                            expanded={foldersOpen}
                            onToggle={() => setFoldersOpen(!foldersOpen)}
                        />

                        {/* Sub Items - show only when expanded */}
                        {open && foldersOpen && (
                            <div className="pl-4 space-y-1">
                                <NavItem icon={<IconFolder size={16} />} label="Projects" open={true} isChild href="/folders/projects" />
                                <NavItem icon={<IconFolder size={16} />} label="Personal" open={true} isChild href="/folders/personal" />
                                <NavItem icon={<IconFolder size={16} />} label="Archive" open={true} isChild href="/folders/archive" />
                            </div>
                        )}
                    </div>
                </nav>

                <div className="p-2 border-t border-zinc-800">
                    <NavItem icon={<IconUser size={20} />} label="Profile" open={open} href="/profile" />
                </div>
            </aside>

            {/* Main */}
            <div className="flex flex-1 flex-col overflow-hidden">
                <main className="flex-1 overflow-auto p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

function NavItem({
    icon,
    label,
    open,
    expandable = false,
    expanded = false,
    onToggle,
    isChild = false,
    href
}: {
    icon: React.ReactNode,
    label: string,
    open: boolean,
    expandable?: boolean,
    expanded?: boolean,
    onToggle?: () => void,
    isChild?: boolean,
    href?: string
}) {
    return (
        <>
            {expandable ? (
                <button
                    onClick={onToggle}
                    className={`w-full flex p-3 items-center gap-3 rounded-lg transition-colors hover:bg-zinc-700 cursor-pointer ${!open ? "justify-center" : "justify-between"}`}
                >
                    <div className="flex items-center gap-3">
                        <div className="shrink-0 text-zinc-400">{icon}</div>
                        {open && <span className="whitespace-nowrap font-medium text-sm">{label}</span>}
                    </div>
                    {open && (
                        <div className="text-zinc-400">
                            {expanded ? <IconChevronDown className="w-4 h-4" /> : <IconChevronRight className="w-4 h-4" />}
                        </div>
                    )}
                </button>
            ) : (
                <Link to={href!} className={`flex items-center gap-3 rounded-lg p-3 transition-colors hover:bg-zinc-700 cursor-pointer ${!open ? "justify-center" : ""} ${isChild ? "text-zinc-400 hover:text-white" : ""}`}>
                    <div className={`shrink-0 text-zinc-400`}>
                        {icon}
                    </div>
                    {open && <span className={`whitespace-nowrap ${isChild ? "text-sm text-zinc-400" : "font-medium text-sm"}`}>{label}</span>}
                </Link>
            )}
        </>
    );
}