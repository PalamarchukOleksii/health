import { router } from 'expo-router';

import { login } from '@/api/auth';
import { AuthForm } from '@/components/AuthForm';
import { Button } from '@/components/Button';

export default function Login() {
    return (
        <AuthForm title="Log in" onSubmit={login}>
            <Button variant="text" label="Create an account" onPress={() => router.push('/register')} />
        </AuthForm>
    );
}