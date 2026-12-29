import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const tips = [
  { number: '01', title: 'Note chaque dépense', text: 'Même un petit achat compte. Ajoute-le le jour même pour garder un historique fidèle.', emoji: '📝' },
  { number: '02', title: 'Choisis une limite', text: 'Un budget mensuel t’aide à savoir combien tu peux dépenser sans te mettre en difficulté.', emoji: '🎯' },
  { number: '03', title: 'Regarde les catégories', text: 'À la fin de la semaine, vérifie où part ton argent et choisis un petit objectif.', emoji: '🔎' },
];

export default function TipsScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.page}>
        <Text style={styles.eyebrow}>PRENDRE DE BONNES HABITUDES</Text>
        <Text style={styles.title}>Tes finances, pas à pas 🌱</Text>
        <Text style={styles.intro}>Quelques gestes simples pour mieux comprendre tes dépenses.</Text>

        <View style={styles.highlight}>
          <Text style={styles.highlightEmoji}>💡</Text>
          <View style={styles.highlightContent}>
            <Text style={styles.highlightTitle}>Un conseil pour commencer</Text>
            <Text style={styles.highlightText}>Fixe-toi un budget réaliste. Tu pourras le modifier selon tes besoins.</Text>
          </View>
        </View>

        {tips.map((tip) => (
          <View key={tip.number} style={styles.tipCard}>
            <View style={styles.tipTop}>
              <Text style={styles.tipNumber}>{tip.number}</Text>
              <Text style={styles.tipEmoji}>{tip.emoji}</Text>
            </View>
            <Text style={styles.tipTitle}>{tip.title}</Text>
            <Text style={styles.tipText}>{tip.text}</Text>
          </View>
        ))}
        <Text style={styles.footer}>Tu peux avancer à ton rythme.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F7F8F4' },
  page: { width: '100%', maxWidth: 620, alignSelf: 'center', paddingHorizontal: 22, paddingTop: 24, paddingBottom: 40 },
  eyebrow: { color: '#798381', fontSize: 10, fontWeight: '700', letterSpacing: 1.5, marginBottom: 8 },
  title: { color: '#172B29', fontSize: 28, fontWeight: '800', letterSpacing: -0.6 },
  intro: { color: '#78827D', fontSize: 14, lineHeight: 21, marginTop: 8, marginBottom: 23 },
  highlight: { flexDirection: 'row', backgroundColor: '#EAF1E4', borderRadius: 18, padding: 17, marginBottom: 20, gap: 12 },
  highlightEmoji: { fontSize: 23 },
  highlightContent: { flex: 1 },
  highlightTitle: { color: '#31513E', fontSize: 14, fontWeight: '800', marginBottom: 5 },
  highlightText: { color: '#58715C', fontSize: 12, lineHeight: 18 },
  tipCard: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#ECEFE9', borderRadius: 18, padding: 17, marginBottom: 12 },
  tipTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  tipNumber: { color: '#92A386', fontSize: 12, fontWeight: '800', letterSpacing: 1 },
  tipEmoji: { fontSize: 20 },
  tipTitle: { color: '#263A35', fontSize: 15, fontWeight: '800' },
  tipText: { color: '#7B8781', fontSize: 12, lineHeight: 19, marginTop: 5 },
  footer: { textAlign: 'center', color: '#9AA39D', fontSize: 12, marginTop: 12 },
});
