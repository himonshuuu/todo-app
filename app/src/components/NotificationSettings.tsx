import React, { useEffect, useState } from 'react';
import { View, Switch, Text, Alert, Platform, StyleSheet, TouchableOpacity } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { useUserStore } from '../stores/userStore';

export const NotificationSettings = () => {
  const { user, updateSettings } = useUserStore();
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

  return (
    <View style={styles.container}>
      <View style={styles.settingRow}>
        <View style={styles.info}>
          <Text style={styles.title}>Email Notifications</Text>
          <Text style={styles.subtitle}>Receive updates via email</Text>
        </View>
        <Switch
          value={settings.emailNotificationOpted !== false}
          onValueChange={handleEmailToggle}
          disabled={loading}
        />
      </View>

      <View style={styles.settingRow}>
        <View style={styles.info}>
          <Text style={styles.title}>Push Notifications</Text>
          <Text style={styles.subtitle}>Receive updates on this device</Text>
        </View>
        <Switch
          value={settings.mobilePushNotificationOpted === true}
          onValueChange={handlePushToggle}
          disabled={loading}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 8,
    gap: 16,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  info: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
});
