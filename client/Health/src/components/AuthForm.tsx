import { useState, type ReactNode } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { useStyles } from '@/styles';

type Props = {
    title: string;
    onSubmit: (email: string, password: string) => Promise<void>;
    children?: ReactNode;
};

export function AuthForm({ title, onSubmit, children }: Props) {
    const { colors, styles } = useStyles();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const submit = () => onSubmit(email, password).catch((e: Error) => setError(e.message));

    return (
        <View style={styles.screen}>
            <Text style={styles.title}>{title}</Text>
            <TextInput style={styles.input} placeholderTextColor={colors.placeholder} placeholder="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
            <TextInput style={styles.input} placeholderTextColor={colors.placeholder} placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry />
            {!!error && <Text style={styles.error}>{error}</Text>}
            <Pressable style={styles.button} accessibilityRole="button" onPress={submit}>
                <Text style={styles.buttonText}>{title}</Text>
            </Pressable>
            {children}
        </View>
    );
}