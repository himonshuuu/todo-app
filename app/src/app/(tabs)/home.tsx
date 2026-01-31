import {
  IconCalendar,
  IconCheck,
  IconChevronRight,
  IconEdit,
  IconFlame,
  IconPlus,
  IconSearch,
  IconFolderPlus,
  IconTrash,
} from "@tabler/icons-react-native";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import {
  NewFolderModal,
  NewTaskModal,
  EditTaskModal,
  EditFolderModal,
  ConfirmModal,
} from "@/components/modals";
import TitleBar from "@/components/ui/TitleBar";
import ActionMenu, {
  createEditAction,
  createDeleteAction,
  MenuPosition,
} from "@/components/ui/ActionMenu";

import { TaskCard } from "@/components";
import { FolderCard } from "@/components/FolderCard";
import { useFolderStore } from "@/stores/folderStore";
import { useTaskStore } from "@/stores/taskStore";
import { useUserStore } from "@/stores/userStore";
import { CreateTaskInput, Folder, Task, UpdateTaskInput } from "@/types/schema";
import { MaterialIcons } from "@expo/vector-icons";
import { getColorOption } from "@/lib/utils";

export default function Home() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [showNewFolderModal, setShowNewFolderModal] = useState(false);
  const [showFabMenu, setShowFabMenu] = useState(false);
  const [showNewTaskModal, setShowNewTaskModal] = useState(false);
  const { user } = useUserStore();
  const {
    folders,
    fetchFolders,
    createFolder,
    updateFolder,
    deleteFolder,
    isLoading: foldersLoading,
  } = useFolderStore();
  const {
    tasks,
    fetchTasks,
    completeTask,
    uncompleteTask,
    createTask,
    updateTask,
    deleteTask,
    isLoading: tasksLoading,
  } = useTaskStore();

  // Action menu state
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [selectedFolder, setSelectedFolder] = useState<Folder | null>(null);
  const [menuPosition, setMenuPosition] = useState<MenuPosition>({
    x: 0,
    y: 0,
  });
  const [showTaskActionMenu, setShowTaskActionMenu] = useState(false);
  const [showFolderActionMenu, setShowFolderActionMenu] = useState(false);
  const [showEditTaskModal, setShowEditTaskModal] = useState(false);
  const [showEditFolderModal, setShowEditFolderModal] = useState(false);
  const [showDeleteTaskConfirm, setShowDeleteTaskConfirm] = useState(false);
  const [showDeleteFolderConfirm, setShowDeleteFolderConfirm] = useState(false);

  useEffect(() => {
    fetchFolders();
    fetchTasks();
  }, []);

  const upcomingTasks = useMemo(() => {
    return tasks.filter((t) => !t.completed).slice(0, 3);
  }, [tasks]);

  const completedCount = useMemo(() => {
    return tasks.filter((t) => t.completed).length;
  }, [tasks]);

  const todayCount = useMemo(() => {
    const today = new Date();
    return tasks.filter((t) => {
      if (!t.dueDate) return false;
      const dueDate = new Date(t.dueDate);
      return (
        dueDate.getDate() === today.getDate() &&
        dueDate.getMonth() === today.getMonth() &&
        dueDate.getFullYear() === today.getFullYear()
      );
    }).length;
  }, [tasks]);

  const quickStats = [
    {
      label: "Today",
      value: todayCount,
      icon: <IconCalendar size={16} color="#3b82f6" />,
    },
    {
      label: "Completed",
      value: completedCount,
      icon: <IconCheck size={16} color="#22c55e" />,
    },
    {
      label: "Streak",
      value: 7,
      icon: <IconFlame size={16} color="#f97316" />,
    },
  ];

  const filteredFolders = folders.filter((folder) =>
    folder.title.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handleToggleTask = async (id: string) => {
    const task = tasks.find((t) => t.id === id);
    if (task) {
      if (task.completed) {
        await uncompleteTask(id);
      } else {
        await completeTask(id);
      }
    }
  };

  const handleNewFolder = async (folder: {
    title: string;
    color: string;
    description?: string;
  }) => {
    await createFolder(folder);
    setShowNewFolderModal(false);
  };

  const handleNewTask = async (task: CreateTaskInput) => {
    await createTask(task);
    setShowNewTaskModal(false);
  };

  // Task long press handler
  const handleTaskLongPress = (id: string, position: MenuPosition) => {
    const task = tasks.find((t) => t.id === id);
    if (task) {
      setSelectedTask(task);
      setMenuPosition(position);
      setShowTaskActionMenu(true);
    }
  };

  // Folder long press handler
  const handleFolderLongPress = (folder: Folder, position: MenuPosition) => {
    setSelectedFolder(folder);
    setMenuPosition(position);
    setShowFolderActionMenu(true);
  };

  // Task edit/delete handlers
  const handleEditTask = (taskId: string, updates: UpdateTaskInput) => {
    updateTask(taskId, updates);
    setShowEditTaskModal(false);
    setSelectedTask(null);
  };

  const handleDeleteTask = async () => {
    if (selectedTask) {
      await deleteTask(selectedTask.id);
      setShowDeleteTaskConfirm(false);
      setSelectedTask(null);
    }
  };

  // Folder edit/delete handlers
  const handleEditFolder = (
    folderId: string,
    updates: { title: string; color: string; description?: string },
  ) => {
    updateFolder(folderId, updates);
    setShowEditFolderModal(false);
    setSelectedFolder(null);
  };

  const handleDeleteFolder = async () => {
    if (selectedFolder) {
      await deleteFolder(selectedFolder.id);
      setShowDeleteFolderConfirm(false);
      setSelectedFolder(null);
    }
  };

  const loading = foldersLoading || tasksLoading;

  const taskActionItems = [
    createEditAction(() => setShowEditTaskModal(true)),
    createDeleteAction(() => setShowDeleteTaskConfirm(true)),
  ];

  const folderActionItems = [
    createEditAction(() => setShowEditFolderModal(true)),
    createDeleteAction(() => setShowDeleteFolderConfirm(true)),
  ];

  return (
    <View className="flex-1 bg-zinc-900">
      <TitleBar title="Home" onSettings={() => router.push("/settings")} />

      <ScrollView
        className="flex-1 px-4 pt-4"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        <View className="mb-6">
          <Text className="text-zinc-400 text-sm">Good morning,</Text>
          <Text className="text-zinc-100 text-2xl font-bold">
            {user?.name || "User"} 👋
          </Text>
        </View>
        <View className="flex-row gap-3 mb-6">
          {quickStats.map((stat, index) => (
            <TouchableOpacity
              key={index}
              className="flex-1 bg-zinc-800 rounded-2xl p-4 items-center"
              activeOpacity={0.7}
            >
              <View className="flex-row items-center gap-2 mb-1">
                {stat.icon}
                <Text className="text-zinc-100 text-xl font-bold">
                  {stat.value}
                </Text>
              </View>
              <Text className="text-zinc-500 text-xs">{stat.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View className="flex-row items-center bg-zinc-800 rounded-xl px-4 py-1 mb-6">
          <IconSearch size={20} color="#71717a" />
          <TextInput
            placeholder="Search folders, tasks..."
            placeholderTextColor="#71717a"
            value={searchQuery}
            onChangeText={setSearchQuery}
            className="flex-1 text-zinc-200 ml-3"
          />
        </View>

        <View className="mb-6">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-lg text-zinc-200 font-semibold">
              Upcoming Tasks
            </Text>
            <TouchableOpacity
              onPress={() => router.push("/tasks")}
              className="flex-row items-center"
              activeOpacity={0.7}
            >
              <Text className="text-green-400 text-sm mr-1">See all</Text>
              <IconChevronRight size={16} color="#4ade80" />
            </TouchableOpacity>
          </View>

          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : upcomingTasks.length === 0 ? (
            <View className="items-center py-8 bg-zinc-800 rounded-2xl">
              <Text className="text-zinc-500">No upcoming tasks</Text>
            </View>
          ) : (
            upcomingTasks.map((task) => (
              <TaskCard
                key={task.id}
                id={task.id}
                title={task.title}
                dueDate={task.dueDate}
                priority={task.priority}
                completed={task.completed}
                folder={task.folder}
                team={task.team}
                onToggle={() => handleToggleTask(task.id)}
                onLongPress={handleTaskLongPress}
              />
            ))
          )}
        </View>

        <View className="flex-row items-center justify-between mb-3">
          <Text className="text-lg text-zinc-200 font-semibold">Folders</Text>
          <TouchableOpacity
            onPress={() => setShowNewFolderModal(true)}
            className="w-8 h-8 rounded-xl items-center justify-center bg-zinc-800 border border-zinc-700"
            activeOpacity={0.7}
          >
            <IconPlus size={16} color="#a1a1aa" />
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : filteredFolders.length === 0 ? (
          <View className="items-center py-8 bg-zinc-800 rounded-2xl">
            <Text className="text-zinc-500">No folders found</Text>
          </View>
        ) : (
          <View className="flex-row flex-wrap justify-between">
            {filteredFolders.map((item) => (
              <FolderCard
                key={item.id}
                folder={item}
                onLongPress={handleFolderLongPress}
              />
            ))}
          </View>
        )}
      </ScrollView>
      <View className="absolute bottom-24 right-6 flex-row items-end gap-3">
        {showFabMenu && (
          <View className="flex-row items-center gap-3 mr-2">
            <TouchableOpacity
              onPress={() => {
                setShowNewFolderModal(true);
                setShowFabMenu(false);
              }}
              className="w-12 h-12 rounded-full items-center justify-center bg-green-500/30"
              activeOpacity={0.8}
            >
              <IconFolderPlus size={22} color="#ffffff" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                setShowNewTaskModal(true);
                setShowFabMenu(false);
              }}
              className="w-12 h-12 rounded-full items-center justify-center bg-green-500/30"
              activeOpacity={0.8}
            >
              <MaterialIcons name="playlist-add" size={24} color="#ffffff" />
            </TouchableOpacity>
          </View>
        )}
        <TouchableOpacity
          onPress={() => setShowFabMenu((prev: boolean) => !prev)}
          className={`w-12 h-12 rounded-full items-center justify-center ${showFabMenu ? "bg-green-500/60" : "bg-green-500/30"}`}
          activeOpacity={0.9}
        >
          <IconPlus size={24} color="#ffffff" />
        </TouchableOpacity>
      </View>

      <NewFolderModal
        visible={showNewFolderModal}
        onClose={() => setShowNewFolderModal(false)}
        onSubmit={handleNewFolder}
      />
      <NewTaskModal
        visible={showNewTaskModal}
        isFolderPage={false}
        onClose={() => setShowNewTaskModal(false)}
        onSubmit={handleNewTask}
      />

      <ActionMenu
        visible={showTaskActionMenu}
        onClose={() => setShowTaskActionMenu(false)}
        items={taskActionItems}
        position={menuPosition}
      />

      <ActionMenu
        visible={showFolderActionMenu}
        onClose={() => setShowFolderActionMenu(false)}
        items={folderActionItems}
        position={menuPosition}
      />

      <EditTaskModal
        visible={showEditTaskModal}
        task={selectedTask}
        onClose={() => {
          setShowEditTaskModal(false);
          setSelectedTask(null);
        }}
        onSubmit={handleEditTask}
      />

      <EditFolderModal
        visible={showEditFolderModal}
        folder={selectedFolder}
        onClose={() => {
          setShowEditFolderModal(false);
          setSelectedFolder(null);
        }}
        onSubmit={handleEditFolder}
      />

      <ConfirmModal
        visible={showDeleteTaskConfirm}
        title="Delete Task?"
        description="This action cannot be undone."
        confirmText="Delete"
        danger
        onConfirm={handleDeleteTask}
        onCancel={() => {
          setShowDeleteTaskConfirm(false);
          setSelectedTask(null);
        }}
      />

      <ConfirmModal
        visible={showDeleteFolderConfirm}
        title="Delete Folder?"
        description="This will also delete all tasks in this folder. This action cannot be undone."
        confirmText="Delete"
        danger
        onConfirm={handleDeleteFolder}
        onCancel={() => {
          setShowDeleteFolderConfirm(false);
          setSelectedFolder(null);
        }}
      />
    </View>
  );
}
