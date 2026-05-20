import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Platform
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
import Share from 'react-native-share';
import { useTheme } from '../context/ThemeContext';

interface Result {
  id: string;
  examId: string;
  subject: string;
  score: number;
  totalQuestions: number;
  timestamp: any;
}

export default function ResultScreen() {
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedExam, setSelectedExam] = useState<string | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);

  const { darkMode } = useTheme();
  const bgColor = darkMode ? '#121212' : '#fff';
  const cardColor = darkMode ? '#1f1f1f' : '#f0f0f0';
  const textColor = darkMode ? '#eee' : '#222';

  useEffect(() => {
    const unsubscribe = auth().onAuthStateChanged(async (user) => {
      if (user) {
        try {
          const snapshot = await firestore()
            .collection('results')
            .where('userId', '==', user.uid)
            .orderBy('timestamp', 'desc')
            .get();

          const data: Result[] = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
          })) as Result[];

          setResults(data);
        } catch (error) {
          console.error("Error fetching results:", error);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleShare = (item: Result) => {
    const message = `I scored ${item.score} out of ${item.totalQuestions} in ${item.subject.toUpperCase()} (${item.examId})!
Date: ${item.timestamp ? item.timestamp.toDate().toLocaleString() : 'N/A'}`;

    Share.open({ message }).catch((err) => {
      if (err && err.message !== 'User did not share') {
        console.error('Share error:', err);
      }
    });
  };

  const filterResults = () => {
    return results.filter(result => {
      const ts = result.timestamp?.toDate?.();
      if (!ts) return false;

      const dateMatches = selectedDate
        ? ts.toDateString() === selectedDate.toDateString()
        : true;

      const examMatches = selectedExam ? result.examId === selectedExam : true;
      const subjectMatches = selectedSubject ? result.subject === selectedSubject : true;

      return dateMatches && examMatches && subjectMatches;
    });
  };

  const filteredResults = filterResults();

  return (
    <View style={[styles.container, { backgroundColor: bgColor }]}>
      <Text style={[styles.heading, { color: textColor }]}>My Results</Text>

      <TouchableOpacity
        style={[styles.dateButton, { backgroundColor: darkMode ? '#333' : '#ddd' }]}
        onPress={() => setShowDatePicker(true)}
      >
        <Text style={{ color: textColor }}>
          {selectedDate ? `Date: ${selectedDate.toDateString()}` : 'Select Date'}
        </Text>
      </TouchableOpacity>

      {showDatePicker && (
        <DateTimePicker
          value={selectedDate || new Date()}
          mode="date"
          display="default"
          onChange={(event, date) => {
            setShowDatePicker(Platform.OS === 'ios');
            if (date) setSelectedDate(date);
          }}
        />
      )}

      <View style={[styles.pickerContainer, { borderColor: darkMode ? '#555' : '#ccc' }]}>
        <Picker
          selectedValue={selectedExam || ''}
          onValueChange={(value) => setSelectedExam(value || null)}
          dropdownIconColor={textColor}
          style={{ color: textColor }}
        >
          <Picker.Item label="All Exams" value="" />
          <Picker.Item label="SSC CGL" value="ssc_cgl" />
          <Picker.Item label="RRB NTPC" value="rrb_ntpc" />
          <Picker.Item label="MPSC" value="mpsc" />
          <Picker.Item label="UPSC" value="upsc" />
        </Picker>
      </View>

      <View style={[styles.pickerContainer, { borderColor: darkMode ? '#555' : '#ccc' }]}>
        <Picker
          selectedValue={selectedSubject || ''}
          onValueChange={(value) => setSelectedSubject(value || null)}
          dropdownIconColor={textColor}
          style={{ color: textColor }}
        >
          <Picker.Item label="All Subjects" value="" />
          <Picker.Item label="General Knowledge" value="General Knowledge" />
          <Picker.Item label="Maths" value="Maths" />
          <Picker.Item label="Reasoning" value="Reasoning" />
        </Picker>
      </View>

      {loading ? (
        <Text style={{ color: textColor }}>Loading...</Text>
      ) : (
        <FlatList
          data={filteredResults}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={[styles.resultCard, { backgroundColor: cardColor }]}>
              <Text style={[styles.resultTitle, { color: textColor }]}>
                {item.subject.toUpperCase()} ({item.examId})
              </Text>
              <Text style={{ color: textColor }}>
                Score: {item.score} / {item.totalQuestions}
              </Text>
              <Text style={{ color: textColor }}>
                Date: {item.timestamp ? item.timestamp.toDate().toLocaleString() : 'N/A'}
              </Text>

              <TouchableOpacity
                style={styles.shareButton}
                onPress={() => handleShare(item)}
              >
                <Text style={styles.shareButtonText}>Share</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  heading: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  dateButton: {
    padding: 10,
    borderRadius: 6,
    alignItems: 'center',
    marginBottom: 10,
  },
  pickerContainer: {
    borderWidth: 1,
    borderRadius: 6,
    marginBottom: 10,
  },
  resultCard: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
  },
  resultTitle: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  shareButton: {
    backgroundColor: '#4287f5',
    padding: 8,
    borderRadius: 6,
    marginTop: 10,
    alignItems: 'center',
  },
  shareButtonText: {
    color: '#fff',
    fontSize: 14,
  },
});
