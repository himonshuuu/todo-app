import {
  IconBell,
  IconCheck,
  IconChevronRight,
  IconEdit,
  IconFlame,
  IconHelpCircle,
  IconInfoCircle,
  IconLogout,
  IconMail,
  IconSettings,
  IconTargetArrow,
  IconTrophy,
  IconUsers,
} from "@tabler/icons-react-native";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";

import TitleBar from "@/components/ui/TitleBar";
import { useAuthStore } from "@/stores/authStore";
import { useUserStore } from "@/stores/userStore";
import { useTaskStore } from "@/stores/taskStore";
import { useInvitationStore } from "@/stores/invitationStore";

export default function Profile() {
  const router = useRouter();

  const { user, updateUser } = useUserStore();
  const { logout } = useAuthStore();
  const { tasks, fetchTasks } = useTaskStore();
  const { invitations, fetchMyInvitations } = useInvitationStore();
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(user?.name || "");

  useEffect(() => {
    fetchTasks();
    fetchMyInvitations();
  }, []);

  const pendingInvitations = invitations.filter(i => i.status === 'pending');

  const stats = useMemo(() => {
    const completedTasks = tasks.filter(t => t.completed).length;
    return [
      {
        label: "Tasks Done",
        value: String(completedTasks),
        icon: <IconCheck size={20} color="#22c55e" />,
        color: "bg-green-200/30",
      },
      {
        label: "Streak",
        value: "7 days",
        icon: <IconFlame size={20} color="#f97316" />,
        color: "bg-orange-200/30",
      },
      {
        label: "Total Tasks",
        value: String(tasks.length),
        icon: <IconTargetArrow size={20} color="#3b82f6" />,
        color: "bg-blue-200/30",
      },
      {
        label: "Pending",
        value: String(tasks.filter(t => !t.completed).length),
        icon: <IconTrophy size={20} color="#eab308" />,
        color: "bg-yellow-200/30",
      },
    ];
  }, [tasks]);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error: any) {
      Alert.alert("Logout Error", error.message);
    }
  };

  const handleSaveProfile = async () => {
    if (!editName.trim()) {
      Alert.alert("Error", "Name cannot be empty");
      return;
    }
    try {
      await updateUser({ name: editName });
      setIsEditing(false);
      Alert.alert("Success", "Profile updated");
    } catch (error: any) {
      Alert.alert("Update Failed", error.message);
    }
  };

  return (
    <View className="flex-1 bg-zinc-900">
      <TitleBar
        title="Profile"
        onSettings={() => router.push("/settings")}
      />

      <ScrollView
        className="flex-1 px-4 pt-4"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        <View className="mb-6 flex-row items-center justify-between bg-zinc-800 p-3 rounded-3xl">
          <View className="w-14 h-14 rounded-full bg-zinc-700 items-center justify-center shadow-lg">
            <Text className="text-zinc-100 font-bold text-3xl">
              {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
            </Text>
          </View>
          <View className="flex-1 ml-4 mr-2">
            {isEditing ? (
              <View className="flex-row items-center">
                <TextInput
                  value={editName}
                  onChangeText={setEditName}
                  className="text-zinc-100 text-xl font-bold tracking-tight bg-zinc-700 px-2 py-1 rounded flex-1 mr-2"
                  autoFocus
                />
                <TouchableOpacity onPress={handleSaveProfile}>
                  <IconCheck size={20} color="#22c55e" />
                </TouchableOpacity>
              </View>
            ) : (
              <>
                <Text className="text-zinc-100 text-xl font-bold tracking-tight">
                  {user?.name || "User"}
                </Text>
                <Text className="text-zinc-500 text-sm font-medium">
                  @{user?.username || "username"}
                </Text>
              </>
            )}
          </View>
          <TouchableOpacity
            onPress={() => {
              setEditName(user?.name || "");
              setIsEditing(!isEditing);
            }}
            className="w-10 h-10 rounded-full bg-zinc-700 items-center justify-center"
          >
            <IconEdit size={18} color="#71717a" />
          </TouchableOpacity>
        </View>

        {user?.bio && (
          <View className="bg-zinc-800 rounded-2xl p-4 mb-6">
            <Text className="text-zinc-300">{user.bio}</Text>
          </View>
        )}

        <Text className="text-zinc-400 text-sm mb-3 uppercase tracking-wider">Statistics</Text>
        <View className="flex-row flex-wrap justify-between mb-6">
          {stats.map((stat, index) => (
            <View
              key={index}
              className="w-[48%] flex flex-row gap-3 bg-zinc-800 rounded-2xl p-3 mb-3"
            >
              <View
                className={`w-10 h-10 rounded-xl ${stat.color} items-center justify-center`}
              >
                {stat.icon}
              </View>
              <View className="flex flex-col justify-center">
                <Text className="text-zinc-100 text-lg font-semibold">
                  {stat.value}
                </Text>
                <Text className="text-zinc-500 text-xs">{stat.label}</Text>
              </View>
            </View>
          ))}
        </View>

        <Text className="text-zinc-400 text-sm mb-3 uppercase tracking-wider">Quick Actions</Text>
        <View className="bg-zinc-800 rounded-2xl overflow-hidden mb-6">
          <TouchableOpacity
            onPress={() => router.push('/invitations')}
            className="flex-row items-center px-4 py-4 border-b border-zinc-700/50"
            activeOpacity={0.7}
          >
            <View className="w-10 h-10 rounded-xl bg-blue-500/20 items-center justify-center">
              <IconUsers size={20} color="#3b82f6" />
            </View>
            <Text className="text-zinc-200 flex-1 ml-3">Team Invitations</Text>
            {pendingInvitations.length > 0 && (
              <View className="bg-red-500 px-2 py-0.5 rounded-full mr-2">
                <Text className="text-white text-xs font-bold">{pendingInvitations.length}</Text>
              </View>
            )}
            <IconChevronRight size={18} color="#52525b" />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.push('/notifications')}
            className="flex-row items-center px-4 py-4 border-b border-zinc-700/50"
            activeOpacity={0.7}
          >
            <View className="w-10 h-10 rounded-xl bg-green-500/20 items-center justify-center">
              <IconBell size={20} color="#22c55e" />
            </View>
            <Text className="text-zinc-200 flex-1 ml-3">Notifications</Text>
            <IconChevronRight size={18} color="#52525b" />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.push('/settings')}
            className="flex-row items-center px-4 py-4"
            activeOpacity={0.7}
          >
            <View className="w-10 h-10 rounded-xl bg-zinc-700/50 items-center justify-center">
              <IconSettings size={20} color="#71717a" />
            </View>
            <Text className="text-zinc-200 flex-1 ml-3">Settings</Text>
            <IconChevronRight size={18} color="#52525b" />
          </TouchableOpacity>
        </View>

        <Text className="text-zinc-400 text-sm mb-3 uppercase tracking-wider">Account</Text>
        <View className="bg-zinc-800 rounded-2xl overflow-hidden mb-6">
          <View className="flex-row items-center px-4 py-4 border-b border-zinc-700/50">
            <View className="w-10 h-10 rounded-xl bg-zinc-700/50 items-center justify-center">
              <IconMail size={20} color="#71717a" />
            </View>
            <Text className="text-zinc-200 flex-1 ml-3">Email</Text>
            <Text className="text-zinc-500">{user?.email || "No email"}</Text>
          </View>

          <View className="flex-row items-center px-4 py-4">
            <View className="w-10 h-10 rounded-xl bg-zinc-700/50 items-center justify-center">
              <IconInfoCircle size={20} color="#71717a" />
            </View>
            <Text className="text-zinc-200 flex-1 ml-3">Member since</Text>
            <Text className="text-zinc-500">
              {user?.createdAt ? new Date(user.createdAt).toLocaleDateString([], { month: 'short', year: 'numeric' }) : 'N/A'}
            </Text>
          </View>
        </View>

        <Text className="text-zinc-400 text-sm mb-3 uppercase tracking-wider">Support</Text>
        <View className="bg-zinc-800 rounded-2xl overflow-hidden mb-6">
          <TouchableOpacity
            className="flex-row items-center px-4 py-4 border-b border-zinc-700/50"
            activeOpacity={0.7}
          >
            <View className="w-10 h-10 rounded-xl bg-zinc-700/50 items-center justify-center">
              <IconHelpCircle size={20} color="#71717a" />
            </View>
            <Text className="text-zinc-200 flex-1 ml-3">Help & Support</Text>
            <IconChevronRight size={18} color="#52525b" />
          </TouchableOpacity>

          <View className="flex-row items-center px-4 py-4">
            <View className="w-10 h-10 rounded-xl bg-zinc-700/50 items-center justify-center">
              <IconInfoCircle size={20} color="#71717a" />
            </View>
            <Text className="text-zinc-200 flex-1 ml-3">Version</Text>
            <Text className="text-zinc-500">1.0.0</Text>
          </View>
        </View>

        <TouchableOpacity
          className="flex-row items-center justify-center bg-red-500/10 rounded-2xl px-4 py-4 mb-8"
          activeOpacity={0.7}
          onPress={handleLogout}
        >
          <IconLogout size={20} color="#ef4444" />
          <Text className="text-red-400 font-semibold ml-2">Log Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}
