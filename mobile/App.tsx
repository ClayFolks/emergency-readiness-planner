// Made by Farbod Yekta.
import React, { useMemo, useState } from 'react';
import { Linking, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const Engine = require('../web/engine.js');
const License = require('../web/license-core.js');

export default function App() {
  const [adults, setAdults] = useState('2');
  const [children, setChildren] = useState('1');
  const [pets, setPets] = useState('1');
  const [days, setDays] = useState(3);
  const [hazardId, setHazardId] = useState('hurricane');
  const [proKey, setProKey] = useState('');
  const [isPro, setIsPro] = useState(false);
  const [keyMsg, setKeyMsg] = useState('');

  const supplies = useMemo(() => Engine.calculateSupplies({
    adults: Number(adults) || 0,
    children: Number(children) || 0,
    infants: 0,
    seniors: 0,
    pets: Number(pets) || 0,
    days,
    hazardId,
    hasMedicalNeeds: false,
    appliances: Engine.DEFAULT_APPLIANCES,
  }), [adults, children, pets, days, hazardId]);

  const handleActivate = () => {
    const res = License.validate(proKey, 'emergency-readiness-planner');
    if (res.ok) {
      setIsPro(true);
      setKeyMsg('Pro unlocked (' + res.code + ')');
    } else {
      setKeyMsg('Invalid key: ' + res.reason);
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.kicker}>CLAYFOLKS · OFFLINE PLANNER</Text>
        <Text style={styles.title}>Emergency & Disaster Readiness</Text>
        <Text style={styles.sub}>{isPro ? 'Pro Active · 30-Day & Multi-Bag Unlocked' : 'Free Tier · 3-Day Household Supply Engine'}</Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Household & Duration</Text>
          <View style={styles.row}>
            <View style={styles.field}><Text style={styles.label}>Adults</Text><TextInput style={styles.input} keyboardType="number-pad" value={adults} onChangeText={setAdults} /></View>
            <View style={styles.field}><Text style={styles.label}>Children</Text><TextInput style={styles.input} keyboardType="number-pad" value={children} onChangeText={setChildren} /></View>
            <View style={styles.field}><Text style={styles.label}>Pets</Text><TextInput style={styles.input} keyboardType="number-pad" value={pets} onChangeText={setPets} /></View>
          </View>
          <View style={styles.row}>
            {[3, 7, 14, 30].map((d) => (
              <TouchableOpacity key={d} style={[styles.pill, days === d && styles.pillActive]} onPress={() => { if (d === 3 || isPro) setDays(d); else setKeyMsg('Unlock Pro for 7/14/30-day planning'); }}>
                <Text style={styles.pillText}>{d}d{d > 3 && !isPro ? ' 🔒' : ''}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Calculated Readiness Targets ({hazardId})</Text>
          <Text style={styles.metric}>Water: {supplies.water.totalGallons} gal ({supplies.water.totalLiters} L)</Text>
          <Text style={styles.metric}>Calories: {supplies.calories.totalCalories.toLocaleString()} kcal ({supplies.calories.shelfStableMeals} meals)</Text>
          <Text style={styles.metric}>Backup Power: {supplies.power.dailyWh} Wh/day · Rec. Battery {supplies.power.recommendedBatteryWh} Wh</Text>
          <Text style={styles.metric}>Medication Buffer: {supplies.medical.medicationBufferDays} days</Text>
        </View>

        {!isPro && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Unlock Pro (CF-ERP- or CF-ALL-)</Text>
            <TouchableOpacity accessibilityRole="link" style={styles.btn} onPress={() => { Linking.openURL('https://payhip.com/b/yAgK3').catch(() => setKeyMsg('Could not open Payhip. Visit https://payhip.com/b/yAgK3')); }}><Text style={styles.btnText}>Buy on Payhip · $4.99</Text></TouchableOpacity>
            <TouchableOpacity accessibilityRole="link" style={styles.btn} onPress={() => { Linking.openURL('https://ko-fi.com/s/ddecdd9c8a').catch(() => setKeyMsg('Could not open Ko-fi. Visit https://ko-fi.com/s/ddecdd9c8a')); }}><Text style={styles.btnText}>Buy on Ko-fi · $4.99</Text></TouchableOpacity>
            <TextInput style={styles.input} placeholder="CF-ERP-XXXX-XXXX-XXXX" placeholderTextColor="#64748b" autoCapitalize="characters" value={proKey} onChangeText={setProKey} />
            <TouchableOpacity style={styles.btn} onPress={handleActivate}><Text style={styles.btnText}>Activate License Key</Text></TouchableOpacity>
            {!!keyMsg && <Text style={styles.msg}>{keyMsg}</Text>}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0b1120' },
  body: { padding: 18, gap: 14 },
  kicker: { color: '#f59e0b', fontSize: 11, fontWeight: '700', letterSpacing: 1.2 },
  title: { color: '#f8fafc', fontSize: 22, fontWeight: '700' },
  sub: { color: '#94a3b8', fontSize: 13 },
  card: { backgroundColor: '#111827', borderColor: '#1e293b', borderWidth: 1, borderRadius: 12, padding: 14, gap: 10 },
  cardTitle: { color: '#e2e8f0', fontSize: 15, fontWeight: '700' },
  row: { flexDirection: 'row', gap: 8 },
  field: { flex: 1 },
  label: { color: '#94a3b8', fontSize: 12, marginBottom: 4 },
  input: { backgroundColor: '#0f172a', borderColor: '#334155', borderWidth: 1, borderRadius: 8, color: '#f8fafc', padding: 10 },
  pill: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 8, backgroundColor: '#1e293b' },
  pillActive: { backgroundColor: '#d97706' },
  pillText: { color: '#f8fafc', fontWeight: '600', fontSize: 13 },
  metric: { color: '#cbd5e1', fontSize: 14 },
  btn: { backgroundColor: '#f59e0b', borderRadius: 8, padding: 12, alignItems: 'center' },
  btnText: { color: '#0b1120', fontWeight: '700' },
  msg: { color: '#fcd34d', fontSize: 12 }
});
