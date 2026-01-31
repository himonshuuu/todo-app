import {
  IconChevronLeft,
  IconCrown,
  IconDotsVertical,
  IconEdit,
  IconPlus,
  IconTrash,
  IconUserCircle,
  IconUsers,
} from "@tabler/icons-react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import AddTeamMemberModal from "@/components/modals/AddTeamMemberModal";
import EditTeamModal from "@/components/modals/EditTeamModal";
import { getColorOption } from "@/lib/utils";
import { useInvitationStore } from "@/stores/invitationStore";
import { useTeamMemberStore } from "@/stores/teamMemberStore";
import { useTeamStore } from "@/stores/teamStore";
import { useUserStore } from "@/stores/userStore";
import ConfirmModal from "@/components/modals/ConfirmModal";
import { PermissionGate } from "@/components/PermissionGate";
import { TeamPermission } from "@/lib/rbac/permissions";
import { useRBAC } from "@/lib/rbac/useRBAC";

export default function TeamDetail() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const { teams, fetchTeam, updateTeam, deleteTeam } = useTeamStore();
  const {
    members,
    fetchMembers,
    removeMember,
    isLoading: membersLoading,
  } = useTeamMemberStore();
  const { createInvitation, isLoading: invitationLoading } =
    useInvitationStore();
  const { user } = useUserStore();
  const { can } = useRBAC(id);

  useEffect(() => {
    if (id) {
      fetchTeam(id);
      fetchMembers(id);
    }
  }, [id]);

  const team = useMemo(() => teams.find((t) => t.id === id), [teams, id]);

  const [showMenu, setShowMenu] = useState(false);
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const [inviteEmail, setInviteEmail] = useState("");
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editColor, setEditColor] = useState("");

  const getRoleIcon = (role: string) => {
    switch (role.toLowerCase()) {
      case "owner":
      case "admin":
        return <IconCrown size={14} color="#eab308" />;
      default:
        return null;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role.toLowerCase()) {
      case "owner":
      case "admin":
        return "text-yellow-400";
      default:
        return "text-zinc-500";
    }
  };

  const handleInviteMember = async () => {
    if (inviteEmail.trim() && id) {
      try {
        await createInvitation(id, { email: inviteEmail.trim() });
        setInviteEmail("");
        setShowAddMemberModal(false);
      } catch (error) {
        console.error("Failed to invite member:", error);
      }
    }
  };

  const handleRemoveMember = async (userId: string) => {
    if (id) {
      try {
        await removeMember(id, userId);
      } catch (error) {
        console.error("Failed to remove member:", error);
      }
    }
  };

  const handleEditTeam = async () => {
    if (!team) return;
    await updateTeam(team.id, {
      name: editName,
      description: editDescription,
      color: editColor,
    });
    setShowEditModal(false);
  };

  const handleDeleteTeam = async () => {
    if (!team) return;
    await deleteTeam(team.id);
    setShowDeleteConfirm(false);
    router.back();
  };

  const openEditModal = () => {
    if (team) {
      setEditName(team.name);
      setEditDescription(team.description || "");
      setEditColor(team.color);
    }
    setShowMenu(false);
    setShowEditModal(true);
  };

  const openDeleteConfirm = () => {
    setShowMenu(false);
    setShowDeleteConfirm(true);
  };

  if (!team) {
    return (
      <View className="flex-1 bg-zinc-900 justify-center items-center">
        <ActivityIndicator color="#fff" />
      </View>
    );
  }

  const colorClass = getColorOption(team.color)?.color || "bg-purple-200/30";
  const isOwner = team.ownerId === user?.id;

  return (
    <View className="flex-1 bg-zinc-900">
      <View className="flex-row items-center justify-between px-4 pt-12 pb-4">
        <TouchableOpacity
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-zinc-800 items-center justify-center"
          activeOpacity={0.7}
        >
          <IconChevronLeft size={24} color="#ffffff" />
        </TouchableOpacity>

        <View className="relative">
          <TouchableOpacity
            onPress={() => setShowMenu(!showMenu)}
            className="w-10 h-10 rounded-full bg-zinc-800 items-center justify-center"
            activeOpacity={0.7}
          >
            <IconDotsVertical size={20} color="#a1a1aa" />
          </TouchableOpacity>

          {showMenu && (
            <View className="absolute top-12 right-0 bg-zinc-800 rounded-xl overflow-hidden w-40 z-50">
              <PermissionGate permission={TeamPermission.TEAM_UPDATE} teamId={id}>
                <TouchableOpacity
                  onPress={openEditModal}
                  className="flex-row items-center px-4 py-3 border-b border-zinc-700"
                  activeOpacity={0.7}
                >
                  <IconEdit size={18} color="#a1a1aa" />
                  <Text className="text-zinc-200 ml-3">Edit Team</Text>
                </TouchableOpacity>
              </PermissionGate>

              <PermissionGate permission={TeamPermission.TEAM_DELETE} teamId={id}>
                <TouchableOpacity
                  onPress={openDeleteConfirm}
                  className="flex-row items-center px-4 py-3"
                  activeOpacity={0.7}
                >
                  <IconTrash size={18} color="#ef4444" />
                  <Text className="text-red-400 ml-3">Delete Team</Text>
                </TouchableOpacity>
              </PermissionGate>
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

      <View className="items-center px-4 mb-6">
        <View
          className={`w-20 h-20 rounded-2xl ${colorClass} items-center justify-center mb-4`}
        >
          <IconUsers size={40} color="#000000" />
        </View>
        <Text className="text-zinc-100 text-2xl font-bold">{team.name}</Text>
        {team.description && (
          <Text className="text-zinc-500 text-sm mt-1 text-center px-8">
            {team.description}
          </Text>
        )}
        <Text className="text-zinc-400 text-xs mt-2">
          {members.length} {members.length === 1 ? "member" : "members"}
        </Text>
      </View>

      <View className="flex-1 px-4">
        <View className="flex-row items-center justify-between mb-4">
          <Text className="text-lg text-zinc-200 font-semibold">Members</Text>
          <PermissionGate permission={TeamPermission.MEMBER_INVITE} teamId={id}>
            <TouchableOpacity
              onPress={() => setShowAddMemberModal(true)}
              className="w-8 h-8 rounded-xl items-center justify-center bg-zinc-800 border border-zinc-700"
              activeOpacity={0.7}
            >
              <IconPlus size={16} color="#a1a1aa" />
            </TouchableOpacity>
          </PermissionGate>
        </View>

        {membersLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 100 }}
          >
            {members.map((member) => (
              <View
                key={member.id}
                className="flex-row items-center bg-zinc-800 rounded-xl p-4 mb-3"
              >
                <View className="w-12 h-12 rounded-full bg-zinc-700 items-center justify-center mr-3">
                  <IconUserCircle size={28} color="#a1a1aa" />
                </View>
                <View className="flex-1">
                  <View className="flex-row items-center gap-2">
                    <Text className="text-zinc-200 font-medium">
                      {member.user?.name || "Unknown"}
                    </Text>
                    {getRoleIcon(member.role)}
                  </View>
                  {member.user?.email && (
                    <Text className="text-zinc-500 text-xs">
                      {member.user.email}
                    </Text>
                  )}
                  <Text
                    className={`text-xs mt-1 capitalize ${getRoleColor(member.role)}`}
                  >
                    {member.role}
                  </Text>
                </View>
                {member.userId !== user?.id && (
                  <PermissionGate permission={TeamPermission.MEMBER_REMOVE} teamId={id}>
                    <TouchableOpacity
                      onPress={() => handleRemoveMember(member.userId)}
                      className="w-8 h-8 rounded-full bg-red-500/20 items-center justify-center"
                      activeOpacity={0.7}
                    >
                      <IconTrash size={16} color="#ef4444" />
                    </TouchableOpacity>
                  </PermissionGate>
                )}
              </View>
            ))}
          </ScrollView>
        )}
      </View>

      <PermissionGate permission={TeamPermission.MEMBER_INVITE} teamId={id}>
        <TouchableOpacity
          onPress={() => setShowAddMemberModal(true)}
          className="absolute bottom-8 right-6 w-12 h-12 rounded-full items-center justify-center bg-green-500/30"
          activeOpacity={0.8}
        >
          <IconPlus size={24} color="#ffffff" />
        </TouchableOpacity>
      </PermissionGate>

      <AddTeamMemberModal
        visible={showAddMemberModal}
        onClose={() => setShowAddMemberModal(false)}
        onSubmit={handleInviteMember}
      />

      <EditTeamModal
        visible={showEditModal}
        onClose={() => setShowEditModal(false)}
        name={editName}
        description={editDescription}
        color={editColor}
        setName={setEditName}
        setDescription={setEditDescription}
        setColor={setEditColor}
        onSubmit={handleEditTeam}
      />

      <ConfirmModal
        visible={showDeleteConfirm}
        title="Delete Team?"
        description="This action cannot be undone. All team data will be permanently removed."
        confirmText="Delete"
        cancelText="Cancel"
        danger={true}
        onConfirm={handleDeleteTeam}
        onCancel={() => setShowDeleteConfirm(false)}
        confirmDisabled={false}
        loading={false}
      />
    </View>
  );
}
