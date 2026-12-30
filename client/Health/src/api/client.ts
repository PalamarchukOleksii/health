import { getServer } from '@/server';
import { getSession, setSession, type Session } from '@/session';

type ProblemDetails = {
    title: string;
    status: number;
    detail?: string;
    errors?: Record<string, string[]>;
};

function errorMessage({ title, detail, errors }: ProblemDetails) {
    return errors ? Object.values(errors).flat().join('\n') : (detail ?? title);
}

const send = (path: string, method: string, body: unknown, accessToken?: string) =>
    fetch(`${getServer()}/api/v1${path}`, {
        method,
        headers: {
            'Content-Type': 'application/json',
            ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
        },
        body: JSON.stringify(body),
    });

function parse(text: string) {
    try {
        return JSON.parse(text);
    } catch {
        throw new Error('This address is not a Health server.');
    }
}

async function read(response: Response) {
    const text = await response.text();
    const data = text ? parse(text) : undefined;

    if (!response.ok) throw new Error(errorMessage(data));

    return data;
}

let refreshing: Promise<void> | undefined;

async function refresh(session: Session) {
    const response = await send('/auth/refresh', 'POST', { refreshToken: session.refreshToken });
    const tokens = response.status === 401 ? null : await read(response);
    if (getSession() === session) setSession(tokens && { ...session, ...tokens });
}

const renew = (session: Session) => (refreshing ??= refresh(session).finally(() => (refreshing = undefined)));

export function checkSession() {
    const session = getSession();
    if (session) renew(session).catch(() => {});
}

export async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
    const session = getSession();
    let response = await send(path, method, body, session?.accessToken);

    if (response.status === 401 && session) {
        if (getSession() === session) await renew(session);

        const renewed = getSession();
        if (renewed?.username !== session.username) throw new Error('Please log in again.');
        response = await send(path, method, body, renewed.accessToken);
    }

    if (response.status === 401) throw new Error(session ? 'Please log in again.' : 'Wrong username or password.');

    return read(response);
}
