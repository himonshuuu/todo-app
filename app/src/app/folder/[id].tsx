import {
  IconChevronLeft,
  IconDotsVertical,
  IconFolder,
  IconPlus,
} from "@tabler/icons-react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { TaskCard } from "@/components";
import { NewTaskModal } from "@/components/modals";
import { getColorOption } from "@/lib/utils";
import { useFolderStore } from "@/stores/folderStore";
import { useTaskStore } from "@/stores/taskStore";
import { CreateTaskInput } from "@/types/schema";

export default function FolderDetail() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const { folders, fetchFolder } = useFolderStore();
  const {
    tasks,
    fetchTasks,
    createTask,
    completeTask,
    uncompleteTask,
    isLoading: tasksLoading,
  } = useTaskStore();

  useEffect(() => {
    if (id) {
      fetchFolder(id);
      fetchTasks({ folderId: id });
    }
  }, [id]);

  const folder = useMemo(() => folders.find((f) => f.id === id), [folders, id]);

  const folderTasks = useMemo(
    () => tasks.filter((t) => t.folderId === id),
    [tasks, id],
  );

  const [showAddTaskModal, setShowAddTaskModal] = useState(false);

  const completedCount = folderTasks.filter((t) => t.completed).length;
  const progress =
    folderTasks.length > 0
      ? Math.round((completedCount / folderTasks.length) * 100)
      : 0;

  const handleToggleTask = async (taskId: string) => {
    const task = folderTasks.find((t) => t.id === taskId);
    if (task) {
      if (task.completed) {
        await uncompleteTask(taskId);
      } else {
        await completeTask(taskId);
      }
    }
  };

  const handleAddTask = async (task: CreateTaskInput) => {
    await createTask({ ...task, folderId: id! });
    setShowAddTaskModal(false);
  };

  if (!folder) {
    return (
      <View className="flex-1 bg-zinc-900 justify-center items-center">
        <Text className="text-zinc-500">Folder not found</Text>
        <TouchableOpacity onPress={() => router.back()} className="mt-4">
          <Text className="text-blue-500">Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const colorClass = getColorOption(folder.color)?.color || "bg-zinc-500";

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
        <TouchableOpacity
          className="w-10 h-10 rounded-full bg-zinc-800 items-center justify-center"
          activeOpacity={0.7}
        >
          <IconDotsVertical size={20} color="#a1a1aa" />
        </TouchableOpacity>
      </View>

      <View className="items-center px-4 mb-6">
        <View
          className={`w-20 h-20 rounded-2xl ${colorClass} items-center justify-center mb-4`}
        >
          <IconFolder size={40} color="#000000" />
        </View>
        <Text className="text-zinc-100 text-2xl font-bold">{folder.title}</Text>
        {folder.description && (
          <Text className="text-zinc-500 text-sm mt-1 text-center px-8">
            {folder.description}
          </Text>
        )}
        <Text className="text-zinc-500 text-sm mt-1">
          {completedCount}/{folderTasks.length} completed
        </Text>
        <View className="w-48 h-2 bg-zinc-700 rounded-full mt-4 overflow-hidden">
          <View
            className="h-full bg-green-500/50"
            style={{ width: `${progress}%` }}
          />
        </View>
        <Text className="text-zinc-400 text-xs mt-2">{progress}% complete</Text>
      </View>

      <View className="flex-1 px-4">
        <View className="flex-row items-center justify-between mb-4">
          <Text className="text-lg text-zinc-200 font-semibold">Tasks</Text>
          <TouchableOpacity
            onPress={() => setShowAddTaskModal(true)}
            className="w-8 h-8 rounded-xl items-center justify-center bg-zinc-800 border border-zinc-700"
            activeOpacity={0.7}
          >
            <IconPlus size={16} color="#a1a1aa" />
          </TouchableOpacity>
        </View>

        {tasksLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 100 }}
          >
            {folderTasks.length === 0 ? (
              <View className="items-center py-8 bg-zinc-800 rounded-2xl">
                <Text className="text-zinc-500">No tasks yet</Text>
                <TouchableOpacity
                  onPress={() => setShowAddTaskModal(true)}
                  className="mt-4 px-4 py-2 bg-green-500/30 rounded-full"
                  activeOpacity={0.7}
                >
                  <Text className="text-green-400">Add your first task</Text>
                </TouchableOpacity>
              </View>
            ) : (
              folderTasks.map((task) => (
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
                />
              ))
            )}
          </ScrollView>
        )}
      </View>

      <TouchableOpacity
        onPress={() => setShowAddTaskModal(true)}
        className="absolute bottom-8 right-6 w-12 h-12 rounded-full items-center justify-center bg-green-500/30"
        activeOpacity={0.8}
      >
        <IconPlus size={24} color="#ffffff" />
      </TouchableOpacity>

      <NewTaskModal
        visible={showAddTaskModal}
        isFolderPage={true}
        folderId={id}
        onClose={() => setShowAddTaskModal(false)}
        onSubmit={handleAddTask}
      />
    </View>
  );
}
