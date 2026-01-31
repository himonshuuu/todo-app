import { NotificationSettings } from '@/components/NotificationSettings';
import { useAuthStore } from '@/stores/authStore';
import { useUserStore } from '@/stores/userStore';
import {
  IconBell,
  IconChevronLeft,
  IconChevronRight,
  IconClock,
  IconGlobe,
  IconLock,
  IconTrash,
} from '@tabler/icons-react-native';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

export default function Settings() {
  const router = useRouter();
  const { user, updateSettings, changePassword, deleteAccount } = useUserStore();
  const { logout } = useAuthStore();

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);

  // Settings state from user settings
  const settings = user?.settings || {};

  const [loading, setLoading] = useState(false);

  const handleEmailToggle = async (value: boolean) => {
    try {
      await updateSettings({ ...settings, emailNotificationOpted: value });
    } catch (e) {
      Alert.alert('Error', 'Failed to update settings');
    }
  };

  const registerForPushNotificationsAsync = async () => {
    let token;

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });
    }

    if (Device.isDevice) {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      if (finalStatus !== 'granted') {
        Alert.alert('Permission required', 'Failed to get push token for push notification!');
        return;
      }
      // Learn more about projectId:
      // https://docs.expo.dev/push-notifications/push-notifications-setup/#configure-projectid
      // For now we assume default configuration managed by expo-dev-client or go without projectId
      token = (await Notifications.getExpoPushTokenAsync()).data;
    } else {
      Alert.alert('Must use physical device for Push Notifications');
    }

    return token;
  };

  const handlePushToggle = async (value: boolean) => {
    if (value) {
      setLoading(true);
      try {
        const token = await registerForPushNotificationsAsync();
        if (token) {
          await updateSettings({
            ...settings,
            mobilePushNotificationOpted: true,
            mobilePushNotificationToken: token,
          });
        } else {
          // Failed to get token, but user wanted to opt in.
          // We can't opt them in without token really.
          await updateSettings({
            ...settings,
            mobilePushNotificationOpted: false,
          });
        }
      } catch (e) {
        console.error(e);
        Alert.alert('Error', 'Failed to register for push notifications');
        await updateSettings({ ...settings, mobilePushNotificationOpted: false });
      } finally {
        setLoading(false);
      }
    } else {
      // Opt out
      await updateSettings({ ...settings, mobilePushNotificationOpted: false });
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'New passwords do not match');
      return;
    }
    if (newPassword.length < 8) {
      Alert.alert('Error', 'Password must be at least 8 characters');
      return;
    }

    setIsChangingPassword(true);
    try {
      await changePassword(currentPassword, newPassword);
      Alert.alert('Success', 'Password changed successfully');
      setShowPasswordModal(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to change password');
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleDeleteAccount = async () => {
    setIsDeletingAccount(true);
    try {
      await deleteAccount();
      await logout();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to delete account');
      setIsDeletingAccount(false);
    }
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

        <Text className="text-zinc-100 text-xl font-semibold">Settings</Text>

        <View className="w-10" />
      </View>

      <ScrollView
        className="flex-1 px-4 pt-6"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}
      >
        <Text className="text-zinc-400 text-sm mb-3 uppercase tracking-wider">Notifications</Text>
        <View className="bg-zinc-800 rounded-2xl overflow-hidden mb-6">
          <View className="flex-row items-center px-4 py-4 border-b border-zinc-700">
            <View className="w-10 h-10 rounded-xl bg-zinc-700/50 items-center justify-center">
              <IconBell size={20} color="#71717a" />
            </View>
            <Text className="text-zinc-200 flex-1 ml-3">Push Notifications</Text>
            <Switch
              value={settings.mobilePushNotificationOpted === true}
              onValueChange={handlePushToggle}
              trackColor={{ false: '#3f3f46', true: '#22c55e50' }}
              thumbColor={settings.mobilePushNotificationOpted ? '#22c55e' : '#71717a'}
            />
          </View>

          <View className="flex-row items-center px-4 py-4">
            <View className="w-10 h-10 rounded-xl bg-zinc-700/50 items-center justify-center">
              <IconBell size={20} color="#71717a" />
            </View>
            <Text className="text-zinc-200 flex-1 ml-3">Email Notifications</Text>
            <Switch
              value={settings.emailNotificationOpted !== false}
              onValueChange={handleEmailToggle}
              trackColor={{ false: '#3f3f46', true: '#22c55e50' }}
              thumbColor={settings.emailNotificationOpted ? '#22c55e' : '#71717a'}
            />
          </View>
        </View>

        <Text className="text-zinc-400 text-sm mb-3 uppercase tracking-wider">Preferences</Text>
        <View className="bg-zinc-800 rounded-2xl overflow-hidden mb-6">
          <TouchableOpacity
            className="flex-row items-center px-4 py-4 border-b border-zinc-700"
            activeOpacity={0.7}
          >
            <View className="w-10 h-10 rounded-xl bg-zinc-700/50 items-center justify-center">
              <IconGlobe size={20} color="#71717a" />
            </View>
            <Text className="text-zinc-200 flex-1 ml-3">Timezone</Text>
            <Text className="text-zinc-500 mr-2">{user?.timezone || 'UTC'}</Text>
            <IconChevronRight size={18} color="#52525b" />
          </TouchableOpacity>

          <TouchableOpacity className="flex-row items-center px-4 py-4" activeOpacity={0.7}>
            <View className="w-10 h-10 rounded-xl bg-zinc-700/50 items-center justify-center">
              <IconClock size={20} color="#71717a" />
            </View>
            <Text className="text-zinc-200 flex-1 ml-3">Time Format</Text>
            <Text className="text-zinc-500 mr-2">24h</Text>
            <IconChevronRight size={18} color="#52525b" />
          </TouchableOpacity>
        </View>

        <Text className="text-zinc-400 text-sm mb-3 uppercase tracking-wider">Security</Text>
        <View className="bg-zinc-800 rounded-2xl overflow-hidden mb-6">
          <TouchableOpacity
            onPress={() => setShowPasswordModal(true)}
            className="flex-row items-center px-4 py-4"
            activeOpacity={0.7}
          >
            <View className="w-10 h-10 rounded-xl bg-zinc-700/50 items-center justify-center">
              <IconLock size={20} color="#71717a" />
            </View>
            <Text className="text-zinc-200 flex-1 ml-3">Change Password</Text>
            <IconChevronRight size={18} color="#52525b" />
          </TouchableOpacity>
        </View>

        <Text className="text-red-400 text-sm mb-3 uppercase tracking-wider">Danger Zone</Text>
        <View className="bg-zinc-800 rounded-2xl overflow-hidden mb-6">
          <TouchableOpacity
            onPress={() => setShowDeleteModal(true)}
            className="flex-row items-center px-4 py-4"
            activeOpacity={0.7}
          >
            <View className="w-10 h-10 rounded-xl bg-red-500/20 items-center justify-center">
              <IconTrash size={20} color="#ef4444" />
            </View>
            <View className="flex-1 ml-3">
              <Text className="text-red-400">Delete Account</Text>
              <Text className="text-zinc-500 text-xs">
                Permanently delete your account and data
              </Text>
            </View>
            <IconChevronRight size={18} color="#ef4444" />
          </TouchableOpacity>
        </View>
      </ScrollView>

      <Modal
        visible={showPasswordModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowPasswordModal(false)}
      >
        <View className="flex-1 justify-end bg-black/50">
          <Pressable className="flex-1" onPress={() => setShowPasswordModal(false)} />
          <View className="bg-zinc-900 rounded-t-3xl px-4 pt-4 pb-8">
            <View className="flex-row items-center justify-between mb-6">
              <Text className="text-xl text-zinc-100 font-semibold">Change Password</Text>
              <TouchableOpacity
                onPress={() => setShowPasswordModal(false)}
                className="w-8 h-8 rounded-full bg-zinc-800 items-center justify-center"
                activeOpacity={0.7}
              >
                <IconChevronRight
                  size={18}
                  color="#a1a1aa"
                  style={{ transform: [{ rotate: '45deg' }] }}
                />
              </TouchableOpacity>
            </View>

            <View className="mb-4">
              <Text className="text-zinc-400 text-sm mb-2">Current Password</Text>
              <TextInput
                value={currentPassword}
                onChangeText={setCurrentPassword}
                placeholder="Enter current password"
                placeholderTextColor="#71717a"
                secureTextEntry
                className="bg-zinc-800 rounded-xl px-4 py-3 text-zinc-200"
              />
            </View>

            <View className="mb-4">
              <Text className="text-zinc-400 text-sm mb-2">New Password</Text>
              <TextInput
                value={newPassword}
                onChangeText={setNewPassword}
                placeholder="Enter new password"
                placeholderTextColor="#71717a"
                secureTextEntry
                className="bg-zinc-800 rounded-xl px-4 py-3 text-zinc-200"
              />
            </View>

            <View className="mb-6">
              <Text className="text-zinc-400 text-sm mb-2">Confirm New Password</Text>
              <TextInput
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Confirm new password"
                placeholderTextColor="#71717a"
                secureTextEntry
                className="bg-zinc-800 rounded-xl px-4 py-3 text-zinc-200"
              />
            </View>

            <TouchableOpacity
              onPress={handleChangePassword}
              disabled={isChangingPassword}
              className={`py-4 rounded-xl items-center ${currentPassword && newPassword && confirmPassword ? 'bg-green-500' : 'bg-zinc-700'}`}
              activeOpacity={0.8}
            >
              <Text
                className={`font-semibold ${currentPassword && newPassword && confirmPassword ? 'text-white' : 'text-zinc-500'}`}
              >
                {isChangingPassword ? 'Changing...' : 'Change Password'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showDeleteModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDeleteModal(false)}
      >
        <View className="flex-1 justify-center items-center bg-black/50 px-8">
          <View className="bg-zinc-900 rounded-2xl p-6 w-full">
            <View className="items-center mb-4">
              <View className="w-16 h-16 rounded-full bg-red-500/20 items-center justify-center mb-4">
                <IconTrash size={32} color="#ef4444" />
              </View>
              <Text className="text-zinc-100 text-xl font-semibold text-center">
                Delete Account?
              </Text>
            </View>
            <Text className="text-zinc-500 text-center mb-6">
              This action is permanent and cannot be undone. All your data, tasks, and team
              memberships will be deleted.
            </Text>

            <View className="flex-row gap-3">
              <TouchableOpacity
                onPress={() => setShowDeleteModal(false)}
                className="flex-1 py-3 rounded-xl bg-zinc-800 items-center"
                activeOpacity={0.7}
              >
                <Text className="text-zinc-300 font-medium">Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleDeleteAccount}
                disabled={isDeletingAccount}
                className="flex-1 py-3 rounded-xl bg-red-500 items-center"
                activeOpacity={0.7}
              >
                <Text className="text-white font-medium">
                  {isDeletingAccount ? 'Deleting...' : 'Delete'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
