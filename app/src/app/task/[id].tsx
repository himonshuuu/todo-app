import {
  IconCalendar,
  IconCheck,
  IconChevronLeft,
  IconClock,
  IconDotsVertical,
  IconEdit,
  IconFolder,
  IconMessage,
  IconPlus,
  IconSend,
  IconTag,
  IconTrash,
  IconUser,
  IconX,
} from "@tabler/icons-react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { useTaskStore } from "@/stores/taskStore";
import { useCommentStore } from "@/stores/commentStore";
import { useActivityStore } from "@/stores/activityStore";
import { getColorOption, titleString } from "@/lib/utils";

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case "HIGH":
      return { bg: "bg-red-500/20", text: "text-red-400" };
    case "MEDIUM":
      return { bg: "bg-yellow-500/20", text: "text-yellow-400" };
    case "LOW":
      return { bg: "bg-green-500/20", text: "text-green-400" };
    default:
      return { bg: "bg-zinc-500/20", text: "text-zinc-400" };
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case "COMPLETED":
      return { bg: "bg-green-500/20", text: "text-green-400" };
    case "IN_PROGRESS":
      return { bg: "bg-blue-500/20", text: "text-blue-400" };
    case "REVIEW":
      return { bg: "bg-purple-500/20", text: "text-purple-400" };
    case "ARCHIVED":
      return { bg: "bg-zinc-500/20", text: "text-zinc-400" };
    default:
      return { bg: "bg-zinc-700", text: "text-zinc-300" };
  }
};

