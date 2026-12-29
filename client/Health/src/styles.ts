import { StyleSheet } from 'react-native';

export const colors = {
  primary: '#1570C9',
  background: '#F4F6F8',
  surface: '#FFFFFF',
  text: '#1A1A1A',
  border: '#C4C9D0',
  error: '#C62828',
};

export const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16, gap: 16, backgroundColor: colors.background },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 28, fontWeight: 'bold', color: colors.text },
  text: { fontSize: 16, color: colors.text },
  card: { padding: 16, backgroundColor: colors.surface, borderRadius: 12 },
  input: { padding: 14, backgroundColor: colors.surface, fontSize: 16, color: colors.text, borderWidth: 1, borderColor: colors.border, borderRadius: 10 },
  button: { padding: 14, alignItems: 'center', backgroundColor: colors.primary, borderRadius: 10 },
  buttonText: { fontSize: 16, fontWeight: '600', color: colors.surface },
  link: { padding: 8, fontSize: 16, textAlign: 'center', color: colors.primary },
  error: { fontSize: 14, color: colors.error },
});
