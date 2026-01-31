import { IconFolder } from "@tabler/icons-react-native";
import { useState } from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";

import BottomSheet from "@/components/ui/BottomSheet";
import { colorOptions } from "@/lib/utils";

interface NewFolderModalProps {
  visible: boolean;
  teamId?: string | null;
  onClose: () => void;
  onSubmit: (folder: {
    title: string;
    color: string;
    description?: string;
    teamId?: string;
  }) => void;
}

export default function NewFolderModal({
  visible,
  teamId,
  onClose,
  onSubmit,
}: NewFolderModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedColor, setSelectedColor] = useState(colorOptions[0]);

  const handleSubmit = () => {
    if (title.trim()) {
      onSubmit({
        title: title.trim(),
        color: selectedColor.id, // Pass color ID, not CSS class
        description: description.trim() || undefined,
        teamId: teamId || undefined,
      });
      resetForm();
      onClose();
    }
  };

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setSelectedColor(colorOptions[0]);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <BottomSheet visible={visible} onClose={handleClose} title="New Folder">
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
        <Text className="text-zinc-400 text-sm mb-2">
          Description (optional)
        </Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="What is this folder for?"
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
              className={`w-10 h-10 rounded-xl ${option.color} items-center justify-center ${selectedColor.id === option.id ? `border-2 ${option.border}` : ""}`}
              activeOpacity={0.7}
            >
              <IconFolder size={20} color="#000000" />
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View className="mb-6">
        <Text className="text-zinc-400 text-sm mb-2">Preview</Text>
        <View className="flex-row items-center bg-zinc-800 rounded-2xl p-4 gap-3">
          <View
            className={`w-12 h-12 rounded-xl items-center justify-center ${selectedColor.color}`}
          >
            <IconFolder size={22} color="#000000" />
          </View>
          <View className="flex-1">
            <Text className="text-zinc-100 font-bold text-sm">
              {title || "Folder Name"}
            </Text>
            <Text className="text-zinc-500 text-xs">0 Tasks</Text>
          </View>
        </View>
      </View>

      <TouchableOpacity
        onPress={handleSubmit}
        className={`py-4 rounded-xl items-center ${title.trim() ? "bg-green-500" : "bg-zinc-700"}`}
        activeOpacity={0.8}
        disabled={!title.trim()}
      >
        <Text
          className={`font-semibold ${title.trim() ? "text-white" : "text-zinc-500"}`}
        >
          Create Folder
        </Text>
      </TouchableOpacity>
    </BottomSheet>
  );
}
