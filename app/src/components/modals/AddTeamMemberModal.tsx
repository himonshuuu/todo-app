import React, { useState } from "react";
import { View, Text, TextInput, Pressable, TouchableOpacity } from "react-native";
import { IconX, IconMail } from "@tabler/icons-react-native";
import BottomSheet from "@/components/ui/BottomSheet";

interface AddTeamMemberModalProps {
    visible: boolean;
    onClose: () => void;
    onSubmit: (email: string) => void;
}

export default function AddTeamMemberModal({ visible, onClose, onSubmit }: AddTeamMemberModalProps) {
    const [inviteEmail, setInviteEmail] = useState("");
    const [invitationLoading, setInvitationLoading] = useState(false);

    const handleInviteMember = async () => {
        if (!inviteEmail.trim()) return;
        setInvitationLoading(true);
        try {
            await onSubmit(inviteEmail.trim());
            setInviteEmail("");
            onClose();
        } finally {
            setInvitationLoading(false);
        }
    };

    return (
        <BottomSheet visible={visible} onClose={onClose} title="Invite Member">
            <View className="mb-4">
                <Text style={{ color: "#a1a1aa", fontSize: 14, marginBottom: 8 }}>Email Address</Text>
                <View style={{ flexDirection: "row", alignItems: "center", backgroundColor: "#27272a", borderRadius: 16, paddingHorizontal: 16, paddingVertical: 12 }}>
                    <IconMail size={20} color="#71717a" />
                    <TextInput
                        value={inviteEmail}
                        onChangeText={setInviteEmail}
                        placeholder="Enter email address..."
                        placeholderTextColor="#71717a"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        style={{ flex: 1, color: "#e4e4e7", marginLeft: 12, fontSize: 16 }}
                    />
                </View>
                <Text style={{ color: "#71717a", fontSize: 12, marginTop: 8 }}>
                    An invitation will be sent to this email address
                </Text>
            </View>

            <TouchableOpacity
                onPress={handleInviteMember}
                style={{
                    paddingVertical: 16,
                    borderRadius: 16,
                    alignItems: "center",
                    backgroundColor: inviteEmail.trim() ? "#22c55e" : "#3f3f46"
                }}
                activeOpacity={0.8}
                disabled={!inviteEmail.trim() || invitationLoading}
            >
                <Text style={{
                    fontWeight: "600",
                    color: inviteEmail.trim() ? "#fff" : "#71717a",
                    fontSize: 16
                }}>
                    {invitationLoading ? 'Sending...' : 'Send Invitation'}
                </Text>
            </TouchableOpacity>
        </BottomSheet>
    );
}