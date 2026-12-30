import { Image } from 'expo-image';
import { useState, type ReactNode } from 'react';
import { Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { builtInServer, getServer, setServer } from '@/server';
import { useStyles } from '@/styles';

type Props = {
    title: string;
    onSubmit: (username: string, password: string) => Promise<void>;
    children?: ReactNode;
};

export function AuthForm({ title, onSubmit, children }: Props) {
    const { colors, styles } = useStyles();
    const [server, setServerText] = useState(getServer);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const submit = async () => {
        try {
            if (!builtInServer) setServer(server);
            await onSubmit(username, password);
        } catch (e) {
            setError((e as Error).message);
        }
    };

    return (
        <View style={styles.screen}>
            <Image source={require('@/assets/images/splash-icon.png')} tintColor={colors.primary as string} style={{ width: 112, height: 112, alignSelf: 'center' }} />
            <Text style={[styles.title, { textAlign: 'center' }]}>{title}</Text>
            {!builtInServer && <Input label="Server address" value={server} onChangeText={setServerText} autoCapitalize="none" keyboardType="url" />}
            <Input label="Username" value={username} onChangeText={setUsername} autoCapitalize="none" />
            <Input label="Password" value={password} onChangeText={setPassword} secureTextEntry />
            {!!error && <Text style={styles.error}>{error}</Text>}
            <Button label={title} onPress={submit} />
            {children}
        </View>
    );
}