const formatDate = (dateString: string | null) => {
  if (!dateString) return null;
  const date = new Date(dateString);
  return date.toLocaleDateString([], {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
};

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

export default function TaskDetail() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState<
    "details" | "comments" | "activity"
  >("details");
  const [newComment, setNewComment] = useState("");
  const [showMenu, setShowMenu] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const {
    currentTask,
    fetchTask,
    completeTask,
    uncompleteTask,
    deleteTask,
    isLoading: taskLoading,
  } = useTaskStore();
  const {
    comments,
    fetchComments,
    createComment,
    isLoading: commentsLoading,
  } = useCommentStore();
  const { taskActivities, fetchTaskActivities } = useActivityStore();

  useEffect(() => {
    if (id) {
      fetchTask(id);
      fetchComments(id);
      fetchTaskActivities(id);
    }
  }, [id]);

  const handleToggleComplete = async () => {
    if (!currentTask) return;
    if (currentTask.completed) {
      await uncompleteTask(currentTask.id);
    } else {
      await completeTask(currentTask.id);
    }
    fetchTask(id!);
  };

  const handleSendComment = async () => {
    if (!newComment.trim() || !id) return;
    await createComment(id, newComment.trim());
    setNewComment("");
  };

  const handleDelete = async () => {
    if (!currentTask) return;
    await deleteTask(currentTask.id);
    setShowDeleteConfirm(false);
    router.back();
  };

  if (taskLoading && !currentTask) {
    return (
      <View className="flex-1 bg-zinc-900 items-center justify-center">
        <ActivityIndicator size="large" color="#ffffff" />
      </View>
    );
  }

  if (!currentTask) {
    return (
      <View className="flex-1 bg-zinc-900 items-center justify-center">
        <Text className="text-zinc-500">Task not found</Text>
        <TouchableOpacity onPress={() => router.back()} className="mt-4">
          <Text className="text-blue-500">Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const priorityStyle = getPriorityColor(currentTask.priority);
  const statusStyle = getStatusColor(currentTask.status);

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-zinc-900"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View className="flex-row items-center justify-between px-4 pt-12 pb-4">
        <TouchableOpacity
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-zinc-800 items-center justify-center"
          activeOpacity={0.7}
        >
          <IconChevronLeft size={24} color="#ffffff" />
        </TouchableOpacity>

        <View className="flex-row items-center gap-2">
          <TouchableOpacity
            onPress={handleToggleComplete}
            className={`px-4 py-2 rounded-full flex-row items-center ${currentTask.completed ? "bg-green-500/20" : "bg-zinc-800"}`}
            activeOpacity={0.7}
          >
            <IconCheck
              size={18}
              color={currentTask.completed ? "#22c55e" : "#a1a1aa"}
            />
            <Text
              className={`ml-2 ${currentTask.completed ? "text-green-400" : "text-zinc-400"}`}
            >
              {currentTask.completed ? "Completed" : "Mark Complete"}
            </Text>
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
              <View className="absolute top-12 right-0 bg-zinc-800 rounded-xl overflow-hidden w-40 z-50 border border-zinc-700">
                <TouchableOpacity
                  onPress={() => {
                    setShowMenu(false);
                    // TODO: Navigate to edit
                  }}
                  className="flex-row items-center px-4 py-3 border-b border-zinc-700"
                  activeOpacity={0.7}
                >
                  <IconEdit size={18} color="#a1a1aa" />
                  <Text className="text-zinc-200 ml-3">Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    setShowMenu(false);
                    setShowDeleteConfirm(true);
                  }}
                  className="flex-row items-center px-4 py-3"
                  activeOpacity={0.7}
                >
                  <IconTrash size={18} color="#ef4444" />
                  <Text className="text-red-400 ml-3">Delete</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </View>

      {showMenu && (
        <Pressable
          className="absolute inset-0 z-40"
          onPress={() => setShowMenu(false)}
        />
      )}

      <View className="px-4 mb-4">
        <Text
          className={`text-2xl font-bold mb-2 ${currentTask.completed ? "text-zinc-500 line-through" : "text-zinc-100"}`}
        >
          {currentTask.title}
        </Text>

        <View className="flex-row flex-wrap gap-2">
          <View className={`px-3 py-1 rounded-full ${priorityStyle.bg}`}>
            <Text className={`text-xs font-medium ${priorityStyle.text}`}>
              {titleString(currentTask.priority)}
            </Text>
          </View>
          <View className={`px-3 py-1 rounded-full ${statusStyle.bg}`}>
            <Text className={`text-xs font-medium ${statusStyle.text}`}>
              {titleString(currentTask.status.replace("_", " "))}
            </Text>
          </View>
          {currentTask.folder && (
            <View
              className={`px-3 py-1 rounded-full flex-row items-center ${getColorOption(currentTask.folder.color)?.color}`}
            >
              <IconFolder size={12} color="#000" />
              <Text className="text-xs font-medium text-black ml-1">
                {currentTask.folder.title}
              </Text>
            </View>
          )}
        </View>
      </View>

      <View className="flex-row px-4 mb-4 border-b border-zinc-800">
        {(["details", "comments", "activity"] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            onPress={() => setActiveTab(tab)}
            className={`px-4 py-3 mr-2 ${activeTab === tab ? "border-b-2 border-green-500" : ""}`}
            activeOpacity={0.7}
          >
            <Text
              className={`capitalize ${activeTab === tab ? "text-green-400 font-medium" : "text-zinc-500"}`}
            >
              {tab}
              {tab === "comments" && currentTask._count?.comments
                ? ` (${currentTask._count.comments})`
                : ""}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        className="flex-1 px-4"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {activeTab === "details" && (
          <View>
            {currentTask.description && (
              <View className="mb-6">
                <Text className="text-zinc-400 text-sm mb-2 uppercase tracking-wider">
                  Description
                </Text>
                <Text className="text-zinc-300">{currentTask.description}</Text>
              </View>
            )}

            <View className="bg-zinc-800 rounded-2xl p-4 mb-6">
              {currentTask.dueDate && (
                <View className="flex-row items-center py-3 border-b border-zinc-700">
                  <IconCalendar size={20} color="#71717a" />
                  <Text className="text-zinc-400 ml-3 flex-1">Due Date</Text>
                  <Text className="text-zinc-200">
                    {formatDate(currentTask.dueDate)}
                  </Text>
                </View>
              )}

              {currentTask.startDate && (
                <View className="flex-row items-center py-3 border-b border-zinc-700">
                  <IconClock size={20} color="#71717a" />
                  <Text className="text-zinc-400 ml-3 flex-1">Start Date</Text>
                  <Text className="text-zinc-200">
                    {formatDate(currentTask.startDate)}
                  </Text>
                </View>
              )}

              {currentTask.assignedTo && (
                <View className="flex-row items-center py-3 border-b border-zinc-700">
                  <IconUser size={20} color="#71717a" />
                  <Text className="text-zinc-400 ml-3 flex-1">Assigned To</Text>
                  <Text className="text-zinc-200">
                    {currentTask.assignedTo.name}
                  </Text>
                </View>
              )}

              {currentTask.createdBy && (
                <View className="flex-row items-center py-3">
                  <IconUser size={20} color="#71717a" />
                  <Text className="text-zinc-400 ml-3 flex-1">Created By</Text>
                  <Text className="text-zinc-200">
                    {currentTask.createdBy.name}
                  </Text>
                </View>
              )}
            </View>

            {currentTask.tags && currentTask.tags.length > 0 && (
              <View className="mb-6">
                <Text className="text-zinc-400 text-sm mb-2 uppercase tracking-wider">
                  Tags
                </Text>
                <View className="flex-row flex-wrap gap-2">
                  {currentTask.tags.map((tag, index) => (
                    <View
                      key={index}
                      className="flex-row items-center bg-zinc-800 px-3 py-1 rounded-full"
                    >
                      <IconTag size={14} color="#71717a" />
                      <Text className="text-zinc-300 text-sm ml-1">{tag}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {currentTask.subTasks && currentTask.subTasks.length > 0 && (
              <View className="mb-6">
                <Text className="text-zinc-400 text-sm mb-2 uppercase tracking-wider">
                  Subtasks
                </Text>
                {currentTask.subTasks.map((subtask) => (
                  <View
                    key={subtask.id}
                    className="flex-row items-center bg-zinc-800 p-3 rounded-xl mb-2"
                  >
                    <View
                      className={`w-5 h-5 rounded-full items-center justify-center ${subtask.completed ? "bg-green-500/30" : "border border-zinc-600"}`}
                    >
                      {subtask.completed && (
                        <IconCheck size={12} color="#22c55e" />
                      )}
                    </View>
                    <Text
                      className={`ml-3 flex-1 ${subtask.completed ? "text-zinc-500 line-through" : "text-zinc-200"}`}
                    >
                      {subtask.title}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        )}

        {activeTab === "comments" && (
          <View>
            {commentsLoading ? (
              <ActivityIndicator color="#fff" />
            ) : comments.length === 0 ? (
              <View className="items-center py-8">
                <IconMessage size={40} color="#52525b" />
                <Text className="text-zinc-500 mt-2">No comments yet</Text>
              </View>
            ) : (
              comments.map((comment) => (
                <View
                  key={comment.id}
                  className="bg-zinc-800 rounded-xl p-4 mb-3"
                >
                  <View className="flex-row items-center mb-2">
                    <View className="w-8 h-8 rounded-full bg-zinc-700 items-center justify-center mr-2">
                      <Text className="text-zinc-300 text-sm font-medium">
                        {comment.user?.name?.[0]?.toUpperCase() || "U"}
                      </Text>
                    </View>
                    <View className="flex-1">
                      <Text className="text-zinc-200 font-medium">
                        {comment.user?.name || "Unknown"}
                      </Text>
                      <Text className="text-zinc-500 text-xs">
                        {getTimeAgo(comment.createdAt)}
                      </Text>
                    </View>
                  </View>
                  <Text className="text-zinc-300">{comment.content}</Text>
                </View>
              ))
            )}
          </View>
        )}

        {activeTab === "activity" && (
          <View>
            {taskActivities.length === 0 ? (
              <View className="items-center py-8">
                <IconClock size={40} color="#52525b" />
                <Text className="text-zinc-500 mt-2">No activity yet</Text>
              </View>
            ) : (
              taskActivities.map((activity) => (
                <View key={activity.id} className="flex-row mb-4">
                  <View className="w-8 h-8 rounded-full bg-zinc-800 items-center justify-center mr-3">
                    <IconClock size={16} color="#71717a" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-zinc-300">
                      <Text className="font-medium">{activity.user?.name}</Text>{" "}
                      {activity.action}
                    </Text>
                    <Text className="text-zinc-500 text-xs">
                      {getTimeAgo(activity.createdAt)}
                    </Text>
                  </View>
                </View>
              ))
            )}
          </View>
        )}
      </ScrollView>

      {activeTab === "comments" && (
        <View className="px-4 py-3 bg-zinc-800 border-t border-zinc-700">
          <View className="flex-row items-center bg-zinc-900 rounded-xl px-4 py-2">
            <TextInput
              value={newComment}
              onChangeText={setNewComment}
              placeholder="Add a comment..."
              placeholderTextColor="#71717a"
              className="flex-1 text-zinc-200"
              multiline
            />
            <TouchableOpacity
              onPress={handleSendComment}
              disabled={!newComment.trim()}
              className={`w-10 h-10 rounded-full items-center justify-center ${newComment.trim() ? "bg-green-500" : "bg-zinc-700"}`}
              activeOpacity={0.8}
            >
              <IconSend
                size={18}
                color={newComment.trim() ? "#ffffff" : "#71717a"}
              />
            </TouchableOpacity>
          </View>
        </View>
      )}

      <Modal
        visible={showDeleteConfirm}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDeleteConfirm(false)}
      >
        <View className="flex-1 justify-center items-center bg-black/50 px-8">
          <View className="bg-zinc-900 rounded-2xl p-6 w-full">
            <Text className="text-zinc-100 text-xl font-semibold text-center mb-2">
              Delete Task?
            </Text>
            <Text className="text-zinc-500 text-center mb-6">
              This action cannot be undone.
            </Text>
            <View className="flex-row gap-3">
              <TouchableOpacity
                onPress={() => setShowDeleteConfirm(false)}
                className="flex-1 py-3 rounded-xl bg-zinc-800 items-center"
                activeOpacity={0.7}
              >
                <Text className="text-zinc-300 font-medium">Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleDelete}
                className="flex-1 py-3 rounded-xl bg-red-500 items-center"
                activeOpacity={0.7}
              >
                <Text className="text-white font-medium">Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}
