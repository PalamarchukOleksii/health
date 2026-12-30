import { getServer } from '@/server';

export async function getHealth(): Promise<{ status: string }> {
  const response = await fetch(`${getServer()}/api/v1/health`);
  return response.json();
}
