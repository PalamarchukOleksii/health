const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:5007';

export async function getHealth(): Promise<{ status: string }> {
  const response = await fetch(`${API_URL}/api/v1/health`);
  return response.json();
}
