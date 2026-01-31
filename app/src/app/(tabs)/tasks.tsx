import { IconPlus, IconSearch } from "@tabler/icons-react-native";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { NewTaskModal, EditTaskModal, ConfirmModal } from "@/components/modals";
import TaskCard from "@/components/TaskCard";
import SelectMenu from "@/components/ui/SelectMenu";
import TitleBar from "@/components/ui/TitleBar";
import ActionMenu, {
  createEditAction,
  createDeleteAction,
  MenuPosition,
} from "@/components/ui/ActionMenu";

import { useTaskStore } from "@/stores/taskStore";
import { CreateTaskInput, Task, UpdateTaskInput } from "@/types/schema";

const filterOptions = ["Upcoming", "Today", "Completed", "All"];

export default function Tasks() {
  const router = useRouter();
  const [selectedFilter, setSelectedFilter] = useState("Upcoming");
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showNewTaskModal, setShowNewTaskModal] = useState(false);

  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [menuPosition, setMenuPosition] = useState<MenuPosition>({
    x: 0,
    y: 0,
  });
  const [showActionMenu, setShowActionMenu] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const {
    tasks,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    completeTask,
    uncompleteTask,
    isLoading,
  } = useTaskStore();

  useEffect(() => {
    fetchTasks();
  }, []);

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

  const handleFilterSelect = (option: string) => {
    setSelectedFilter(option);
    setShowFilterDropdown(false);
  };

  const handleNewTask = async (task: CreateTaskInput) => {
    await createTask(task);
    setShowNewTaskModal(false);
  };

  const handleTaskLongPress = (id: string, position: MenuPosition) => {
    const task = tasks.find((t) => t.id === id);
    if (task) {
      setSelectedTask(task);
      setMenuPosition(position);
      setShowActionMenu(true);
    }
  };

  const handleEditTask = (taskId: string, updates: UpdateTaskInput) => {
    updateTask(taskId, updates);
    setShowEditModal(false);
    setSelectedTask(null);
  };

  const handleDeleteTask = async () => {
    if (selectedTask) {
      await deleteTask(selectedTask.id);
      setShowDeleteConfirm(false);
      setSelectedTask(null);
    }
  };

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesSearch = task.title
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      if (!matchesSearch) return false;

      if (selectedFilter === "Completed") return task.completed;
      if (selectedFilter === "Upcoming") return !task.completed;
      if (selectedFilter === "Today") {
        const taskDate = task.dueDate ? new Date(task.dueDate) : null;
        const today = new Date();
        return (
          !task.completed &&
          taskDate &&
          taskDate.getDate() === today.getDate() &&
          taskDate.getMonth() === today.getMonth() &&
          taskDate.getFullYear() === today.getFullYear()
        );
      }
      return true;
    });
  }, [tasks, searchQuery, selectedFilter]);

  const actionMenuItems = [
    createEditAction(() => setShowEditModal(true)),
    createDeleteAction(() => setShowDeleteConfirm(true)),
  ];

  return (
    <View className="flex-1 bg-zinc-900">
      <TitleBar title="Tasks" onSettings={() => router.push("/settings")} />

      <View className="flex-1 px-4 pt-4">
        <View className="flex-row items-center bg-zinc-800 rounded-xl px-4 py-1 mb-6">
          <IconSearch size={20} color="#71717a" />
          <TextInput
            placeholder="Search tasks..."
            placeholderTextColor="#71717a"
            value={searchQuery}
            onChangeText={setSearchQuery}
            className="flex-1 text-zinc-200 ml-3"
          />
        </View>

        <View className="flex-row items-center justify-between mb-3">
          <Text className="text-lg text-zinc-200 font-semibold">Tasks</Text>
          <SelectMenu
            options={filterOptions}
            selected={selectedFilter}
            onSelect={handleFilterSelect}
            isOpen={showFilterDropdown}
            onToggle={() => setShowFilterDropdown(!showFilterDropdown)}
          />
        </View>

        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 100 }}
          >
            {filteredTasks.length === 0 ? (
              <View className="items-center py-8 bg-zinc-800 rounded-2xl">
                <Text className="text-zinc-500">No tasks found</Text>
              </View>
            ) : (
              filteredTasks.map((task) => (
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
          </ScrollView>
        )}
      </View>

      <TouchableOpacity
        onPress={() => setShowNewTaskModal(true)}
        className="absolute bottom-24 right-6 w-12 h-12 rounded-full items-center justify-center bg-green-500/30"
        activeOpacity={0.8}
      >
        <IconPlus size={24} color="#ffffff" />
      </TouchableOpacity>

      <NewTaskModal
        visible={showNewTaskModal}
        isFolderPage={false}
        onClose={() => setShowNewTaskModal(false)}
        onSubmit={handleNewTask}
      />

      <ActionMenu
        visible={showActionMenu}
        onClose={() => setShowActionMenu(false)}
        items={actionMenuItems}
        position={menuPosition}
      />

      <EditTaskModal
        visible={showEditModal}
        task={selectedTask}
        onClose={() => {
          setShowEditModal(false);
          setSelectedTask(null);
        }}
        onSubmit={handleEditTask}
      />

      <ConfirmModal
        visible={showDeleteConfirm}
        title="Delete Task?"
        description="This action cannot be undone."
        confirmText="Delete"
        danger
        onConfirm={handleDeleteTask}
        onCancel={() => {
          setShowDeleteConfirm(false);
          setSelectedTask(null);
        }}
      />
    </View>
  );
}
