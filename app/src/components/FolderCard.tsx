import { View, Text, Pressable, GestureResponderEvent } from "react-native";
import { IconFolder } from "@tabler/icons-react-native";
import { useRouter } from "expo-router";
import { getColorOption } from "@/lib/utils";
import { Folder } from "@/types/schema";

type FolderCardProps = {
  folder: Folder;
  onPress?: () => void;
  onLongPress?: (folder: Folder, position: { x: number; y: number }) => void;
};

export function FolderCard({ folder, onPress, onLongPress }: FolderCardProps) {
  const router = useRouter();
  
  const taskCount = folder._count?.tasks ?? folder.tasks?.length ?? 0;

  const handleLongPress = (event: GestureResponderEvent) => {
    const { pageX, pageY } = event.nativeEvent;
    onLongPress?.(folder, { x: pageX, y: pageY });
  };
  
  return (
    <Pressable
      onPress={onPress ? onPress : () => router.push(`/folder/${folder.id}`)}
      onLongPress={handleLongPress}
      delayLongPress={400}
      className="w-[48%] flex-row items-center bg-zinc-800 rounded-2xl p-2 gap-3 mb-3"
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
    >
      <View
        className={`w-12 h-12 rounded-xl items-center justify-center ${getColorOption(folder.color)?.color}`}
      >
        <IconFolder size={22} color="#000000" />
      </View>
      <View className="flex-1">
        <Text className="text-zinc-100 font-bold text-sm" numberOfLines={1}>{folder.title}</Text>
        <Text className="text-zinc-500 text-xs">
          {taskCount} {taskCount === 1 ? 'Task' : 'Tasks'}
        </Text>
      </View>
    </Pressable>
  );
}
