import { register } from '@/api/auth';
import { AuthForm } from '@/components/AuthForm';

export default function Register() {
    return <AuthForm title="Create account" onSubmit={register} />;
}