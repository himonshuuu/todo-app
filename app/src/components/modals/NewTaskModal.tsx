import { useState, useEffect } from "react";
import { Pressable, Text, TextInput, TouchableOpacity, View, ScrollView, Keyboard } from "react-native";
import { IconClock, IconFolder, IconCalendar, IconUsers } from "@tabler/icons-react-native";

import BottomSheet from "@/components/ui/BottomSheet";
import TimePickerSheet from "@/components/ui/TimePickerSheet";
import { useFolderStore } from "@/stores/folderStore";
import { getColorOption, formatTime } from "@/lib/utils";
import { useTeamStore } from "@/stores/teamStore";
import { CreateTaskInput, TaskPriority } from "@/types/schema";

const priorityOptions: Array<{ id: TaskPriority; label: string; color: string; textColor: string }> = [
    { id: "HIGH", label: "High", color: "bg-red-500/30", textColor: "text-red-400" },
    { id: "MEDIUM", label: "Medium", color: "bg-yellow-500/30", textColor: "text-yellow-400" },
    { id: "LOW", label: "Low", color: "bg-green-500/30", textColor: "text-green-400" },
];

interface NewTaskModalProps {
    visible: boolean;
    isFolderPage?: boolean;
    folderId?: string | null;
    teamId?: string | null;
    onClose: () => void;
    onSubmit: (task: CreateTaskInput) => void;
}

