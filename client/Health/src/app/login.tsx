import { router } from 'expo-router';
import { Alert } from 'react-native';

import { login } from '@/api/auth';
import { AuthForm } from '@/components/AuthForm';
import { Button } from '@/components/Button';

export default function Login() {
    return (
        <AuthForm title="Log in" onSubmit={login}>
            <Button variant="text" label="Create an account" onPress={() => router.push('/register')} />
            <Button variant="text" label="Forgot password?" onPress={() => Alert.alert('Forgot password?', 'Ask the person who runs your server for a new one. You can change it in Settings after you log in.')} />
        </AuthForm>
    );
}