import { useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Une dépense contient un montant, un titre, une catégorie et une date.
type Expense = {
  id: string;
  title: string;
  amount: number;
  category: string;
  date: string;
};

const categories = [
  { name: 'Alimentation', emoji: '🥑', color: '#E9F5EA' },
  { name: 'Transport', emoji: '🚌', color: '#EAF0FB' },
  { name: 'Logement', emoji: '🏠', color: '#F8ECE7' },
  { name: 'Loisirs', emoji: '🎈', color: '#F6EAF3' },
  { name: 'Autre', emoji: '✨', color: '#F1EEF9' },
];

const monthlyBudget = 250000;
const storageKey = 'mon-budget-depenses';

function formatMoney(amount: number) {
  return `${Math.round(amount).toLocaleString('fr-FR')} F CFA`;
}

function getCategoryEmoji(category: string) {
  return categories.find((item) => item.name === category)?.emoji ?? '✨';
}

export default function HomeScreen() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [title, setTitle] = useState('');
  const [amountText, setAmountText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Alimentation');

  // On charge les dépenses enregistrées sur le téléphone à l'ouverture.
  useEffect(() => {
    async function loadExpenses() {
      try {
        const savedExpenses = await AsyncStorage.getItem(storageKey);
        if (savedExpenses) {
          setExpenses(JSON.parse(savedExpenses) as Expense[]);
        }
      } catch {
        Alert.alert('Chargement impossible', 'Tes dépenses enregistrées n’ont pas pu être lues.');
      } finally {
        setIsLoaded(true);
      }
    }

    loadExpenses();
  }, []);

  // On sauvegarde dès que la liste change, après avoir fini le premier chargement.
  useEffect(() => {
    if (!isLoaded) return;
    AsyncStorage.setItem(storageKey, JSON.stringify(expenses)).catch(() => {
      Alert.alert('Sauvegarde impossible', 'Vérifie le stockage disponible sur ton appareil.');
    });
  }, [expenses, isLoaded]);

  // Le total ne comprend que les dépenses du mois en cours.
  const totalSpent = useMemo(
    () => expenses
      .filter((expense) => expense.date.slice(0, 7) === new Date().toISOString().slice(0, 7))
      .reduce((total, expense) => total + expense.amount, 0),
    [expenses]
  );
  const remaining = Math.max(monthlyBudget - totalSpent, 0);
  const progress = Math.min(totalSpent / monthlyBudget, 1);

  function addExpense() {
    const amount = Number(amountText.replace(',', '.'));
    if (!title.trim() || !Number.isFinite(amount) || amount <= 0) {
      Alert.alert('Informations manquantes', 'Entre un nom et un montant supérieur à zéro.');
      return;
    }

    const newExpense: Expense = {
      id: `${Date.now()}`,
      title: title.trim(),
      amount,
      category: selectedCategory,
      date: new Date().toISOString(),
    };

    setExpenses((currentExpenses) => [newExpense, ...currentExpenses]);
    setTitle('');
    setAmountText('');
  }

  function deleteExpense(id: string) {
    setExpenses((currentExpenses) => currentExpenses.filter((expense) => expense.id !== id));
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <View>
              <Text style={styles.eyebrow}>MON ARGENT, EN CLAIR</Text>
              <Text style={styles.heading}>Bonjour 👋</Text>
            </View>
            <View style={styles.avatar}><Text style={styles.avatarText}>M</Text></View>
          </View>

          <View style={styles.summaryCard}>
            <View style={styles.summaryTop}>
              <View>
                <Text style={styles.cardLabel}>Dépensé ce mois</Text>
                <Text style={styles.total}>{formatMoney(totalSpent)}</Text>
              </View>
              <View style={styles.calendarIcon}><Text style={styles.calendarEmoji}>📊</Text></View>
            </View>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
            </View>
            <View style={styles.budgetLine}>
              <Text style={styles.budgetText}>Budget : {formatMoney(monthlyBudget)}</Text>
              <Text style={styles.budgetText}>{formatMoney(remaining)} restants</Text>
            </View>
          </View>

          <View style={styles.sectionHeading}>
            <View>
              <Text style={styles.sectionTitle}>Ajouter une dépense</Text>
              <Text style={styles.sectionHint}>Note tes achats au fur et à mesure</Text>
            </View>
            <Text style={styles.sparkle}>✳</Text>
          </View>

          <View style={styles.formCard}>
            <Text style={styles.inputLabel}>Qu’as-tu acheté ?</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Ex. Courses du marché"
              placeholderTextColor="#929A9B"
              style={styles.input}
              returnKeyType="next"
            />

            <Text style={[styles.inputLabel, styles.amountLabel]}>Montant</Text>
            <View style={styles.amountInputWrap}>
              <TextInput
                value={amountText}
                onChangeText={setAmountText}
                placeholder="0"
                placeholderTextColor="#929A9B"
                keyboardType="decimal-pad"
                style={styles.amountInput}
              />
              <Text style={styles.currency}>F CFA</Text>
            </View>

            <Text style={[styles.inputLabel, styles.categoryLabel]}>Catégorie</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryList}>
              {categories.map((category) => {
                const isSelected = selectedCategory === category.name;
                return (
                  <Pressable
                    key={category.name}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => setSelectedCategory(category.name)}
                    style={[styles.categoryChip, isSelected && styles.categoryChipSelected]}>
                    <Text style={styles.categoryEmoji}>{category.emoji}</Text>
                    <Text style={[styles.categoryName, isSelected && styles.categoryNameSelected]}>
                      {category.name}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <Pressable
              accessibilityRole="button"
              onPress={addExpense}
              style={({ pressed }) => [styles.addButton, pressed && styles.buttonPressed]}>
              <Text style={styles.addButtonText}>＋  Enregistrer la dépense</Text>
            </Pressable>
          </View>

          <View style={styles.historyHeader}>
            <View>
              <Text style={styles.sectionTitle}>Dépenses récentes</Text>
              <Text style={styles.sectionHint}>{expenses.length} dépense{expenses.length > 1 ? 's' : ''} enregistrée{expenses.length > 1 ? 's' : ''}</Text>
            </View>
            <Text style={styles.historyIcon}>↗</Text>
          </View>

          {expenses.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyEmoji}>🧾</Text>
              <Text style={styles.emptyTitle}>Ton historique est vide</Text>
              <Text style={styles.emptyText}>Ta première dépense apparaîtra ici.</Text>
            </View>
          ) : (
            <View style={styles.expenseList}>
              {expenses.map((expense) => (
                <View key={expense.id} style={styles.expenseRow}>
                  <View style={[styles.expenseIcon, { backgroundColor: categories.find((item) => item.name === expense.category)?.color ?? '#F1EEF9' }]}>
                    <Text style={styles.expenseEmoji}>{getCategoryEmoji(expense.category)}</Text>
                  </View>
                  <View style={styles.expenseDetails}>
                    <Text style={styles.expenseTitle} numberOfLines={1}>{expense.title}</Text>
                    <Text style={styles.expenseMeta}>{expense.category} · {new Date(expense.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</Text>
                  </View>
                  <View style={styles.expenseAmountWrap}>
                    <Text style={styles.expenseAmount}>−{formatMoney(expense.amount)}</Text>
                    <Pressable onPress={() => deleteExpense(expense.id)} accessibilityRole="button" accessibilityLabel={`Supprimer ${expense.title}`}>
                      <Text style={styles.deleteText}>Supprimer</Text>
                    </Pressable>
                  </View>
                </View>
              ))}
            </View>
          )}

          <Text style={styles.footer}>Tes petites habitudes font une grande différence 🌱</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: { flex: 1, backgroundColor: '#F7F8F4' },
  page: { width: '100%', maxWidth: 620, alignSelf: 'center', paddingHorizontal: 22, paddingTop: 14, paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 },
  eyebrow: { color: '#798381', fontSize: 10, fontWeight: '700', letterSpacing: 1.7, marginBottom: 5 },
  heading: { color: '#172B29', fontSize: 29, fontWeight: '800', letterSpacing: -0.8 },
  avatar: { width: 43, height: 43, borderRadius: 22, backgroundColor: '#DFE9D9', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#315B4C', fontSize: 17, fontWeight: '800' },
  summaryCard: { padding: 20, backgroundColor: '#173D35', borderRadius: 23, marginBottom: 29 },
  summaryTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardLabel: { color: '#C6D8D0', fontSize: 13, fontWeight: '500', marginBottom: 7 },
  total: { color: '#FFFFFF', fontSize: 27, fontWeight: '800', letterSpacing: -0.5 },
  calendarIcon: { width: 43, height: 43, borderRadius: 15, backgroundColor: '#2A5148', alignItems: 'center', justifyContent: 'center' },
  calendarEmoji: { fontSize: 20 },
  progressTrack: { height: 7, backgroundColor: '#46645D', borderRadius: 6, marginTop: 18, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#C6E587', borderRadius: 6 },
  budgetLine: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  budgetText: { color: '#D7E4DF', fontSize: 11, fontWeight: '500' },
  sectionHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  sectionTitle: { color: '#1B302D', fontSize: 19, fontWeight: '800', letterSpacing: -0.3 },
  sectionHint: { color: '#87908C', fontSize: 12, marginTop: 4 },
  sparkle: { color: '#8BA66B', fontSize: 25 },
  formCard: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 17, borderWidth: 1, borderColor: '#ECEFE9' },
  inputLabel: { color: '#354441', fontSize: 12, fontWeight: '700', marginBottom: 8 },
  input: { height: 46, borderWidth: 1, borderColor: '#E8EBE6', borderRadius: 12, paddingHorizontal: 13, color: '#21312E', fontSize: 14, backgroundColor: '#FBFCFA' },
  amountLabel: { marginTop: 16 },
  amountInputWrap: { height: 46, borderWidth: 1, borderColor: '#E8EBE6', borderRadius: 12, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 13, backgroundColor: '#FBFCFA' },
  amountInput: { flex: 1, color: '#21312E', fontSize: 16, fontWeight: '700', paddingVertical: 0 },
  currency: { color: '#6E7A76', fontSize: 12, fontWeight: '700' },
  categoryLabel: { marginTop: 16 },
  categoryList: { gap: 7, paddingBottom: 3 },
  categoryChip: { flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 1, borderColor: '#E9ECE7', paddingHorizontal: 10, paddingVertical: 8, borderRadius: 20, backgroundColor: '#FFFFFF' },
  categoryChipSelected: { backgroundColor: '#E9F2E5', borderColor: '#ADC49F' },
  categoryEmoji: { fontSize: 13 },
  categoryName: { color: '#6B7772', fontSize: 11, fontWeight: '600' },
  categoryNameSelected: { color: '#315B4C' },
  addButton: { minHeight: 48, backgroundColor: '#315C4D', borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginTop: 17 },
  buttonPressed: { opacity: 0.8, transform: [{ scale: 0.99 }] },
  addButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  historyHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 28, marginBottom: 12 },
  historyIcon: { fontSize: 25, color: '#78966D' },
  emptyCard: { backgroundColor: '#FFFFFF', borderRadius: 18, borderWidth: 1, borderColor: '#ECEFE9', alignItems: 'center', padding: 22 },
  emptyEmoji: { fontSize: 27, marginBottom: 8 },
  emptyTitle: { color: '#30403C', fontSize: 14, fontWeight: '700' },
  emptyText: { color: '#89938E', fontSize: 12, marginTop: 5 },
  expenseList: { backgroundColor: '#FFFFFF', borderRadius: 18, borderWidth: 1, borderColor: '#ECEFE9', paddingHorizontal: 13 },
  expenseRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: '#F0F2EE' },
  expenseIcon: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  expenseEmoji: { fontSize: 18 },
  expenseDetails: { flex: 1, minWidth: 0, marginHorizontal: 10 },
  expenseTitle: { color: '#2A3734', fontSize: 13, fontWeight: '700' },
  expenseMeta: { color: '#909994', fontSize: 10, marginTop: 4 },
  expenseAmountWrap: { alignItems: 'flex-end' },
  expenseAmount: { color: '#263A35', fontSize: 12, fontWeight: '800' },
  deleteText: { color: '#A26B63', fontSize: 10, marginTop: 4 },
  footer: { color: '#9AA39D', textAlign: 'center', fontSize: 11, marginTop: 22 },
});
