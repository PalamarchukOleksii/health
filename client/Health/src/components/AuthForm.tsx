import { useState, type ReactNode } from 'react';
import { Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { useStyles } from '@/styles';

type Props = {
    title: string;
    onSubmit: (email: string, password: string) => Promise<void>;
    children?: ReactNode;
};

export function AuthForm({ title, onSubmit, children }: Props) {
    const { styles } = useStyles();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const submit = () => onSubmit(email, password).catch((e: Error) => setError(e.message));

    return (
        <View style={styles.screen}>
            <Text style={styles.title}>{title}</Text>
            <Input placeholder="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
            <Input placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry />
            {!!error && <Text style={styles.error}>{error}</Text>}
            <Button label={title} onPress={submit} />
            {children}
        </View>
    );
}