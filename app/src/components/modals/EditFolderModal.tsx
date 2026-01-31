import { useState, useEffect } from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";
import { IconFolder } from "@tabler/icons-react-native";

import BottomSheet from "@/components/ui/BottomSheet";
import { colorOptions } from "@/lib/utils";
import { Folder } from "@/types/schema";

interface EditFolderModalProps {
    visible: boolean;
    folder: Folder | null;
    onClose: () => void;
    onSubmit: (folderId: string, updates: { title: string; color: string; description?: string }) => void;
}

export default function EditFolderModal({
    visible,
    folder,
    onClose,
    onSubmit,
}: EditFolderModalProps) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [color, setColor] = useState("purple");

    useEffect(() => {
        if (folder && visible) {
            setTitle(folder.title);
            setDescription(folder.description || "");
            setColor(folder.color);
        }
    }, [folder, visible]);

    const handleSubmit = () => {
        if (title.trim() && folder) {
            onSubmit(folder.id, {
                title: title.trim(),
                color,
                description: description.trim() || undefined,
            });
            onClose();
        }
    };

    return (
        <BottomSheet visible={visible} onClose={onClose} title="Edit Folder">
            <View className="mb-4">
                <Text className="text-zinc-400 text-sm mb-2">Folder Name</Text>
                <TextInput
                    value={title}
                    onChangeText={setTitle}
                    placeholder="Enter folder name..."
                    placeholderTextColor="#71717a"
                    className="bg-zinc-800 rounded-xl px-4 py-3 text-zinc-200"
                />
            </View>

            <View className="mb-4">
                <Text className="text-zinc-400 text-sm mb-2">Description (optional)</Text>
                <TextInput
                    value={description}
                    onChangeText={setDescription}
                    placeholder="Enter description..."
                    placeholderTextColor="#71717a"
                    multiline
                    className="bg-zinc-800 rounded-xl px-4 py-3 text-zinc-200"
                />
            </View>

            <View className="mb-6">
                <Text className="text-zinc-400 text-sm mb-2">Color</Text>
                <View className="flex-row gap-3">
                    {colorOptions.map((option) => (
                        <TouchableOpacity
                            key={option.id}
                            onPress={() => setColor(option.id)}
                            className={`w-10 h-10 rounded-xl ${option.color} items-center justify-center ${color === option.id ? "border-2 border-zinc-400" : ""}`}
                            activeOpacity={0.7}
                        >
                            <IconFolder size={18} color="#000000" />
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
                    Save Changes
                </Text>
            </TouchableOpacity>
        </BottomSheet>
    );
}

