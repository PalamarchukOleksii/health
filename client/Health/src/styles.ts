import { Color } from 'expo-router';
import { Platform, StyleSheet, useColorScheme, type ColorSchemeName } from 'react-native';

function getColors() {
  if (Platform.OS === 'ios') {
    return {
      primary: Color.ios.systemBlue,
      onPrimary: '#FFFFFF',
      highlight: Color.ios.systemBlue,
      onHighlight: '#FFFFFF',
      background: Color.ios.systemGroupedBackground,
      surface: Color.ios.secondarySystemGroupedBackground,
      text: Color.ios.label,
      placeholder: Color.ios.placeholderText,
      field: Color.ios.tertiarySystemFill,
      error: Color.ios.systemRed,
      onError: '#FFFFFF',
    };
  }

  const { dynamic } = Color.android;
  return {
    primary: dynamic.primary,
    onPrimary: dynamic.onPrimary,
    highlight: dynamic.primaryContainer,
    onHighlight: dynamic.onPrimaryContainer,
    background: dynamic.surface,
    surface: dynamic.surfaceContainer,
    text: dynamic.onSurface,
    placeholder: dynamic.onSurfaceVariant,
    field: dynamic.surfaceContainerHighest,
    error: dynamic.error,
    onError: dynamic.onError,
  };
}

// Android reads the colors when this runs, so it has to run again when the scheme changes.
function createStyles(_scheme: ColorSchemeName | null) {
  const colors = getColors();

  const styles = StyleSheet.create({
    screen: { flex: 1, padding: 16, gap: 16, backgroundColor: colors.background },
    listHeader: { gap: 16, paddingBottom: 8 },
    page: { flex: 1, backgroundColor: colors.background },
    pageContent: { padding: 16, gap: 16 },
    field: { gap: 6 },
    list: { gap: 8 },
    row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 16 },
    title: { fontSize: 28, fontWeight: 'bold', color: colors.text },
    heading: { fontSize: 18, fontWeight: '600', color: colors.text },
    text: { fontSize: 16, color: colors.text },
    muted: { fontSize: 14, color: colors.placeholder },
    hero: { padding: 20, gap: 16, backgroundColor: colors.highlight, borderRadius: 24 },
    heroValue: { fontSize: 40, fontWeight: 'bold', color: colors.onHighlight },
    heroText: { fontSize: 16, color: colors.onHighlight },
    circle: { alignItems: 'center', justifyContent: 'center' },
    circleTrack: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, borderColor: colors.onHighlight, opacity: 0.2 },
    circleHalf: { position: 'absolute', top: 0, bottom: 0, overflow: 'hidden' },
    card: { padding: 16, backgroundColor: colors.surface, borderRadius: 12 },
    input: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, backgroundColor: colors.field, borderRadius: 10 },
    inputText: { flex: 1, minWidth: 0, paddingVertical: 14, paddingHorizontal: 0, fontSize: 16, color: colors.text },
    inputCompact: { width: 60, paddingHorizontal: 4 },
    inputTextCompact: { paddingVertical: 8, textAlign: 'center' },
    swipeAction: { width: 80, margin: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 12 },
    set: { padding: 8, gap: 4, backgroundColor: colors.background, borderRadius: 12 },
    setRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    setType: { width: 56 },
    setFailure: { flex: 1, textAlign: 'center', alignItems: 'center' },
    setLabel: { width: 60, textAlign: 'center' },
    button: { paddingVertical: 14, paddingHorizontal: 24, alignItems: 'center', backgroundColor: colors.primary, borderRadius: 10 },
    buttonText: { fontSize: 16, fontWeight: '600', color: colors.onPrimary },
    chip: { flex: 1, paddingVertical: 12, alignItems: 'center', backgroundColor: colors.surface, borderRadius: 10 },
    chipText: { fontSize: 16, fontWeight: '600', color: colors.primary },
    overlay: { flex: 1, padding: 24, paddingTop: 160, backgroundColor: 'rgba(0, 0, 0, 0.5)' },
    dialog: { padding: 20, gap: 16, backgroundColor: colors.surface, borderRadius: 20 },
    link: { padding: 8, fontSize: 16, textAlign: 'center', color: colors.primary },
    error: { fontSize: 14, color: colors.error },
  });

  return { colors, styles };
}

export const useStyles = () => createStyles(useColorScheme());
