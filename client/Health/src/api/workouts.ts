import { request } from '@/api/client';

export type SetInput = { reps: number; weightKg: number };
export type WorkoutSet = SetInput & { id: string; exerciseId: string; exerciseName: string };
export type Workout = { id: string; startedAtUtc: string; finishedAtUtc: string | null };

export const getWorkouts = () => request<Workout[]>('/workouts');
export const getWorkout = (id: string) => request<Workout & { sets: WorkoutSet[] }>(`/workouts/${id}`);
export const startWorkout = () => request<Workout>('/workouts', 'POST');
export const finishWorkout = (id: string) => request(`/workouts/${id}/finish`, 'POST');
export const deleteWorkout = (id: string) => request(`/workouts/${id}`, 'DELETE');

export const addSet = (workoutId: string, exerciseId: string, set: SetInput) => request(`/workouts/${workoutId}/sets`, 'POST', { exerciseId, ...set });
export const updateSet = (workoutId: string, id: string, set: SetInput) => request(`/workouts/${workoutId}/sets/${id}`, 'PUT', set);
export const deleteSet = (workoutId: string, id: string) => request(`/workouts/${workoutId}/sets/${id}`, 'DELETE');

export const workoutDate = ({ startedAtUtc }: Workout) =>
  new Date(startedAtUtc).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' });

export function workoutTime({ startedAtUtc, finishedAtUtc }: Workout) {
  const start = new Date(startedAtUtc);
  const time = start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  if (!finishedAtUtc) return `${time} · In progress`;
  return `${time} · ${Math.round((new Date(finishedAtUtc).getTime() - start.getTime()) / 60000)} min`;
}
