import { request } from '@/api/client';
import { dayQuery } from '@/day';

// The position is the number the API uses for the type.
export const SET_TYPES = ['Regular', 'Warm-up', 'Drop set'];

export type SetInput = { reps: number; weightKg: number; type: number; toFailure: boolean; isPlanned?: boolean };
export type WorkoutSet = SetInput & { id: string; exerciseId: string; exerciseName: string };
export type SetTotals = { sets: number; reps: number; weightKg: number };
export type Workout = { id: string; startedAtUtc: string; finishedAtUtc: string | null };

export const getWorkouts = () => request<Workout[]>('/workouts');
export const getWorkout = (id: string) => request<Workout & { sets: WorkoutSet[] }>(`/workouts/${id}`);
export const getWorkoutTotal = (date: string, days: number) =>
  request<SetTotals & { workouts: number; minutes: number }>(`/workouts/total?${dayQuery(date, days)}`);
export type MuscleSets = { muscle: string; sets: number };
export const getMuscleSets = (date: string, days: number) => request<MuscleSets[]>(`/workouts/muscles?${dayQuery(date, days)}`);
export const startWorkout = (routineId?: string) => request<Workout>(`/workouts${routineId ? `?routineId=${routineId}` : ''}`, 'POST');
export const finishWorkout = (id: string) => request(`/workouts/${id}/finish`, 'POST');
export const deleteWorkout = (id: string) => request(`/workouts/${id}`, 'DELETE');

export const getPreviousSets = (workoutId: string, exerciseId: string) => request<SetInput[]>(`/workouts/${workoutId}/exercises/${exerciseId}/previous-sets`);
export const addSet = (workoutId: string, exerciseId: string, set: SetInput) => request(`/workouts/${workoutId}/sets`, 'POST', { exerciseId, ...set });
export const updateSet = (workoutId: string, id: string, set: SetInput) => request(`/workouts/${workoutId}/sets/${id}`, 'PUT', set);
export const deleteSet = (workoutId: string, id: string) => request(`/workouts/${workoutId}/sets/${id}`, 'DELETE');

export const workoutDate = ({ startedAtUtc }: Workout) =>
  new Date(startedAtUtc).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' });

const formatTime = (utc: string) => new Date(utc).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export const workoutTime = ({ startedAtUtc, finishedAtUtc }: Workout) =>
  `${formatTime(startedAtUtc)} – ${finishedAtUtc ? formatTime(finishedAtUtc) : 'in progress'}`;

export const formatMinutes = (minutes: number) => (minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`);

export function sumSets(sets: SetInput[]): SetTotals {
  const done = sets.filter((set) => !set.isPlanned);
  return {
    sets: done.length,
    reps: done.reduce((sum, { reps }) => sum + reps, 0),
    weightKg: done.reduce((sum, { reps, weightKg }) => sum + reps * weightKg, 0),
  };
}

export function workoutDuration({ startedAtUtc, finishedAtUtc }: Workout, now: number) {
  const end = finishedAtUtc ? Date.parse(finishedAtUtc) : now;
  const minutes = Math.max(0, Math.floor((end - Date.parse(startedAtUtc)) / 60000));
  return formatMinutes(minutes);
}
