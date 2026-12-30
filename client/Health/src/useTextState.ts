import { useNativeState } from '@expo/ui';
import { useLayoutEffect, useRef } from 'react';

// Native fields keep their own text. This passes on what is typed, and changes the text only when the value comes from somewhere else.
export function useTextState(value: string, onChangeText: (text: string) => void, digitsOnly: boolean) {
  const state = useNativeState(value);
  const typed = useRef(value);

  useLayoutEffect(() => {
    if (value === typed.current) return;
    typed.current = value;
    state.set(value);
  }, [value, state]);

  const change = (text: string) => {
    const allowed = digitsOnly ? text.replace(/\D/g, '') : text;
    if (allowed !== text) state.set(allowed);
    typed.current = allowed;
    onChangeText(allowed);
  };

  return { state, change };
}
