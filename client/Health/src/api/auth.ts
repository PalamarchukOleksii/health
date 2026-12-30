import { Directory } from 'expo-file-system';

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

export async function changePassword(password: string, newPassword: string) {
    const tokens = await request<Omit<Session, 'username'>>('/auth/password', 'PUT', { password, newPassword });
    setSession({ ...getSession()!, ...tokens });
}

export async function exportData() {
    const data = await request('/auth/export');
    const folder = await Directory.pickDirectoryAsync().catch(() => null);
    if (!folder) return false;
    folder.createFile(`health-${new Date().toISOString().slice(0, 19).replaceAll(':', '-')}.json`, 'application/json').write(JSON.stringify(data, null, 2));
    return true;
}

export async function deleteAccount(password: string) {
    await request('/auth/account', 'DELETE', { password });
    setSession(null);
}
