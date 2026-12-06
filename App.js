import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const MAX_FOOD = 10;

const COLORS = [
  { label: 'Жовтий', value: '#FFE9A8' },
  { label: 'Блакитний', value: '#BFE3FF' },
  { label: 'Рожевий', value: '#FFC9DE' },
];

function getPetEmoji(food) {
  if (food <= 2) return '🥺'; // голодна
  if (food <= 5) return '😊'; // задоволена
  return '😍'; // щаслива
}

function getPetMood(food) {
  if (food <= 2) return 'голодна';
  if (food <= 5) return 'задоволена';
  return 'щаслива';
}

export default function App() {
  const [name, setName] = useState('');
  const [nameInput, setNameInput] = useState('Плямка');

  const [food, setFood] = useState(0);

  const [bgColor, setBgColor] = useState('#FFFFFF');

  const [visits, setVisits] = useState(0);

  useEffect(() => {
    async function loadData() {
      const savedName = await AsyncStorage.getItem('pet_name');
      if (savedName !== null) {
        setName(savedName);
      }

      const savedFood = await AsyncStorage.getItem('pet_food');
      if (savedFood !== null) {
        setFood(Number(savedFood));
      }

      const savedColor = await AsyncStorage.getItem('pet_color');
      if (savedColor !== null) {
        setBgColor(savedColor);
      }

      const savedVisits = await AsyncStorage.getItem('visits');
      const newVisits = savedVisits !== null ? Number(savedVisits) + 1 : 1;
      setVisits(newVisits);
      await AsyncStorage.setItem('visits', String(newVisits));
    }

    loadData();
  }, []);

  async function saveName() {
    const trimmed = nameInput.trim();
    if (trimmed === '') return;
    await AsyncStorage.setItem('pet_name', trimmed);
    setName(trimmed);
  }

  async function eraseName() {
    await AsyncStorage.removeItem('pet_name');
    setName('');
  }


  async function feed() {
    if (food >= MAX_FOOD) return; 
    const newFood = food + 1;
    setFood(newFood);
    await AsyncStorage.setItem('pet_food', String(newFood));
  }

  async function resetFood() {
    await AsyncStorage.removeItem('pet_food');
    setFood(0);
  }

  async function chooseColor(color) {
    setBgColor(color);
    await AsyncStorage.setItem('pet_color', color);
  }

  // ---------- Бонус: скинути все ----------
  async function resetAll() {
    await AsyncStorage.removeItem('pet_name');
    await AsyncStorage.removeItem('pet_food');
    await AsyncStorage.removeItem('pet_color');
    setName('');
    setNameInput('Плямка');
    setFood(0);
    setBgColor('#FFFFFF');
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bgColor }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Мій улюбленець</Text>

        <Text style={styles.visits}>
          Ти навідуєш свою свинку вже {visits}-й раз
        </Text>

        <Text style={styles.nameText}>
          {name !== ''
            ? `Мою морську свинку звати ${name}`
            : 'У мене ще немає імені'}
        </Text>

        <TextInput
          style={styles.input}
          value={nameInput}
          onChangeText={setNameInput}
          placeholder="Введи ім'я"
        />

        <View style={styles.row}>
          <TouchableOpacity style={styles.button} onPress={saveName}>
            <Text style={styles.buttonText}>Дати ім'я</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, styles.buttonLight]}
            onPress={eraseName}
          >
            <Text style={styles.buttonTextDark}>Витерти гумкою</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.pet}>{getPetEmoji(food)}</Text>
        <Text style={styles.mood}>Настрій: {getPetMood(food)}</Text>
        <Text style={styles.food}>Ситість: {food}</Text>

        {food >= MAX_FOOD && <Text style={styles.full}>Я наїлась!</Text>}

        <TouchableOpacity
          style={[styles.bigButton, food >= MAX_FOOD && styles.buttonDisabled]}
          onPress={feed}
          disabled={food >= MAX_FOOD}
        >
          <Text style={styles.buttonText}>Погодувати</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.buttonLight]}
          onPress={resetFood}
        >
          <Text style={styles.buttonTextDark}>Почати з нуля</Text>
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>Колір будиночка</Text>
        <View style={styles.row}>
          {COLORS.map((c) => (
            <TouchableOpacity
              key={c.value}
              style={[styles.colorButton, { backgroundColor: c.value }]}
              onPress={() => chooseColor(c.value)}
            >
              <Text style={styles.buttonTextDark}>{c.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Бонус: скинути все */}
        <TouchableOpacity style={styles.resetAll} onPress={resetAll}>
          <Text style={styles.buttonText}>Скинути все</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { alignItems: 'center', padding: 20, paddingTop: 50 },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 6 },
  visits: { fontSize: 14, color: '#444', marginBottom: 20 },
  nameText: { fontSize: 20, marginBottom: 12, textAlign: 'center' },
  input: {
    width: '80%',
    borderWidth: 1,
    borderColor: '#999',
    borderRadius: 10,
    backgroundColor: '#fff',
    padding: 10,
    fontSize: 16,
    marginBottom: 10,
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  button: {
    backgroundColor: '#5B4B8A',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    margin: 5,
  },
  buttonLight: { backgroundColor: '#ffffffcc', borderWidth: 1, borderColor: '#999' },
  buttonDisabled: { opacity: 0.4 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  buttonTextDark: { color: '#222', fontSize: 16, fontWeight: '600' },
  pet: { fontSize: 80, marginTop: 30 },
  mood: { fontSize: 16, color: '#444', marginBottom: 4 },
  food: { fontSize: 36, fontWeight: 'bold', marginVertical: 8 },
  full: { fontSize: 20, marginBottom: 8 },
  bigButton: {
    backgroundColor: '#E07A2F',
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 14,
    marginVertical: 10,
  },
  sectionTitle: { fontSize: 20, fontWeight: '600', marginTop: 30, marginBottom: 8 },
  colorButton: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    margin: 5,
    borderWidth: 1,
    borderColor: '#777',
  },
  resetAll: {
    backgroundColor: '#B3261E',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 10,
    marginTop: 40,
    marginBottom: 30,
  },
});
