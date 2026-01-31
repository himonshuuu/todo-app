import { useEffect, useRef } from "react";
import { Animated, View, Text } from "react-native";
import { IconChecklist } from "@tabler/icons-react-native";

interface SplashScreenProps {
    onFinish: () => void;
}

export default function CustomSplashScreen({ onFinish }: SplashScreenProps) {
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(0.8)).current;
    const textFadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 500,
                useNativeDriver: true,
            }),
            Animated.spring(scaleAnim, {
                toValue: 1,
                tension: 50,
                friction: 7,
                useNativeDriver: true,
            }),
        ]).start(() => {
            Animated.timing(textFadeAnim, {
                toValue: 1,
                duration: 400,
                useNativeDriver: true,
            }).start(() => {
                setTimeout(() => {
                    Animated.timing(fadeAnim, {
                        toValue: 0,
                        duration: 300,
                        useNativeDriver: true,
                    }).start(onFinish);
                }, 800);
            });
        });
    }, []);

    return (
        <View className="flex-1 bg-zinc-900 items-center justify-center">
            <Animated.View
                style={{
                    opacity: fadeAnim,
                    transform: [{ scale: scaleAnim }],
                }}
                className="items-center"
            >
                <View className="w-24 h-24 rounded-3xl bg-green-500/30 items-center justify-center mb-6">
                    <IconChecklist size={48} color="#22c55e" />
                </View>

                <Animated.View style={{ opacity: textFadeAnim }}>
                    <Text className="text-zinc-100 text-3xl font-bold">TaskFlow</Text>
                    <Text className="text-zinc-500 text-sm text-center mt-2">
                        Organize your life
                    </Text>
                </Animated.View>
            </Animated.View>

            <Animated.View
                style={{ opacity: textFadeAnim }}
                className="absolute bottom-12"
            >
                <Text className="text-zinc-600 text-xs">Made with ❤️</Text>
            </Animated.View>
        </View>
    );
}
