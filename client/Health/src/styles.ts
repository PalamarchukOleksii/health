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
    listHeader: { gap: 16, paddingBottom: 14 },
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
    heroHeading: { color: colors.onHighlight },
    circle: { alignItems: 'center', justifyContent: 'center' },
    circleTrack: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, borderColor: colors.onHighlight, opacity: 0.2 },
    circleHalf: { position: 'absolute', top: 0, bottom: 0, overflow: 'hidden' },
    card: { padding: 16, backgroundColor: colors.surface, borderRadius: 16 },
    // Rows that belong together, with the same small gap as in native lists.
    group: { gap: 2, borderRadius: 16, overflow: 'hidden' },
    groupRow: { padding: 16, backgroundColor: colors.surface, borderRadius: 4 },
    groupTop: { borderTopLeftRadius: 16, borderTopRightRadius: 16 },
    groupBottom: { borderBottomLeftRadius: 16, borderBottomRightRadius: 16 },
    input: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 14, backgroundColor: colors.field, borderRadius: 10 },
    inputCompact: { width: 60, paddingHorizontal: 4, paddingVertical: 8 },
    swipeAction: { width: 80, margin: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 4 },
    set: { padding: 8, gap: 4, backgroundColor: colors.background, borderRadius: 12 },
    setRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    setType: { width: 68 },
    setNumber: { width: 24, height: 24, marginRight: 6, alignItems: 'center', justifyContent: 'center', borderRadius: 12 },
    setNumberCircle: { borderWidth: 1, borderColor: colors.placeholder },
    setNumberDone: { borderColor: colors.primary, backgroundColor: colors.primary },
    setNumberText: { fontSize: 13, fontWeight: '600', color: colors.placeholder },
    setFailure: { flex: 1, textAlign: 'center', alignItems: 'center' },
    setLabel: { width: 60, textAlign: 'center' },
    chartGrid: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: colors.placeholder, opacity: 0.2 },
    chartCursor: { position: 'absolute', top: 0, bottom: 0, width: 1, backgroundColor: colors.placeholder, opacity: 0.5 },
    chartGoal: { position: 'absolute', left: 0, right: 0, height: 1, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.placeholder },
    chartBar: { position: 'absolute', bottom: 0, backgroundColor: colors.primary },
    chartLine: { position: 'absolute', height: 2, borderRadius: 1, backgroundColor: colors.primary },
    chartDot: { position: 'absolute', borderWidth: 2, borderRadius: 6, borderColor: colors.surface, backgroundColor: colors.primary },
    chartLabel: { fontSize: 12, lineHeight: 16, color: colors.placeholder },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    menuButton: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 40, paddingLeft: 16, paddingRight: 10, borderRadius: 20, backgroundColor: colors.highlight },
    menuButtonText: { fontSize: 16, fontWeight: '600', color: colors.onHighlight },
    chipText: { fontSize: 16, fontWeight: '600', color: colors.primary },
    error: { fontSize: 14, color: colors.error },
  });

  const header = {
    headerStyle: { backgroundColor: colors.background },
    headerTintColor: colors.primary,
    headerTitleStyle: { color: colors.text },
    headerShadowVisible: false,
    contentStyle: { backgroundColor: colors.background },
  };
  const searchBar = { hideWhenScrolling: false, textColor: colors.text, hintTextColor: colors.placeholder, headerIconColor: colors.primary };

  return { colors, styles, header, searchBar };
}

export const useStyles = () => createStyles(useColorScheme());
