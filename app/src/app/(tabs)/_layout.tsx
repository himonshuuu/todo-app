import {
  IconChecklist,
  IconHome,
  IconUser,
  IconUsers,
} from "@tabler/icons-react-native";
import { Tabs } from "expo-router";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#f4f4f5",
        tabBarStyle: {
          backgroundColor: "#27272a",
          position: "absolute",
          marginHorizontal: 16,
          height: 64,
          bottom: 14,
          paddingTop: 8,
          left: 16,
          right: 16,
          borderRadius: 20,
          borderTopWidth: 0,
        },
        tabBarLabelStyle: { paddingBottom: 8, fontFamily: "Inter_600SemiBold" },
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size }) => (
            <IconHome color={color} size={size} />
          ),
        }}
      />

      <Tabs.Screen
        name="tasks"
        options={{
          title: "Tasks",
          tabBarIcon: ({ color, size }) => (
            <IconChecklist color={color} size={size} />
          ),
        }}
      />

      <Tabs.Screen
        name="teams"
        options={{
          title: "Teams",
          tabBarIcon: ({ color, size }) => (
            <IconUsers size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size }) => (
            <IconUser size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
