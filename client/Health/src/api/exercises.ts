import { request } from '@/api/client';

export const MUSCLES = ['abdominals', 'abductors', 'adductors', 'biceps', 'calves', 'chest', 'forearms', 'glutes', 'hamstrings', 'lats', 'lower back', 'middle back', 'neck', 'quadriceps', 'shoulders', 'traps', 'triceps'];
export const EQUIPMENT = ['bands', 'barbell', 'body only', 'cable', 'dumbbell', 'e-z curl bar', 'exercise ball', 'foam roll', 'kettlebells', 'machine', 'medicine ball', 'other'];

export type ExerciseInput = { name: string; muscle: string; equipment: string };
export type Exercise = ExerciseInput & { id: string; userId: string | null };

export const getExercises = () => request<Exercise[]>('/exercises');
export const createExercise = (exercise: ExerciseInput) => request('/exercises', 'POST', exercise);
export const deleteExercise = (id: string) => request(`/exercises/${id}`, 'DELETE');

export type BestSet = { startedAtUtc: string; weightKg: number; reps: number; oneRepMaxKg: number };
export type ExerciseProgress = { exerciseId: string; exerciseName: string; workouts: BestSet[] };

export const getExerciseProgress = (exerciseId?: string) => request<ExerciseProgress[]>(`/exercises/progress${exerciseId ? `?exerciseId=${exerciseId}` : ''}`);

export const getRecords = (workouts: BestSet[]) => ({
  bestSet: workouts.reduce((best, set) => (set.weightKg > best.weightKg || (set.weightKg === best.weightKg && set.reps > best.reps) ? set : best)),
  oneRepMax: workouts.reduce((best, set) => (set.oneRepMaxKg > best.oneRepMaxKg ? set : best)),
});

export const formatSet = ({ weightKg, reps }: BestSet) => (weightKg > 0 ? `${weightKg.toLocaleString()} kg × ${reps}` : `${reps} reps`);