export default function NewTaskModal({
    visible,
    isFolderPage = true,
    folderId: propFolderId,
    teamId: propTeamId,
    onClose,
    onSubmit,
}: NewTaskModalProps) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [dueDate, setDueDate] = useState<Date | null>(null);
    const [timePickerOpen, setTimePickerOpen] = useState(false);
    const [priority, setPriority] = useState(priorityOptions[1]);
    const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
    const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);

    const { folders, fetchFolders } = useFolderStore();
    const { teams, fetchTeams } = useTeamStore();

    const folderId = isFolderPage && propFolderId ? propFolderId : selectedFolderId;

    useEffect(() => {
        if (!isFolderPage) {
            fetchFolders();
        }
        fetchTeams();
    }, [isFolderPage]);

    useEffect(() => {
        if (propTeamId) {
            setSelectedTeamId(propTeamId);
        }
    }, [propTeamId]);

    const handleSubmit = () => {
        if (title.trim()) {
            const taskData: CreateTaskInput = {
                title: title.trim(),
                description: description.trim() || undefined,
                priority: priority.id,
                folderId: folderId || undefined,
                dueDate: dueDate?.toISOString(),
                teamId: selectedTeamId || undefined,
            };
            onSubmit(taskData);
            resetForm();
            onClose();
        }
    };

    const resetForm = () => {
        setTitle("");
        setDescription("");
        setDueDate(null);
        setPriority(priorityOptions[1]);
        if (!isFolderPage) {
            setSelectedFolderId(null);
        }
        if (!propTeamId) {
            setSelectedTeamId(null);
        }
    };

    const handleClose = () => {
        resetForm();
        onClose();
    };

    return (
        <>
            <BottomSheet visible={visible} onClose={handleClose} title="New Task">
                <View className="mb-4">
                    <Text className="text-zinc-400 text-sm mb-2">Task Title</Text>
                    <TextInput
                        value={title}
                        onChangeText={setTitle}
                        placeholder="What needs to be done?"
                        placeholderTextColor="#71717a"
                        className="bg-zinc-800 rounded-xl px-4 py-3 text-zinc-200"
                    />
                </View>

                <View className="mb-4">
                    <Text className="text-zinc-400 text-sm mb-2">Description (optional)</Text>
                    <TextInput
                        value={description}
                        onChangeText={setDescription}
                        placeholder="Add more details..."
                        placeholderTextColor="#71717a"
                        multiline
                        numberOfLines={2}
                        className="bg-zinc-800 rounded-xl px-4 py-3 text-zinc-200"
                        style={{ textAlignVertical: "top" }}
                    />
                </View>

                <View className="mb-4">
                    <Text className="text-zinc-400 text-sm mb-2">Due Date</Text>
                    <Pressable
                        onPress={() => {
                            Keyboard.dismiss();
                            setTimePickerOpen(true);
                        }}
                        className="flex-row items-center bg-zinc-800 rounded-xl px-4 py-3 w-full"
                    >
                        <IconCalendar size={18} color="#71717a" />
                        <Text className={`flex-1 ml-3 ${dueDate ? "text-zinc-200" : "text-zinc-500"}`} numberOfLines={1}>
                            {dueDate ? formatTime(dueDate) : "Set due date"}
                        </Text>
                    </Pressable>
                </View>

                {!isFolderPage && folders.length > 0 && (
                    <View className="mb-4">
                        <Text className="text-zinc-400 text-sm mb-2">Folder (optional)</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                            <View className="flex-row gap-2">
                                {folders.map((folder) => (
                                    <TouchableOpacity
                                        key={folder.id}
                                        onPress={() => setSelectedFolderId(selectedFolderId === folder.id ? null : folder.id)}
                                        className={`p-1.5 rounded-xl items-center flex-row bg-zinc-300/10`}
                                        activeOpacity={0.7}
                                    >
                                        <View className={`rounded-md p-1 items-center justify-center ${getColorOption(folder.color)?.color}`}>
                                            <IconFolder size={18} color="#ffffff" />
                                        </View>
                                        <Text className="text-zinc-200 text-sm mx-2">{folder.title}</Text>
                                        {selectedFolderId === folder.id && <View className={`w-1 h-3 rounded-full ${getColorOption(folder?.color)?.color}`} />}
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </ScrollView>
                    </View>
                )}

                {teams.length > 0 && (
                    <View className="mb-4">
                        <Text className="text-zinc-400 text-sm mb-2">Team (optional)</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                            <View className="flex-row gap-2">
                                {teams.map((team) => (
                                    <TouchableOpacity
                                        key={team.id}
                                        onPress={() => setSelectedTeamId(selectedTeamId === team.id ? null : team.id)}
                                        className={`p-1.5 rounded-xl items-center flex-row bg-zinc-300/10`}
                                        activeOpacity={0.7}
                                    >
                                        <View className={`rounded-md p-1 items-center justify-center ${getColorOption(team.color)?.color}`}>
                                            <IconUsers size={18} color="#ffffff" />
                                        </View>
                                        <Text className="text-zinc-200 text-sm mx-2">{team.name}</Text>
                                        {selectedTeamId === team.id && <View className={`w-1 h-3 rounded-full ${getColorOption(team?.color)?.color}`} />}
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </ScrollView>
                    </View>
                )}

                <View className="mb-4">
                    <Text className="text-zinc-400 text-sm mb-2">Priority</Text>
                    <View className="flex-row gap-2">
                        {priorityOptions.map((option) => (
                            <TouchableOpacity
                                key={option.id}
                                onPress={() => setPriority(option)}
                                className={`flex-1 py-3 rounded-xl items-center ${option.color} ${priority.id === option.id ? "border border-zinc-500" : ""}`}
                                activeOpacity={0.7}
                            >
                                <Text className={`font-medium ${option.textColor}`}>{option.label}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                <TouchableOpacity
                    onPress={handleSubmit}
                    className={`py-4 rounded-xl items-center ${title.trim() ? "bg-green-500" : "bg-zinc-700"}`}
                    activeOpacity={0.8}
                    disabled={!title.trim()}
                >
                    <Text className={`font-semibold ${title.trim() ? "text-white" : "text-zinc-500"}`}>
                        Create Task
                    </Text>
                </TouchableOpacity>
            </BottomSheet>
            <TimePickerSheet
                visible={timePickerOpen}
                value={dueDate}
                onClose={() => setTimePickerOpen(false)}
                onConfirm={(next) => {
                    setDueDate(next);
                    setTimePickerOpen(false);
                }}
            />
        </>
    );
}
