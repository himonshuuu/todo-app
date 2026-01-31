export function titleString(string: string) {
    return string.charAt(0).toUpperCase() + string.slice(1).toLowerCase();
}

export const colorOptions = [
    { id: "pink", color: "bg-pink-200/50", border: "border-pink-400" },
    { id: "green", color: "bg-green-200/50", border: "border-green-400" },
    { id: "purple", color: "bg-purple-200/50", border: "border-purple-400" },
    { id: "orange", color: "bg-orange-200/50", border: "border-orange-400" },
    { id: "blue", color: "bg-blue-200/50", border: "border-blue-400" },
    { id: "yellow", color: "bg-yellow-200/50", border: "border-yellow-400" },
    { id: "zinc", color: "bg-zinc-200/50", border: "border-zinc-400" },
];

export function getColorOption(color: string | undefined) {
    if (!color) return colorOptions[6];
    const lowerColor = color.toLowerCase();
    const found = colorOptions.find(opt => opt.id === lowerColor);
    return found || colorOptions[6];
}

export function formatTime(time: Date) {
    return time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function formatDate(date: Date) {
    return date.toLocaleDateString([], { year: 'numeric', month: '2-digit', day: '2-digit' });
}