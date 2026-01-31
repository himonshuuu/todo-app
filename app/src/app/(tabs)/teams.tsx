import {
  IconPlus,
  IconSearch,
} from "@tabler/icons-react-native";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, Text, TextInput, TouchableOpacity, View, ActivityIndicator } from "react-native";

import SelectMenu from "@/components/ui/SelectMenu";
import TitleBar from "@/components/ui/TitleBar";
import ActionMenu, { createEditAction, createDeleteAction, MenuPosition } from "@/components/ui/ActionMenu";
import { NewTeamModal, EditTeamModal, ConfirmModal } from "@/components/modals";
import { useTeamStore } from "@/stores/teamStore";
import { useUserStore } from "@/stores/userStore";
import TeamCard from "@/components/TeamCard";
import { Team } from "@/types/schema";

const filterOptions = ["All Teams", "My Teams", "Joined"];

export default function Teams() {
  const router = useRouter();
  const [selectedFilter, setSelectedFilter] = useState("All Teams");
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showNewTeamModal, setShowNewTeamModal] = useState(false);

  // Action menu state
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [menuPosition, setMenuPosition] = useState<MenuPosition>({ x: 0, y: 0 });
  const [showActionMenu, setShowActionMenu] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  // Edit form state
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editColor, setEditColor] = useState("");

  const { teams, fetchTeams, createTeam, updateTeam, deleteTeam, isLoading } = useTeamStore();
  const { user } = useUserStore();

  useEffect(() => {
    fetchTeams();
  }, []);

  const handleFilterSelect = (option: string) => {
    setSelectedFilter(option);
    setShowFilterDropdown(false);
  };

  const handleNewTeam = async (team: { name: string; color: string; description?: string }) => {
    await createTeam(team);
    setShowNewTeamModal(false);
  };

  // Long press handler
  const handleTeamLongPress = (team: Team, position: MenuPosition) => {
    setSelectedTeam(team);
    setEditName(team.name);
    setEditDescription(team.description || "");
    setEditColor(team.color);
    setMenuPosition(position);
    setShowActionMenu(true);
  };

  // Edit/delete handlers
  const handleEditTeam = async () => {
    if (selectedTeam) {
      await updateTeam(selectedTeam.id, {
        name: editName,
        description: editDescription,
        color: editColor,
      });
      setShowEditModal(false);
      setSelectedTeam(null);
    }
  };

  const handleDeleteTeam = async () => {
    if (selectedTeam) {
      await deleteTeam(selectedTeam.id);
      setShowDeleteConfirm(false);
      setSelectedTeam(null);
    }
  };

  const filteredTeams = teams.filter((team) =>
    team.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const isOwner = selectedTeam?.ownerId === user?.id;

  const actionMenuItems = [
    createEditAction(() => setShowEditModal(true)),
    ...(isOwner ? [createDeleteAction(() => setShowDeleteConfirm(true))] : []),
  ];

  return (
    <View className="flex-1 bg-zinc-900">
      <TitleBar
        title="Teams"
        onSettings={() => router.push("/settings")}
      />

      <ScrollView
        className="flex-1 px-4 pt-4"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        <View className="flex-row items-center bg-zinc-800 rounded-xl px-4 py-1 mb-6">
          <IconSearch size={20} color="#71717a" />
          <TextInput
            placeholder="Search teams..."
            placeholderTextColor="#71717a"
            value={searchQuery}
            onChangeText={setSearchQuery}
            className="flex-1 text-zinc-200 ml-3"
          />
        </View>

        <View className="flex-row items-center justify-between mb-3">
          <Text className="text-lg text-zinc-200 font-semibold">Teams</Text>
          <SelectMenu
            options={filterOptions}
            selected={selectedFilter}
            onSelect={handleFilterSelect}
            isOpen={showFilterDropdown}
            onToggle={() => setShowFilterDropdown(!showFilterDropdown)}
          />
        </View>

        {isLoading ? <ActivityIndicator color="#fff" /> :
          filteredTeams.length === 0 ? (
            <View className="items-center py-8 bg-zinc-800 rounded-2xl">
              <Text className="text-zinc-500">No teams found</Text>
            </View>
          ) : (
            filteredTeams.map((team) => (
              <TeamCard 
                key={team.id} 
                team={team} 
                onLongPress={handleTeamLongPress}
              />
            ))
          )}
      </ScrollView>

      <TouchableOpacity
        onPress={() => setShowNewTeamModal(true)}
        className="absolute bottom-24 right-6 w-12 h-12 rounded-full items-center justify-center bg-green-500/30"
        activeOpacity={0.8}
      >
        <IconPlus size={24} color="#ffffff" />
      </TouchableOpacity>

      <NewTeamModal
        visible={showNewTeamModal}
        onClose={() => setShowNewTeamModal(false)}
        onSubmit={handleNewTeam}
      />

      <ActionMenu
        visible={showActionMenu}
        onClose={() => setShowActionMenu(false)}
        items={actionMenuItems}
        position={menuPosition}
      />

      <EditTeamModal
        visible={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setSelectedTeam(null);
        }}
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
        danger
        onConfirm={handleDeleteTeam}
        onCancel={() => {
          setShowDeleteConfirm(false);
          setSelectedTeam(null);
        }}
      />
    </View>
  );
}
