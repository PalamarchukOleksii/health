import { getToken, setToken } from '@/session';

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:5007';

type ProblemDetails = {
    title: string;
    status: number;
    detail?: string;
    errors?: Record<string, string[]>;
};

function errorMessage({ title, detail, errors }: ProblemDetails) {
    return errors ? Object.values(errors).flat().join('\n') : (detail ?? title);
}

export async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
    const token = getToken();
    const response = await fetch(`${API_URL}/api/v1${path}`, {
        method,
        headers: {
            'Content-Type': 'application/json',
            ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify(body),
    });

    if (response.status === 401) {
        if (token) setToken(null); // expired: back to login
        throw new Error(token ? 'Please log in again.' : 'Wrong email or password.');
    }

    const text = await response.text(); // some responses are empty
    const data = text ? JSON.parse(text) : undefined;

    if (!response.ok) throw new Error(errorMessage(data));

    return data;
}