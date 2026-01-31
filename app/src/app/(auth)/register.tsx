import { useAuthStore } from '@/stores/authStore';
import { IconChecklist } from '@tabler/icons-react-native';
import { IconEye, IconEyeOff } from '@tabler/icons-react-native';
import { Link } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function Register() {
    const { register } = useAuthStore();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [username, setUsername] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const handleRegister = async () => {
        if (!name || !email || !password || !username || !confirmPassword) return Alert.alert('Error', 'Please fill in all fields');
        if (password !== confirmPassword) return Alert.alert('Error', 'Passwords do not match');
        setLoading(true);
        try {
            await register(name, username, email, password);
        } catch (e: any) {
            Alert.alert('Registration Failed', e.message);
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
                <Text className="text-zinc-100 text-3xl font-bold font-sans-700">Create Account</Text>
                <Text className="text-zinc-500 text-base mt-2 font-sans-400">Join TaskFlow today</Text>
            </View>

            <View className="space-y-4">

                <View>
                    <Text className="text-zinc-400 mb-2 text-sm font-medium font-sans-500">Full Name</Text>
                    <TextInput
                        placeholder="John Doe"
                        value={name}
                        onChangeText={setName}
                        className="w-full bg-zinc-800/50 border border-zinc-700/50 rounded-xl px-4 py-3.5 text-zinc-100 placeholder:text-zinc-600 font-sans-400"
                        placeholderTextColor="#52525b"
                    />
                </View>

                <View>
                    <Text className="text-zinc-400 mb-2 text-sm font-medium font-sans-500">Username</Text>
                    <TextInput
                        placeholder="john_doe"
                        value={username}
                        onChangeText={setUsername}
                        className="w-full bg-zinc-800/50 border border-zinc-700/50 rounded-xl px-4 py-3.5 text-zinc-100 placeholder:text-zinc-600 font-sans-400"
                        placeholderTextColor="#52525b"
                    />
                </View>

                <View>
                    <Text className="text-zinc-400 mb-2 text-sm font-medium font-sans-500">Email</Text>
                    <TextInput
                        placeholder="john@example.com"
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
                    <View className="flex-row items-center">
                        <TextInput
                            placeholder="Minimum 6 characters"
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry={!showPassword}
                            className="flex-1 bg-zinc-800/50 border border-zinc-700/50 rounded-xl px-4 py-3.5 text-zinc-100 placeholder:text-zinc-600 font-sans-400"
                            placeholderTextColor="#52525b"
                        />
                        <TouchableOpacity
                            onPress={() => setShowPassword((prev) => !prev)}
                            className="absolute right-3"
                            accessibilityLabel={showPassword ? "Hide password" : "Show password"}
                        >
                            {showPassword ? (
                                <IconEyeOff size={22} color="#71717a" />
                            ) : (
                                <IconEye size={22} color="#71717a" />
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
                <View>
                    <Text className="text-zinc-400 mb-2 text-sm font-medium font-sans-500">Confirm Password</Text>
                    <View className="flex-row items-center">
                        <TextInput
                            placeholder="Confirm your password"
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                            secureTextEntry={!showConfirmPassword}
                        className="flex-1 bg-zinc-800/50 border border-zinc-700/50 rounded-xl px-4 py-3.5 text-zinc-100 placeholder:text-zinc-600 font-sans-400"
                        placeholderTextColor="#52525b"
                    />
                        <TouchableOpacity
                            onPress={() => setShowConfirmPassword((prev) => !prev)}
                            className="absolute right-3"
                            accessibilityLabel={showConfirmPassword ? "Hide password" : "Show password"}
                        >
                            {showConfirmPassword ? (
                                <IconEyeOff size={22} color="#71717a" />
                            ) : (
                                <IconEye size={22} color="#71717a" />
                            )}
                        </TouchableOpacity>
                    </View>
                </View>

                <TouchableOpacity
                    className={`w-full bg-green-500 rounded-xl py-4 items-center mt-2 ${loading ? 'opacity-70' : ''}`}
                    onPress={handleRegister}
                    disabled={loading}
                >
                    <Text className="text-zinc-900 text-base font-bold font-sans-600">{loading ? 'Creating Account...' : 'Sign Up'}</Text>
                </TouchableOpacity>

                <Link href="/(auth)/login" asChild>
                    <TouchableOpacity className="items-center mt-6">
                        <Text className="text-zinc-500 font-sans-400">
                            Already have an account? <Text className="text-green-500 font-sans-600">Log In</Text>
                        </Text>
                    </TouchableOpacity>
                </Link>
            </View>
        </View>
    );
}
