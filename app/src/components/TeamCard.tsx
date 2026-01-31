import { Pressable, View, Text, GestureResponderEvent } from "react-native";
import { IconUserCircle, IconUsers } from "@tabler/icons-react-native";
import { useRouter } from "expo-router";
import { Team } from "@/types/schema";
import { getColorOption } from "@/lib/utils";

interface TeamCardProps {
  team: Team;
  onLongPress?: (team: Team, position: { x: number; y: number }) => void;
}

export default function TeamCard({ team, onLongPress }: TeamCardProps) {
  const router = useRouter();
  const memberCount = team._count?.members ?? team.members?.length ?? 0;

  const handleLongPress = (event: GestureResponderEvent) => {
    const { pageX, pageY } = event.nativeEvent;
    onLongPress?.(team, { x: pageX, y: pageY });
  };

  return (
    <Pressable
      onPress={() => router.push(`/team/${team.id}`)}
      onLongPress={handleLongPress}
      delayLongPress={400}
      className="bg-zinc-800 rounded-2xl overflow-hidden mb-4 flex flex-row justify-between items-center"
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
    >
      <View className={`flex-row items-center justify-between px-2 py-3`}>
        <View className={`w-10 h-10 rounded-xl items-center justify-center ${getColorOption(team.color)?.color}`}>
          <IconUsers size={20} color="#ffffff" />
        </View>
        <View className="flex-row items-center">
          <Text className="font-semibold text-white ml-2">{team.name}</Text>
        </View>
      </View>

      <View className="px-4">
        <View className="flex-row items-center">
          <View className="flex-row">
            <View
              className="w-8 h-8 rounded-full bg-zinc-700 items-center justify-center border-2 border-zinc-800"
            >
              <IconUserCircle size={20} color="#a1a1aa" />
            </View>
          </View>
          <Text className="text-zinc-400 text-sm ml-3">
            {memberCount} {memberCount === 1 ? 'Member' : 'Members'}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}
