import { Modal, Text, TouchableOpacity, View } from "react-native";

interface ConfirmModalProps {
    visible: boolean;
    title?: string;
    description?: string;
    confirmText?: string;
    cancelText?: string;
    danger?: boolean;
    onConfirm: () => void;
    onCancel: () => void;
    confirmDisabled?: boolean;
    loading?: boolean;
}

export default function ConfirmModal({
    visible,
    title = "Are you sure?",
    description,
    confirmText = "Confirm",
    cancelText = "Cancel",
    danger = false,
    onConfirm,
    onCancel,
    confirmDisabled,
    loading,
}: ConfirmModalProps) {
    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onCancel}
        >
            <View className="flex-1 justify-center items-center bg-black/50 px-8">
                <View className="bg-zinc-900 rounded-2xl p-6 w-full">
                    <Text className="text-zinc-100 text-xl font-semibold text-center mb-2">
                        {title}
                    </Text>
                    {description && (
                        <Text className="text-zinc-500 text-center mb-6">
                            {description}
                        </Text>
                    )}

                    <View className="flex-row gap-3">
                        <TouchableOpacity
                            onPress={onCancel}
                            className="flex-1 py-3 rounded-xl bg-zinc-800 items-center"
                            activeOpacity={0.7}
                            disabled={loading}
                        >
                            <Text className="text-zinc-300 font-medium">{cancelText}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={onConfirm}
                            className={`flex-1 py-3 rounded-xl items-center ${danger ? "bg-red-500" : "bg-green-600"} ${confirmDisabled ? 'opacity-60' : ''}`}
                            activeOpacity={0.7}
                            disabled={!!confirmDisabled || loading}
                        >
                            <Text className="text-white font-medium">
                                {loading ? "Please wait..." : confirmText}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
}
