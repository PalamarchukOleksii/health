import { request } from '@/api/client';
import { getSession, setSession, type Session } from '@/session';

export async function login(email: string, password: string) {
    const session = await request<Session>('/auth/login', 'POST', { email, password });
    setSession({ email: session.email, accessToken: session.accessToken, refreshToken: session.refreshToken });
}

export async function register(email: string, password: string) {
    await request('/auth/register', 'POST', { email, password });
    await login(email, password);
}

export function logout() {
    const refreshToken = getSession()?.refreshToken;
    setSession(null);
    request('/auth/logout', 'POST', { refreshToken }).catch(() => {});
}

export async function deleteAccount(password: string) {
    await request('/auth/account', 'DELETE', { password });
    setSession(null);
}
