import { Link } from 'expo-router';

import { login } from '@/api/auth';
import { AuthForm } from '@/components/AuthForm';
import { useStyles } from '@/styles';

export default function Login() {
    const { styles } = useStyles();

    return (
        <AuthForm title="Log in" onSubmit={login}>
            <Link href="/register" style={styles.link}>Create an account</Link>
        </AuthForm>
    );
}