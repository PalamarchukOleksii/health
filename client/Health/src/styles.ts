import { Color } from 'expo-router';
import { Platform, StyleSheet, useColorScheme, type ColorSchemeName } from 'react-native';

function getColors() {
  if (Platform.OS === 'ios') {
    return {
      primary: Color.ios.systemBlue,
      onPrimary: '#FFFFFF',
      background: Color.ios.systemGroupedBackground,
      surface: Color.ios.secondarySystemGroupedBackground,
      text: Color.ios.label,
      placeholder: Color.ios.placeholderText,
      border: Color.ios.separator,
      error: Color.ios.systemRed,
    };
  }

  const { dynamic } = Color.android;
  return {
    primary: dynamic.primary,
    onPrimary: dynamic.onPrimary,
    background: dynamic.surface,
    surface: dynamic.surfaceContainer,
    text: dynamic.onSurface,
    placeholder: dynamic.onSurfaceVariant,
    border: dynamic.outline,
    error: dynamic.error,
  };
}

// Android reads the colors when this runs, so it has to run again when the scheme changes.
function createStyles(_scheme: ColorSchemeName | null) {
  const colors = getColors();

  const styles = StyleSheet.create({
    screen: { flex: 1, padding: 16, gap: 16, backgroundColor: colors.background },
    row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    title: { fontSize: 28, fontWeight: 'bold', color: colors.text },
    text: { fontSize: 16, color: colors.text },
    card: { padding: 16, backgroundColor: colors.surface, borderRadius: 12 },
    input: { padding: 14, backgroundColor: colors.surface, fontSize: 16, color: colors.text, borderWidth: 1, borderColor: colors.border, borderRadius: 10 },
    button: { padding: 14, alignItems: 'center', backgroundColor: colors.primary, borderRadius: 10 },
    buttonText: { fontSize: 16, fontWeight: '600', color: colors.onPrimary },
    link: { padding: 8, fontSize: 16, textAlign: 'center', color: colors.primary },
    error: { fontSize: 14, color: colors.error },
  });

  return { colors, styles };
}

export const useStyles = () => createStyles(useColorScheme());
