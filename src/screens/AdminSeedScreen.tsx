import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import firestore from '@react-native-firebase/firestore';

export default function AdminSeedScreen() {
  const [loading, setLoading] = useState(false);

  const questions = [];


  const seedQuestions = async () => {
    setLoading(true);
    try {
      for (const q of questions) {
        await firestore().collection('questions').add(q);
      }
      Alert.alert('✅ Seeder Done', `${questions.length} questions added`);
    } catch (err) {
      console.error('Seeder Error:', err);
      Alert.alert('Error', 'Failed to seed questions.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📘 Question Seeder</Text>
      {loading ? (
        <ActivityIndicator size="large" color="#000" />
      ) : (
        <TouchableOpacity style={styles.button} onPress={seedQuestions}>
          <Text style={styles.buttonText}>Seed Questions</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 20 },
  button: {
    backgroundColor: '#2196f3',
    padding: 14,
    borderRadius: 8,
  },
  buttonText: { color: '#fff', fontWeight: '600' },
});
