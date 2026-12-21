import { useState, useSyncExternalStore } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { currentStreak, dateKey, useHabits } from '@/hooks/use-habits';
import { useTheme } from '@/hooks/use-theme';

const ACCENT = '#3c87f7';

// The date/locale differ between static render and the client, so render it on the
// client only (empty on the server and during hydration) to avoid a hydration mismatch.
const subscribeNoop = () => () => {};
const getServerDateLabel = () => '';
const getDateLabel = () =>
  new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });

export default function HabitsScreen() {
  const theme = useTheme();
  const { habits, loaded, addHabit, toggleToday, deleteHabit } = useHabits();
  const [name, setName] = useState('');
  // Set after mount: the date and locale differ between static render and the client,
  // which would otherwise cause a hydration mismatch on web.
  const dateLabel = useSyncExternalStore(subscribeNoop, getDateLabel, getServerDateLabel);
  const today = dateKey();
  const doneCount = habits.filter((h) => h.completions.includes(today)).length;

  const submit = () => {
    addHabit(name);
    setName('');
  };

  const confirmDelete = (id: string, habitName: string) => {
    if (Platform.OS === 'web') {
      deleteHabit(id);
      return;
    }
    Alert.alert('Delete habit', `Delete "${habitName}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteHabit(id) },
    ]);
  };

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ThemedText type="subtitle">Today</ThemedText>
          <ThemedText themeColor="textSecondary">
            {dateLabel}
            {habits.length > 0 ? `  ·  ${doneCount}/${habits.length} done` : ''}
          </ThemedText>

          <ThemedView style={styles.inputRow}>
            <TextInput
              value={name}
              onChangeText={setName}
              onSubmitEditing={submit}
              placeholder="New habit…"
              placeholderTextColor={theme.textSecondary}
              returnKeyType="done"
              style={[styles.input, { backgroundColor: theme.backgroundElement, color: theme.text }]}
            />
            <Pressable
              onPress={submit}
              accessibilityRole="button"
              accessibilityLabel="Add habit"
              style={[styles.addButton, { opacity: name.trim() ? 1 : 0.4 }]}>
              <ThemedText style={styles.addText}>Add</ThemedText>
            </Pressable>
          </ThemedView>

          <FlatList
            data={habits}
            keyExtractor={(h) => h.id}
            contentContainerStyle={styles.list}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              <ThemedText themeColor="textSecondary" style={styles.empty}>
                {loaded ? 'No habits yet. Add one above to get started.' : ''}
              </ThemedText>
            }
            renderItem={({ item }) => {
              const done = item.completions.includes(today);
              const streak = currentStreak(item);
              return (
                <Pressable
                  onPress={() => toggleToday(item.id)}
                  onLongPress={() => confirmDelete(item.id, item.name)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: done }}
                  accessibilityHint="Long press to delete"
                  style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
                  <ThemedView
                    style={[
                      styles.check,
                      done
                        ? { backgroundColor: ACCENT, borderColor: ACCENT }
                        : { borderColor: theme.textSecondary },
                    ]}>
                    {done && <ThemedText style={styles.checkMark}>✓</ThemedText>}
                  </ThemedView>
                  <ThemedView style={styles.cardText}>
                    <ThemedText
                      style={done && { textDecorationLine: 'line-through', opacity: 0.6 }}>
                      {item.name}
                    </ThemedText>
                    <ThemedText type="small" themeColor="textSecondary">
                      {streak > 0 ? `🔥 ${streak} day streak` : 'No streak yet'}
                    </ThemedText>
                  </ThemedView>
                </Pressable>
              );
            }}
          />
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, flexDirection: 'row', justifyContent: 'center' },
  safeArea: {
    flex: 1,
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
  },
  flex: { flex: 1, gap: Spacing.one },
  inputRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginTop: Spacing.three,
    backgroundColor: 'transparent',
  },
  input: {
    flex: 1,
    borderRadius: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two + Spacing.one,
    fontSize: 16,
  },
  addButton: {
    backgroundColor: ACCENT,
    borderRadius: Spacing.three,
    paddingHorizontal: Spacing.three,
    justifyContent: 'center',
  },
  addText: { color: '#fff', fontWeight: 600 },
  list: { gap: Spacing.two, paddingVertical: Spacing.three },
  empty: { textAlign: 'center', marginTop: Spacing.five },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: Spacing.three,
  },
  check: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkMark: { color: '#fff', fontSize: 16, lineHeight: 20, fontWeight: 700 },
  cardText: { flex: 1, backgroundColor: 'transparent' },
});
