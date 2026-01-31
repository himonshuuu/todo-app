import { IconChevronDown } from "@tabler/icons-react-native";
import { Pressable, Text, TouchableOpacity, View } from "react-native";

export interface SelectMenuProps {
    options: (string | React.ReactNode)[];
    selected: string | React.ReactNode;
    onSelect: (option: string) => void;
    isOpen: boolean;
    onToggle: () => void;
    className?: string;
}

export default function SelectMenu({
    options,
    selected,
    onSelect,
    isOpen,
    onToggle,
    className
}: SelectMenuProps) {
    return (
        <View className={`relative z-10 ${className ?? ""}`}>
            <TouchableOpacity
                onPress={onToggle}
                className="flex-row items-center bg-green-500/10 rounded-full px-4 py-2 self-start"
            >
                <Text className="text-green-400/70 font-semibold mr-2">
                    {selected}
                </Text>
                <IconChevronDown size={16} color="#4ade80" />
            </TouchableOpacity>

            {isOpen && (
                <Pressable
                    onPress={onToggle}
                    className="absolute inset-0 z-0"
                >
                    <View className="absolute top-12 left-0 bg-zinc-800 rounded-xl py-2 min-w-32 shadow-lg z-10">
                        {options.map((option, index) => {
                            if (typeof option === 'string') {
                                return (
                                    <TouchableOpacity
                                        key={index}
                                        onPress={() => {
                                            onSelect(option);
                                            onToggle();
                                        }}
                                        className="px-4 py-2"
                                    >
                                        <Text
                                            className={
                                                selected === option
                                                    ? "text-green-400/60"
                                                    : "text-zinc-300"
                                            }
                                        >
                                            {option}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            }
                            return (
                                <View key={index}>
                                    {option}
                                </View>
                            );
                        })}
                    </View>
                </Pressable>
            )}
        </View>
    );
}
