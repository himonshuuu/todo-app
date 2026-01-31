import { IconAdjustments, IconArrowLeft, IconBell } from "@tabler/icons-react-native";
import { useRouter } from "expo-router";
import { useEffect } from "react";
import { View, Text, TouchableOpacity } from "react-native";

import { useNotificationStore } from "@/stores/notificationStore";

export interface TitleBarProps {
  title: string;
  onBack?: () => void;
  onSettings?: () => void;
  showNotifications?: boolean;
}

export default function TitleBar({
  title,
  onBack,
  onSettings,
  showNotifications = true,
}: TitleBarProps) {
  const router = useRouter();
  const { unreadCount, fetchUnreadCount } = useNotificationStore();

  useEffect(() => {
    if (showNotifications) {
      fetchUnreadCount();
    }
  }, [showNotifications]);

  return (
    <View className="w-full pb-6 pt-14 px-6 bg-zinc-800 rounded-b-4xl">
      <View className="flex-row items-center justify-between">
        <View className="w-10">
          {onBack && (
            <TouchableOpacity onPress={onBack}>
              <IconArrowLeft size={24} color={"#ffffff"} />
            </TouchableOpacity>
          )}
        </View>

        <View className="flex-1 items-center">
          <Text className="font-sans-700 text-zinc-300 text-xl font-semibold">
            {title}
          </Text>
        </View>

        <View className="flex-row items-center gap-2">
          {showNotifications && (
            <TouchableOpacity
              onPress={() => router.push('/notifications')}
              className="relative"
            >
              <IconBell size={24} color="#ffffff" />
              {unreadCount > 0 && (
                <View className="absolute -top-1 -right-1 min-w-5 h-5 rounded-full bg-red-500 items-center justify-center px-1">
                  <Text className="text-white text-xs font-bold">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          )}
          {onSettings && (
            <TouchableOpacity onPress={onSettings}>
              <IconAdjustments size={24} color="#ffffff" />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}
