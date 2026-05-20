import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import firestore from '@react-native-firebase/firestore';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';
import { useTheme } from '../context/ThemeContext';

type QuizListRouteProp = RouteProp<RootStackParamList, 'QuizList'>;
type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'QuizList'>;

export default function QuizListScreen() {
  const route = useRoute<QuizListRouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const { examId, subject, supportedLangs } = route.params;
  const { darkMode } = useTheme();

  const [quizSets, setQuizSets] = useState<number[]>([]);
  const bgColor = darkMode ? '#121212' : '#fff';
  const cardColor = darkMode ? '#1e1e1e' : '#d0e0f0';
  const textColor = darkMode ? '#eee' : '#222';

  useEffect(() => {
    const fetchQuizSets = async () => {
      try {
        const snapshot = await firestore()
          .collection('questions')
          .where('examId', '==', examId)
          .where('subject', '==', subject)
          .get();

        const setNumbers = new Set<number>();
        snapshot.forEach(doc => {
          const q = doc.data();
          if (typeof q.quizSet === 'number') {
            setNumbers.add(q.quizSet);
          }
        });

        setQuizSets(Array.from(setNumbers).sort((a, b) => a - b));
      } catch (err) {
        console.error('❌ Failed to fetch quiz sets:', err);
      }
    };

    fetchQuizSets();
  }, []);


  const handleSelectQuiz = (quizSet: number) => {
    const options = supportedLangs.map(lang => ({
      text: lang === 'en' ? 'English' : lang === 'hi' ? 'हिंदी' : 'मराठी',
      onPress: () =>
        navigation.navigate('Quiz', {
          examId,
          subject,
          language: lang,
          quizSet,
        }),
    }));

    options.push({ text: 'Cancel', style: 'cancel' });

    Alert.alert('Choose Language', 'Select the quiz language:', options);
  };

  return (
    <ScrollView style={{ backgroundColor: bgColor }} contentContainerStyle={styles.container}>
      <Text style={[styles.heading, { color: textColor }]}>
        Quizzes for {subject}
      </Text>

      {quizSets.map(setNum => (
        <TouchableOpacity
          key={setNum}
          style={[styles.card, { backgroundColor: cardColor }]}
          onPress={() => handleSelectQuiz(setNum)}
        >
          <Text style={[styles.cardText, { color: textColor }]}>
            Quiz {setNum}
          </Text>
        </TouchableOpacity>
      ))}

      {quizSets.length === 0 && (
        <Text style={{ color: textColor }}>No quiz sets found.</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  heading: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  card: {
    padding: 18,
    borderRadius: 10,
    marginBottom: 12,
    elevation: 4,
  },
  cardText: {
    fontSize: 18,
    fontWeight: '600',
  },
});
