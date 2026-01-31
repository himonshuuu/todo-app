import {
  IconCheck,
  IconChevronLeft,
  IconClock,
  IconInbox,
  IconSend,
  IconUsers,
  IconX,
} from "@tabler/icons-react-native";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { useInvitationStore } from "@/stores/invitationStore";
import { useTeamStore } from "@/stores/teamStore";
import { useUserStore } from "@/stores/userStore";
import { getColorOption } from "@/lib/utils";
import { TeamInvitation } from "@/types/schema";

const getTimeAgo = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
};

type TabType = "received" | "sent";

export default function Invitations() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>("received");

  const {
    invitations,
    isLoading,
    fetchMyInvitations,
    acceptInvitation,
    declineInvitation,
    deleteInvitation,
  } = useInvitationStore();
  const { fetchTeams } = useTeamStore();
  const { user } = useUserStore();

  useEffect(() => {
    fetchMyInvitations();
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchMyInvitations();
    setRefreshing(false);
  };

  const handleAccept = async (invitation: TeamInvitation) => {
    setProcessingId(invitation.id);
    try {
      await acceptInvitation(invitation.id);
      await fetchTeams();
      Alert.alert(
        "Success",
        `You've joined ${invitation.team?.name || "the team"}!`,
      );
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to accept invitation");
    } finally {
      setProcessingId(null);
    }
  };

  const handleDecline = async (invitation: TeamInvitation) => {
    Alert.alert(
      "Decline Invitation",
      `Are you sure you want to decline the invitation to join ${invitation.team?.name || "this team"}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Decline",
          style: "destructive",
          onPress: async () => {
            setProcessingId(invitation.id);
            try {
              await declineInvitation(invitation.id);
            } catch (error: any) {
              Alert.alert(
                "Error",
                error.message || "Failed to decline invitation",
              );
            } finally {
              setProcessingId(null);
            }
          },
        },
      ],
    );
  };

  const handleCancelInvitation = async (invitation: TeamInvitation) => {
    Alert.alert(
      "Cancel Invitation",
      `Are you sure you want to cancel this invitation?`,
      [
        { text: "No", style: "cancel" },
        {
          text: "Yes, Cancel",
          style: "destructive",
          onPress: async () => {
            setProcessingId(invitation.id);
            try {
              await deleteInvitation(invitation.id);
            } catch (error: any) {
              Alert.alert(
                "Error",
                error.message || "Failed to cancel invitation",
              );
            } finally {
              setProcessingId(null);
            }
          },
        },
      ],
    );
  };

  const receivedInvitations = invitations.filter(
    (i) => i.invitedId === user?.id && i.status === "pending",
  );
  const sentInvitations = invitations.filter(
    (i) => i.invitedById === user?.id && i.status === "pending",
  );

  const totalPending = receivedInvitations.length + sentInvitations.length;

  const renderReceivedInvitation = (invitation: TeamInvitation) => (
    <View
      key={invitation.id}
      className="bg-zinc-800 rounded-2xl overflow-hidden mb-4"
    >
      <View
        className={`flex-row items-center px-4 py-3 ${getColorOption(invitation.team?.color)?.color || "bg-zinc-700"}`}
      >
        <IconUsers size={24} color="#000000" />
        <View className="ml-3 flex-1">
          <Text className="text-black font-semibold text-lg">
            {invitation.team?.name || "Unknown Team"}
          </Text>
        </View>
      </View>

      <View className="px-4 py-4">
        <View className="flex-row items-center mb-3">
          <Text className="text-zinc-400 text-sm">Invited by </Text>
          <Text className="text-zinc-200 text-sm font-medium">
            {invitation.invitedBy?.name || "Unknown"}
          </Text>
        </View>

        <View className="flex-row items-center mb-4">
          <View className="bg-zinc-700 px-3 py-1 rounded-full mr-2">
            <Text className="text-zinc-300 text-xs capitalize">
              {invitation.role}
            </Text>
          </View>
          <Text className="text-zinc-500 text-xs">
            {getTimeAgo(invitation.createdAt)}
          </Text>
        </View>

        <View className="flex-row gap-3">
          <TouchableOpacity
            onPress={() => handleDecline(invitation)}
            disabled={processingId === invitation.id}
            className="flex-1 flex-row items-center justify-center py-3 rounded-xl bg-zinc-700"
            activeOpacity={0.7}
          >
            <IconX size={18} color="#ef4444" />
            <Text className="text-red-400 font-medium ml-2">Decline</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => handleAccept(invitation)}
            disabled={processingId === invitation.id}
            className="flex-1 flex-row items-center justify-center py-3 rounded-xl bg-green-500"
            activeOpacity={0.7}
          >
            {processingId === invitation.id ? (
              <ActivityIndicator size="small" color="#ffffff" />
            ) : (
              <>
                <IconCheck size={18} color="#ffffff" />
                <Text className="text-white font-medium ml-2">Accept</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderSentInvitation = (invitation: TeamInvitation) => (
    <View
      key={invitation.id}
      className="bg-zinc-800 rounded-2xl overflow-hidden mb-4"
    >
      <View
        className={`flex-row items-center px-4 py-3 ${getColorOption(invitation.team?.color)?.color || "bg-zinc-700"}`}
      >
        <IconUsers size={24} color="#000000" />
        <View className="ml-3 flex-1">
          <Text className="text-black font-semibold text-lg">
            {invitation.team?.name || "Unknown Team"}
          </Text>
        </View>
      </View>

      <View className="px-4 py-4">
        <View className="flex-row items-center mb-3">
          <Text className="text-zinc-400 text-sm">Sent to </Text>
          <Text className="text-zinc-200 text-sm font-medium">
            {invitation.email || "a user"}
          </Text>
        </View>

        <View className="flex-row items-center mb-4">
          <View className="bg-zinc-700 px-3 py-1 rounded-full mr-2">
            <Text className="text-zinc-300 text-xs capitalize">
              {invitation.role}
            </Text>
          </View>
          <View className="flex-row items-center bg-amber-500/20 px-3 py-1 rounded-full mr-2">
            <IconClock size={12} color="#f59e0b" />
            <Text className="text-amber-400 text-xs ml-1">Pending</Text>
          </View>
          <Text className="text-zinc-500 text-xs">
            {getTimeAgo(invitation.createdAt)}
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => handleCancelInvitation(invitation)}
          disabled={processingId === invitation.id}
          className="flex-row items-center justify-center py-3 rounded-xl bg-zinc-700"
          activeOpacity={0.7}
        >
          {processingId === invitation.id ? (
            <ActivityIndicator size="small" color="#ef4444" />
          ) : (
            <>
              <IconX size={18} color="#ef4444" />
              <Text className="text-red-400 font-medium ml-2">
                Cancel Invitation
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );

  const currentInvitations =
    activeTab === "received" ? receivedInvitations : sentInvitations;
  const emptyMessage =
    activeTab === "received"
      ? {
          title: "No received invitations",
          subtitle:
            "When someone invites you to join their team, it will appear here",
        }
      : {
          title: "No sent invitations",
          subtitle: "Invitations you send to others will appear here",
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
          <Text className="text-zinc-100 text-xl font-semibold">
            Invitations
          </Text>
          {totalPending > 0 && (
            <Text className="text-zinc-500 text-xs">
              {totalPending} pending
            </Text>
          )}
        </View>

        <View className="w-10" />
      </View>

      <View className="flex-row px-4 pt-4 gap-3">
        <TouchableOpacity
          onPress={() => setActiveTab("received")}
          className={`flex-1 flex-row items-center justify-center py-3 rounded-xl ${activeTab === "received" ? "bg-blue-500" : "bg-zinc-800"}`}
          activeOpacity={0.7}
        >
          <IconInbox
            size={18}
            color={activeTab === "received" ? "#ffffff" : "#a1a1aa"}
          />
          <Text
            className={`font-medium ml-2 ${activeTab === "received" ? "text-white" : "text-zinc-400"}`}
          >
            Received
          </Text>
          {receivedInvitations.length > 0 && (
            <View
              className={`ml-2 px-2 py-0.5 rounded-full ${activeTab === "received" ? "bg-white/20" : "bg-red-500"}`}
            >
              <Text className="text-white text-xs font-bold">
                {receivedInvitations.length}
              </Text>
            </View>
          )}
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setActiveTab("sent")}
          className={`flex-1 flex-row items-center justify-center py-3 rounded-xl ${activeTab === "sent" ? "bg-blue-500" : "bg-zinc-800"}`}
          activeOpacity={0.7}
        >
          <IconSend
            size={18}
            color={activeTab === "sent" ? "#ffffff" : "#a1a1aa"}
          />
          <Text
            className={`font-medium ml-2 ${activeTab === "sent" ? "text-white" : "text-zinc-400"}`}
          >
            Sent
          </Text>
          {sentInvitations.length > 0 && (
            <View
              className={`ml-2 px-2 py-0.5 rounded-full ${activeTab === "sent" ? "bg-white/20" : "bg-zinc-600"}`}
            >
              <Text className="text-white text-xs font-bold">
                {sentInvitations.length}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {isLoading && invitations.length === 0 ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#ffffff" />
        </View>
      ) : currentInvitations.length === 0 ? (
        <View className="flex-1 items-center justify-center px-8">
          <View className="w-20 h-20 rounded-full bg-zinc-800 items-center justify-center mb-4">
            {activeTab === "received" ? (
              <IconInbox size={40} color="#52525b" />
            ) : (
              <IconSend size={40} color="#52525b" />
            )}
          </View>
          <Text className="text-zinc-400 text-lg font-medium mb-2">
            {emptyMessage.title}
          </Text>
          <Text className="text-zinc-600 text-center">
            {emptyMessage.subtitle}
          </Text>
        </View>
      ) : (
        <ScrollView
          className="flex-1 px-4 pt-4"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 32 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor="#ffffff"
            />
          }
        >
          {activeTab === "received"
            ? receivedInvitations.map(renderReceivedInvitation)
            : sentInvitations.map(renderSentInvitation)}
        </ScrollView>
      )}
    </View>
  );
}
