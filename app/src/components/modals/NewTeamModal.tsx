import { useState } from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";
import { IconUsers } from "@tabler/icons-react-native";

import BottomSheet from "@/components/ui/BottomSheet";
import { colorOptions } from "@/lib/utils";

interface NewTeamModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (team: {
    name: string;
    color: string;
    description?: string;
  }) => void;
}

export default function NewTeamModal({
  visible,
  onClose,
  onSubmit,
}: NewTeamModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedColor, setSelectedColor] = useState(colorOptions[0]);

  const handleSubmit = () => {
    if (name.trim()) {
      onSubmit({
        name: name.trim(),
        color: selectedColor.id, // Pass color ID, not CSS class
        description: description.trim() || undefined,
      });
      resetForm();
      onClose();
    }
  };

  const resetForm = () => {
    setName("");
    setDescription("");
    setSelectedColor(colorOptions[0]);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <BottomSheet visible={visible} onClose={handleClose} title="New Team">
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
        <Text className="text-zinc-400 text-sm mb-2">
          Description (optional)
        </Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="What is this team for?"
          placeholderTextColor="#71717a"
          multiline
          numberOfLines={2}
          className="bg-zinc-800 rounded-xl px-4 py-3 text-zinc-200"
          style={{ textAlignVertical: "top" }}
        />
      </View>

      <View className="mb-6">
        <Text className="text-zinc-400 text-sm mb-2">Color</Text>
        <View className="flex-row gap-3">
          {colorOptions.map((option) => (
            <TouchableOpacity
              key={option.id}
              onPress={() => setSelectedColor(option)}
              className={`w-10 h-10 rounded-xl ${option.color} items-center justify-center ${selectedColor.id === option.id ? "border-2 border-zinc-400" : ""}`}
              activeOpacity={0.7}
            >
              <IconUsers size={18} color="#000000" />
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View className="mb-6">
        <Text className="text-zinc-400 text-sm mb-2">Preview</Text>
        <View className="bg-zinc-800 rounded-2xl overflow-hidden">
          <View
            className={`flex-row items-center px-4 py-3 ${selectedColor.color}`}
          >
            <IconUsers size={20} color="#ffffff" />
            <Text className="font-semibold text-white ml-2">
              {name || "Team Name"}
            </Text>
          </View>
          <View className="px-4 py-3">
            <Text className="text-zinc-400 text-sm">1 member • 0 tasks</Text>
          </View>
        </View>
      </View>

      <TouchableOpacity
        onPress={handleSubmit}
        className={`py-4 rounded-xl items-center ${name.trim() ? "bg-green-500" : "bg-zinc-700"}`}
        activeOpacity={0.8}
        disabled={!name.trim()}
      >
        <Text
          className={`font-semibold ${name.trim() ? "text-white" : "text-zinc-500"}`}
        >
          Create Team
        </Text>
      </TouchableOpacity>
    </BottomSheet>
  );
}
