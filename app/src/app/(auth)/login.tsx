import { useAuthStore } from '@/stores/authStore';
import { IconChecklist } from '@tabler/icons-react-native';
import { Link } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function Login() {
    const { login } = useAuthStore();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        if (!email || !password) return Alert.alert('Error', 'Please fill in all fields');
        setLoading(true);
        try {
            await login(email, password);
        } catch (e: any) {
            Alert.alert('Login Failed', e.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View className="flex-1 bg-zinc-900 justify-center px-6">
            <View className="items-center mb-10">
                <View className="w-16 h-16 rounded-2xl bg-green-500/20 items-center justify-center mb-4">
                    <IconChecklist size={32} color="#22c55e" />
                </View>
                <Text className="text-zinc-100 text-3xl font-bold font-sans-700">Welcome Back</Text>
                <Text className="text-zinc-500 text-base mt-2 font-sans-400">Sign in to continue to TaskFlow</Text>
            </View>

            <View className="space-y-4">
                <View>
                    <Text className="text-zinc-400 mb-2 text-sm font-medium font-sans-500">Email</Text>
                    <TextInput
                        placeholder="Enter your email"
                        value={email}
                        onChangeText={setEmail}
                        autoCapitalize="none"
                        keyboardType="email-address"
                        className="w-full bg-zinc-800/50 border border-zinc-700/50 rounded-xl px-4 py-3.5 text-zinc-100 placeholder:text-zinc-600 font-sans-400"
                        placeholderTextColor="#52525b"
                    />
                </View>

                <View>
                    <Text className="text-zinc-400 mb-2 text-sm font-medium font-sans-500">Password</Text>
                    <TextInput
                        placeholder="Enter your password"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                        className="w-full bg-zinc-800/50 border border-zinc-700/50 rounded-xl px-4 py-3.5 text-zinc-100 placeholder:text-zinc-600 font-sans-400"
                        placeholderTextColor="#52525b"
                    />
                </View>

                <TouchableOpacity
                    className={`w-full bg-green-500 rounded-xl py-4 items-center mt-2 ${loading ? 'opacity-70' : ''}`}
                    onPress={handleLogin}
                    disabled={loading}
                >
                    <Text className="text-zinc-900 text-base font-bold font-sans-600">{loading ? 'Logging in...' : 'Log In'}</Text>
                </TouchableOpacity>

                <Link href="/(auth)/register" asChild>
                    <TouchableOpacity className="items-center mt-6">
                        <Text className="text-zinc-500 font-sans-400">
                            Don't have an account? <Text className="text-green-500 font-sans-600">Sign Up</Text>
                        </Text>
                    </TouchableOpacity>
                </Link>
            </View>
        </View>
    );
}
