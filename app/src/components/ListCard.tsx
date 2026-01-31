import { ReactNode } from "react";
import { IconChevronRight } from "@tabler/icons-react-native";
import { Text, View, TouchableOpacity } from "react-native";

export interface ListCardProps {
    title: string;
    progress: number;
    color: string;
    bar: string;
    icon: ReactNode;
    onPress?: () => void;
}

export default function ListCard({
    title,
    progress,
    color,
    bar,
    icon,
    onPress,
}: ListCardProps) {
    return (
        <TouchableOpacity
            onPress={onPress}
            className="flex-row items-center bg-zinc-800 rounded-2xl p-4 gap-3 mr-3"
            style={{ width: 280 }}
        >
            <View
                className={`w-14 h-14 rounded-xl items-center justify-center ${color}`}
            >
                <View className="flex-row items-center gap-3">{icon}</View>
            </View>
            <View className="flex-1">
                <Text className="font-semibold font-sans-700 text-zinc-300">
                    {title}
                </Text>

                <View className="w-full h-2 bg-white/20 rounded-full mt-2 overflow-hidden">
                    <View
                        className={`h-full ${bar}`}
                        style={{ width: `${progress}%` }}
                    />
                </View>
            </View>
            <View className="flex-row items-center gap-2">
                <Text className="text-zinc-300 font-sans-700 text-xl">
                    {progress}%
                </Text>
                <IconChevronRight size={18} color="#52525b" />
            </View>
        </TouchableOpacity>
    );
}
