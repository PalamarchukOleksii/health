import { request } from '@/api/client';
import type { SetInput } from '@/api/workouts';

export type RoutineExercise = { exerciseId: string; exerciseName: string; sets: SetInput[] };
export type RoutineInput = { name: string; exercises: { exerciseId: string; sets: SetInput[] }[] };
export type Routine = { id: string; name: string; exercises: RoutineExercise[] };

export const getRoutines = () => request<Routine[]>('/routines');
export const createRoutine = (routine: RoutineInput) => request('/routines', 'POST', routine);
export const updateRoutine = (id: string, routine: RoutineInput) => request(`/routines/${id}`, 'PUT', routine);
export const deleteRoutine = (id: string) => request(`/routines/${id}`, 'DELETE');
