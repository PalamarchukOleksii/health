import { request } from '@/api/client';
import { getSession, setSession, type Session } from '@/session';

export async function login(username: string, password: string) {
    const session = await request<Session>('/auth/login', 'POST', { username, password });
    setSession({ username: session.username, accessToken: session.accessToken, refreshToken: session.refreshToken });
}

export async function register(username: string, password: string) {
    await request('/auth/register', 'POST', { username, password });
    await login(username, password);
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
