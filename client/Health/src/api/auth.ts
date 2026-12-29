import { request } from '@/api/client';
import { setToken } from '@/session';

export async function login(email: string, password: string) {
    const { accessToken } = await request<{ accessToken: string }>('/auth/login', 'POST', { email, password });
    setToken(accessToken);
}

export async function register(email: string, password: string) {
    await request('/auth/register', 'POST', { email, password });
    await login(email, password);
}