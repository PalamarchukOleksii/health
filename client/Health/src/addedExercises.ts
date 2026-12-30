import { createStore } from '@/store';

export type AddedExercise = { workoutId: string; exerciseId: string; exerciseName: string };

// The server knows an exercise is in a workout only from its sets, so the phone remembers the picked ones and their order.
const store = createStore<AddedExercise[]>('addedExercises', []);

export const ROUTINE_FORM = 'routine';

export const useAddedExercises = store.useValue;

export const removeExercise = (workoutId: string, exerciseId: string) =>
  store.set(store.get().filter((added) => added.workoutId !== workoutId || added.exerciseId !== exerciseId));

export function addExercise(exercise: AddedExercise) {
  removeExercise(exercise.workoutId, exercise.exerciseId);
  store.set([...store.get(), exercise]);
}

export const setExercises = (workoutId: string, exercises: Omit<AddedExercise, 'workoutId'>[]) =>
  store.set([...store.get().filter((added) => added.workoutId !== workoutId), ...exercises.map(({ exerciseId, exerciseName }) => ({ workoutId, exerciseId, exerciseName }))]);

export function moveExercise(workoutId: string, exercises: AddedExercise[], from: number, to: number) {
  const moved = [...exercises];
  moved.splice(to, 0, ...moved.splice(from, 1));
  setExercises(workoutId, moved);
}

export const clearExercises = (workoutId: string) => setExercises(workoutId, []);
