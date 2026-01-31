import {
    IconBell,
    IconCheck,
    IconChevronLeft,
    IconDotsVertical,
    IconInbox,
    IconTrash,
    IconX,
} from "@tabler/icons-react-native";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Modal,
    Pressable,
    RefreshControl,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

import { useNotificationStore } from "@/stores/notificationStore";
import { Notification } from "@/types/schema";

const getNotificationIcon = (type: string) => {
    switch (type) {
        case 'task_assigned':
        case 'task_completed':
            return <IconCheck size={20} color="#22c55e" />;
        case 'team_invite':
            return <IconBell size={20} color="#3b82f6" />;
        default:
            return <IconBell size={20} color="#a1a1aa" />;
    }
};

const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
};

export default function Notifications() {
    const router = useRouter();
    const [showMenu, setShowMenu] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    const {
        notifications,
        unreadCount,
        isLoading,
        hasMore,
        fetchNotifications,
        markAsRead,
        markAllAsRead,
        deleteNotification,
        clearAllNotifications,
    } = useNotificationStore();

    useEffect(() => {
        fetchNotifications();
    }, []);

    const handleRefresh = async () => {
        setRefreshing(true);
        await fetchNotifications();
        setRefreshing(false);
    };

    const handleNotificationPress = async (notification: Notification) => {
        if (!notification.read) {
            await markAsRead(notification.id);
        }
        if (notification.link) {
            router.push(notification.link as any);
        }
    };

    const handleMarkAllRead = async () => {
        setShowMenu(false);
        await markAllAsRead();
    };

    const handleClearAll = async () => {
        setShowMenu(false);
        await clearAllNotifications();
    };

    const handleLoadMore = () => {
        if (hasMore && !isLoading) {
            fetchNotifications(false, notifications.length);
        }
    };

    return (
        <View className="flex-1 bg-zinc-900">
            <View className="flex-row items-center justify-between px-4 pt-14 pb-4 bg-zinc-800 rounded-b-3xl">
                <TouchableOpacity
                    onPress={() => router.back()}
                    className="w-10 h-10 rounded-full items-center justify-center"
                    activeOpacity={0.7}
                >
                    <IconChevronLeft size={24} color="#ffffff" />
                </TouchableOpacity>

                <View className="flex-1 items-center">
                    <Text className="text-zinc-100 text-xl font-semibold">Notifications</Text>
                    {unreadCount > 0 && (
                        <Text className="text-zinc-500 text-xs">{unreadCount} unread</Text>
                    )}
                </View>

                <View className="relative">
                    <TouchableOpacity
                        onPress={() => setShowMenu(!showMenu)}
                        className="w-10 h-10 rounded-full items-center justify-center"
                        activeOpacity={0.7}
                    >
                        <IconDotsVertical size={20} color="#a1a1aa" />
                    </TouchableOpacity>

                    {showMenu && (
                        <View className="absolute top-12 right-0 bg-zinc-800 rounded-xl overflow-hidden w-48 z-50 border border-zinc-700">
                            <TouchableOpacity
                                onPress={handleMarkAllRead}
                                className="flex-row items-center px-4 py-3 border-b border-zinc-700"
                                activeOpacity={0.7}
                            >
                                <IconCheck size={18} color="#22c55e" />
                                <Text className="text-zinc-200 ml-3">Mark all as read</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={handleClearAll}
                                className="flex-row items-center px-4 py-3"
                                activeOpacity={0.7}
                            >
                                <IconTrash size={18} color="#ef4444" />
                                <Text className="text-red-400 ml-3">Clear all</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>
            </View>

            {showMenu && (
                <Pressable
                    className="absolute inset-0 z-40"
                    onPress={() => setShowMenu(false)}
                />
            )}

            {isLoading && notifications.length === 0 ? (
                <View className="flex-1 items-center justify-center">
                    <ActivityIndicator size="large" color="#ffffff" />
                </View>
            ) : notifications.length === 0 ? (
                <View className="flex-1 items-center justify-center px-8">
                    <View className="w-20 h-20 rounded-full bg-zinc-800 items-center justify-center mb-4">
                        <IconInbox size={40} color="#52525b" />
                    </View>
                    <Text className="text-zinc-400 text-lg font-medium mb-2">No notifications</Text>
                    <Text className="text-zinc-600 text-center">
                        When you receive notifications, they'll appear here
                    </Text>
                </View>
            ) : (
                <ScrollView
                    className="flex-1"
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 32 }}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={handleRefresh}
                            tintColor="#ffffff"
                        />
                    }
                    onScrollEndDrag={handleLoadMore}
                >
                    {notifications.map((notification) => (
                        <TouchableOpacity
                            key={notification.id}
                            onPress={() => handleNotificationPress(notification)}
                            className={`flex-row items-start px-4 py-4 border-b border-zinc-800 ${!notification.read ? 'bg-zinc-800/50' : ''}`}
                            activeOpacity={0.7}
                        >
                            <View className={`w-10 h-10 rounded-full items-center justify-center mr-3 ${!notification.read ? 'bg-blue-500/20' : 'bg-zinc-800'}`}>
                                {getNotificationIcon(notification.type)}
                            </View>
                            <View className="flex-1">
                                <View className="flex-row items-center justify-between mb-1">
                                    <Text className={`font-medium ${!notification.read ? 'text-zinc-100' : 'text-zinc-400'}`}>
                                        {notification.title}
                                    </Text>
                                    {!notification.read && (
                                        <View className="w-2 h-2 rounded-full bg-blue-500" />
                                    )}
                                </View>
                                <Text className="text-zinc-500 text-sm mb-1" numberOfLines={2}>
                                    {notification.message}
                                </Text>
                                <Text className="text-zinc-600 text-xs">
                                    {getTimeAgo(notification.createdAt)}
                                </Text>
                            </View>
                            <TouchableOpacity
                                onPress={() => deleteNotification(notification.id)}
                                className="w-8 h-8 rounded-full items-center justify-center ml-2"
                                activeOpacity={0.7}
                            >
                                <IconX size={16} color="#71717a" />
                            </TouchableOpacity>
                        </TouchableOpacity>
                    ))}

                    {hasMore && (
                        <TouchableOpacity
                            onPress={handleLoadMore}
                            className="items-center py-4"
                            activeOpacity={0.7}
                        >
                            {isLoading ? (
                                <ActivityIndicator size="small" color="#ffffff" />
                            ) : (
                                <Text className="text-zinc-500">Load more</Text>
                            )}
                        </TouchableOpacity>
                    )}
                </ScrollView>
            )}
        </View>
    );
}

