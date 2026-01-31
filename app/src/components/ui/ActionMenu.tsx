import { Dimensions, Modal, Pressable, Text, TouchableOpacity, View } from "react-native";
import { IconEdit, IconFolderSymlink, IconTrash } from "@tabler/icons-react-native";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const MENU_WIDTH = 160;
const ITEM_HEIGHT = 44;
const MENU_PADDING = 8;

export interface ActionMenuItem {
    id: string;
    label: string;
    icon: React.ReactNode;
    danger?: boolean;
    onPress: () => void;
}

export interface MenuPosition {
    x: number;
    y: number;
}

interface ActionMenuProps {
    visible: boolean;
    onClose: () => void;
    items: ActionMenuItem[];
    position?: MenuPosition;
}

export default function ActionMenu({
    visible,
    onClose,
    items,
    position,
}: ActionMenuProps) {
    // Calculate menu position to keep it on screen
    const menuHeight = items.length * ITEM_HEIGHT + MENU_PADDING * 2;
    
    let menuX = position?.x ?? SCREEN_WIDTH / 2 - MENU_WIDTH / 2;
    let menuY = position?.y ?? SCREEN_HEIGHT / 2 - menuHeight / 2;
    
    // Keep menu within screen bounds
    if (menuX + MENU_WIDTH > SCREEN_WIDTH - 16) {
        menuX = SCREEN_WIDTH - MENU_WIDTH - 16;
    }
    if (menuX < 16) {
        menuX = 16;
    }
    if (menuY + menuHeight > SCREEN_HEIGHT - 100) {
        menuY = SCREEN_HEIGHT - menuHeight - 100;
    }
    if (menuY < 60) {
        menuY = 60;
    }

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <Pressable
                className="flex-1"
                style={{ backgroundColor: 'rgba(0,0,0,0.4)' }}
                onPress={onClose}
            >
                <View
                    style={{
                        position: 'absolute',
                        left: menuX,
                        top: menuY,
                        width: MENU_WIDTH,
                        backgroundColor: '#27272a',
                        borderRadius: 12,
                        paddingVertical: MENU_PADDING,
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 4 },
                        shadowOpacity: 0.3,
                        shadowRadius: 8,
                        elevation: 8,
                        borderWidth: 1,
                        borderColor: '#3f3f46',
                    }}
                >
                    {items.map((item, index) => (
                        <TouchableOpacity
                            key={item.id}
                            onPress={() => {
                                item.onPress();
                                onClose();
                            }}
                            style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                paddingHorizontal: 12,
                                height: ITEM_HEIGHT,
                                borderBottomWidth: index < items.length - 1 ? 1 : 0,
                                borderBottomColor: '#3f3f46',
                            }}
                            activeOpacity={0.6}
                        >
                            {item.icon}
                            <Text
                                style={{
                                    marginLeft: 10,
                                    fontSize: 14,
                                    fontWeight: '500',
                                    color: item.danger ? '#f87171' : '#e4e4e7',
                                }}
                            >
                                {item.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </Pressable>
        </Modal>
    );
}

// Pre-built action creators for common actions
export const createEditAction = (onEdit: () => void): ActionMenuItem => ({
    id: 'edit',
    label: 'Edit',
    icon: <IconEdit size={18} color="#a1a1aa" />,
    onPress: onEdit,
});

export const createDeleteAction = (onDelete: () => void): ActionMenuItem => ({
    id: 'delete',
    label: 'Delete',
    icon: <IconTrash size={18} color="#f87171" />,
    danger: true,
    onPress: onDelete,
});

export const createMoveToFolderAction = (onMove: () => void): ActionMenuItem => ({
    id: 'move',
    label: 'Move to Folder',
    icon: <IconFolderSymlink size={18} color="#a1a1aa" />,
    onPress: onMove,
});
