import { Pressable, Text, TextInput, TouchableOpacity, View } from "react-native";
import { IconUsers, IconX } from "@tabler/icons-react-native";
import { colorOptions } from "@/lib/utils";
import BottomSheet from "@/components/ui/BottomSheet";

interface EditTeamModalProps {
    visible: boolean;
    onClose: () => void;
    name: string;
    description: string;
    color: string;
    setName: (name: string) => void;
    setDescription: (description: string) => void;
    setColor: (color: string) => void;
    onSubmit: () => void;
    disabled?: boolean;
    loading?: boolean;
}

export default function EditTeamModal({
    visible,
    onClose,
    name,
    description,
    color,
    setName,
    setDescription,
    setColor,
    onSubmit,
    disabled,
    loading,
}: EditTeamModalProps) {
    return (
        <BottomSheet visible={visible} onClose={onClose} title="Edit Team">
            <View className="mb-4">
                <View className="mb-4">
                    <Text className="text-zinc-400 text-sm mb-2">Team Name</Text>
                    <TextInput
                        value={name}
                        onChangeText={setName}
                        placeholder="Enter team name..."
                        placeholderTextColor="#71717a"
                        className="bg-zinc-800 rounded-xl px-4 py-3 text-zinc-200"
                    />
                </View>

                <View className="mb-4">
                    <Text className="text-zinc-400 text-sm mb-2">Description</Text>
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
                                <IconUsers size={18} color="#000000" />
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                <TouchableOpacity
                    onPress={onSubmit}
                    className={`py-4 rounded-xl items-center ${name.trim() ? "bg-green-500" : "bg-zinc-700"}`}
                    activeOpacity={0.8}
                    disabled={!name.trim()}
                >
                    <Text className={`font-semibold ${name.trim() ? "text-white" : "text-zinc-500"}`}>
                        Save Changes
                    </Text>
                </TouchableOpacity>
            </View>
        </BottomSheet>
    );
}