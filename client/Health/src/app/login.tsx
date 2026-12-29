import { Link } from 'expo-router';

import { login } from '@/api/auth';
import { AuthForm } from '@/components/AuthForm';
import { styles } from '@/styles';

export default function Login() {
    return (
        <AuthForm title="Log in" onSubmit={login}>
            <Link href="/register" style={styles.link}>Create an account</Link>
        </AuthForm>
    );
}