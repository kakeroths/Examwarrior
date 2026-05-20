import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '../../App';
import { useTheme } from '../context/ThemeContext';

interface Exam {
  id: string;
  title: string;
  language: string;
  subjects: string[];
  supportedLangs: string[];
}

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'SubjectList'>;
type SubjectListRouteProp = RouteProp<RootStackParamList, 'SubjectList'>;

export default function SubjectListScreen() {
  const route = useRoute<SubjectListRouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const { exam } = route.params;
  const { darkMode } = useTheme();

  const bgColor = darkMode ? '#121212' : '#fff';
  const cardColor = darkMode ? '#1f1f1f' : '#d0e0f0';
  const textColor = darkMode ? '#eee' : '#222';

  const handleSubjectPress = (subject: string) => {
    navigation.navigate('QuizList', {
      examId: exam.id,
      subject: subject,
      supportedLangs: exam.supportedLangs,
    });
  };

  return (
    <ScrollView
      style={{ backgroundColor: bgColor }}
      contentContainerStyle={styles.container}
    >
      <Text style={[styles.heading, { color: textColor }]}>
        Subjects for {exam.title}
      </Text>

      {exam.subjects.map((subject, index) => (
        <TouchableOpacity
          key={index}
          style={[styles.subjectCard, { backgroundColor: cardColor }]}
          onPress={() => handleSubjectPress(subject)}
        >
          <Text style={[styles.subjectTitle, { color: textColor }]}>
            {subject}
          </Text>
        </TouchableOpacity>
      ))}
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
  subjectCard: {
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },
  subjectTitle: {
    fontSize: 18,
  },
});
