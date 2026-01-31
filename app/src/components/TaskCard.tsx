import { getColorOption, titleString } from "@/lib/utils";
import { FolderSummary, TaskPriority, TeamSummary } from "@/types/schema";
import {
    IconCheck,
    IconClock,
    IconFolder,
    IconUsers,
} from "@tabler/icons-react-native";
import { useRouter } from "expo-router";
import { Text, Pressable, TouchableOpacity, View, GestureResponderEvent } from "react-native";

export interface TaskCardProps {
    id: string;
    title: string;
    dueDate?: string | null;
    priority: TaskPriority;
    completed: boolean;
    folder?: FolderSummary | null;
    team?: TeamSummary | null;
    onToggle?: (id: string) => void;
    onPress?: (id: string) => void;
    onLongPress?: (id: string, position: { x: number; y: number }) => void;
    navigateToDetail?: boolean;
}

const getPriorityColor = (priority: TaskPriority) => {
    switch (priority) {
        case "HIGH": return "text-red-400";
        case "MEDIUM": return "text-yellow-400";
        case "LOW": return "text-green-400";
        default: return "text-zinc-400";
    }
};

const formatDueDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === now.toDateString()) {
        return "Today";
    }
    if (date.toDateString() === tomorrow.toDateString()) {
        return "Tomorrow";
    }
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

export default function TaskCard({
    id,
    folder,
    team,
    title,
    dueDate,
    priority,
    completed,
    onToggle,
    onPress,
    onLongPress,
    navigateToDetail = true,
}: TaskCardProps) {
    const router = useRouter();

    const handlePress = () => {
        if (onPress) {
            onPress(id);
        } else if (navigateToDetail) {
            router.push(`/task/${id}`);
        } else {
            onToggle?.(id);
        }
    };

    const handleLongPress = (event: GestureResponderEvent) => {
        const { pageX, pageY } = event.nativeEvent;
        onLongPress?.(id, { x: pageX, y: pageY });
    };

    // Determine the accent color - use folder color if available, otherwise use a default
    const accentColor = folder ? getColorOption(folder.color)?.color : "bg-zinc-600";

    return (
        <Pressable
            className="flex-row items-center bg-zinc-800 rounded-xl p-3 mb-2"
            onPress={handlePress}
            onLongPress={handleLongPress}
            delayLongPress={400}
            style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
        >
            <View className={`w-1 h-10 rounded-full mr-3 ${accentColor}`} />
            <View className="flex-1">
                <Text
                    className={`font-medium ${completed ? "text-zinc-500 line-through" : "text-zinc-200"}`}
                >
                    {title}
                </Text>
                <View className="flex-row items-center gap-2 mt-1">
                    {dueDate && (
                        <>
                            <IconClock size={12} color="#71717a" />
                            <Text className="text-zinc-500 text-xs">{formatDueDate(dueDate)}</Text>
                        </>
                    )}
                    <Text className={`text-xs ${getPriorityColor(priority)}`}>
                        • {titleString(priority)}
                    </Text>
                    {folder && (
                        <View className="flex-row items-center gap-1">
                            <IconFolder size={10} color="#71717a" />
                            <Text className="text-zinc-500 text-xs">{folder.title}</Text>
                        </View>
                    )}
                    {team && (
                        <View className="flex-row items-center gap-1">
                            <IconUsers size={10} color="#71717a" />
                            <Text className="text-zinc-500 text-xs">{team.name}</Text>
                        </View>
                    )}
                </View>
            </View>
            <TouchableOpacity
                onPress={() => onToggle?.(id)}
                className={`w-6 h-6 rounded-full items-center justify-center ${completed ? "bg-green-500/30" : "border border-zinc-600"
                    }`}
                activeOpacity={0.7}
            >
                {completed && <IconCheck size={14} color="#22c55e" />}
            </TouchableOpacity>
        </Pressable>
    );
}
