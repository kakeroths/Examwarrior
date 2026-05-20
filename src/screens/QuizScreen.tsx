import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';
import { useTheme } from '../context/ThemeContext';

interface Question {
  id: string;
  questionText: string;
  options: string[];
  correctAnswer: string;
  solution?: string;
}

type QuizScreenRouteProp = RouteProp<RootStackParamList, 'Quiz'>;
type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Quiz'>;

export default function QuizScreen() {
  const route = useRoute<QuizScreenRouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const { examId, subject, language,quizSet } = route.params;

  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [quizComplete, setQuizComplete] = useState(false);
  const [saving, setSaving] = useState(false);

  const { darkMode } = useTheme();
  const bgColor = darkMode ? '#121212' : '#fff';
  const textColor = darkMode ? '#eee' : '#222';

  useEffect(() => {
    const fetchQuestions = async () => {
      const snapshot = await firestore()
        .collection('questions')
        .where('examId', '==', examId)
        .where('subject', '==', subject)
        .where('language', '==', language)
        .where('quizSet', '==', quizSet)
        .get();


      const questionsData: Question[] = [];
      snapshot.forEach(doc => {
        questionsData.push({ id: doc.id, ...doc.data() } as Question);
      });

      setQuestions(questionsData);
      setLoading(false);
    };

    fetchQuestions();
  }, [examId, subject, language]);

  const handleAnswer = (selected: string) => {
    if (selectedOption !== null) return;
    setSelectedOption(selected);
    if (selected === questions[currentIndex].correctAnswer) {
      setScore(score + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setSelectedOption(null);
    } else {
      setQuizComplete(true);
    }
  };

  const handleSaveResult = async () => {
    setSaving(true);
    try {
      await firestore().collection('results').add({
        userId: auth().currentUser?.uid,
        examId,
        subject,
        quizSet,
        score,
        totalQuestions: questions.length,
        timestamp: firestore.FieldValue.serverTimestamp(),
      });
      setSaving(false);
      navigation.navigate('ExamList');
    } catch (error) {
      console.error('Error saving result:', error);
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.centered, { backgroundColor: bgColor }]}>
        <ActivityIndicator size="large" color={textColor} />
      </View>
    );
  }

  if (questions.length === 0) {
    return (
      <View style={[styles.centered, { backgroundColor: bgColor }]}>
        <Text style={{ color: textColor }}>No questions found.</Text>
      </View>
    );
  }

  if (quizComplete) {
    return (
      <View style={[styles.centered, { backgroundColor: bgColor }]}>
        <Text style={[styles.resultText, { color: textColor }]}>🎉 Quiz Complete!</Text>
        <Text style={[styles.resultText, { color: textColor }]}>
          You scored {score} out of {questions.length}
        </Text>

        <TouchableOpacity
          style={styles.saveButton}
          onPress={handleSaveResult}
          disabled={saving}
        >
          <Text style={styles.saveButtonText}>
            {saving ? 'Saving...' : 'Save & Go Home'}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  const currentQuestion = questions[currentIndex];

  return (
    <ScrollView style={{ backgroundColor: bgColor }} contentContainerStyle={styles.container}>
      <Text style={[styles.question, { color: textColor }]}>
        {currentQuestion.questionText}
      </Text>

      {currentQuestion.options.map((option, index) => {
        const isSelected = option === selectedOption;
        const isCorrect = option === currentQuestion.correctAnswer;

        let optionStyle = styles.optionButton;
        if (selectedOption !== null) {
          optionStyle = isCorrect
            ? styles.correctOption
            : isSelected
            ? styles.incorrectOption
            : styles.optionButton;
        }

        return (
          <TouchableOpacity
            key={index}
            style={optionStyle}
            onPress={() => handleAnswer(option)}
            disabled={selectedOption !== null}
          >
            <Text style={styles.optionText}>{option}</Text>
          </TouchableOpacity>
        );
      })}
      {selectedOption !== null && currentQuestion.solution && (
        <View
          style={{
            marginTop: 12,
            padding: 12,
            backgroundColor: darkMode ? '#1e1e1e' : '#f0f8ff',
            borderRadius: 8,
          }}
        >
          <Text
            style={{
              fontSize: 16,
              fontWeight: '600',
              color: darkMode ? '#90caf9' : '#1e3a8a',
              marginBottom: 4,
            }}
          >
            📘 Solution:
          </Text>
          <Text style={{ fontSize: 15, color: textColor }}>
            {currentQuestion.solution}
          </Text>
        </View>
      )}

      {selectedOption !== null && (
        <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
          <Text style={styles.nextButtonText}>
            {currentIndex === questions.length - 1 ? 'Finish Quiz' : 'Next Question'}
          </Text>
        </TouchableOpacity>
      )}

      <Text style={[styles.counter, { color: darkMode ? '#aaa' : '#666' }]}>
        Question {currentIndex + 1} of {questions.length}
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    flexGrow: 1,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  question: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  optionButton: {
    backgroundColor: '#e0e0e0',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },
  correctOption: {
    backgroundColor: '#a0e6a0',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },
  incorrectOption: {
    backgroundColor: '#f5a2a2',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },
  optionText: {
    fontSize: 16,
  },
  nextButton: {
    backgroundColor: '#4287f5',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  nextButtonText: {
    color: '#fff',
    fontSize: 16,
  },
  counter: {
    marginTop: 20,
    textAlign: 'center',
  },
  resultText: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  saveButton: {
    backgroundColor: '#4caf50',
    padding: 15,
    borderRadius: 8,
    marginTop: 20,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
  },
});
