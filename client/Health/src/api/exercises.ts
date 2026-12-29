import { request } from '@/api/client';

export const MUSCLES = ['abdominals', 'abductors', 'adductors', 'biceps', 'calves', 'chest', 'forearms', 'glutes', 'hamstrings', 'lats', 'lower back', 'middle back', 'neck', 'quadriceps', 'shoulders', 'traps', 'triceps'];
export const EQUIPMENT = ['bands', 'barbell', 'body only', 'cable', 'dumbbell', 'e-z curl bar', 'exercise ball', 'foam roll', 'kettlebells', 'machine', 'medicine ball', 'other'];

export type ExerciseInput = { name: string; muscle: string; equipment: string };
export type Exercise = ExerciseInput & { id: string; userId: string | null };

export const getExercises = () => request<Exercise[]>('/exercises');
export const createExercise = (exercise: ExerciseInput) => request('/exercises', 'POST', exercise);
export const deleteExercise = (id: string) => request(`/exercises/${id}`, 'DELETE');
