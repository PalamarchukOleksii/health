import { ScrollView, Text } from 'react-native';

import { ExportButton } from '@/components/ExportButton';
import { useStyles } from '@/styles';

export default function Export() {
  const { styles } = useStyles();

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.pageContent}>
      <Text style={styles.text}>Save everything you logged, with your foods, recipes, exercises, routines, goals and settings, in one JSON file. Choose the folder for it.</Text>
      <ExportButton />
    </ScrollView>
  );
}
