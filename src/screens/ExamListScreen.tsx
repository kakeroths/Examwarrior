import React, { useEffect, useState, useCallback } from 'react';
import {
  Animated,
  Easing,
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  BackHandler,
  Alert,
  Image,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import firestore from '@react-native-firebase/firestore';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../App';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '../context/ThemeContext';
import auth from '@react-native-firebase/auth';

interface Exam {
  id: string;
  title: string;
  language: string;
  supportedLangs: string[];
}

type NavProp = NativeStackNavigationProp<RootStackParamList, 'ExamList'>;

export default function ExamListScreen() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [animValues, setAnimValues] = useState<Animated.Value[]>([]);
  const [scaleValues, setScaleValues] = useState<Animated.Value[]>([]);
  const nav = useNavigation<NavProp>();
  const { darkMode } = useTheme();

  // For pull-to-refresh
  const [refreshing, setRefreshing] = useState(false);

  const bgColor = darkMode ? '#121212' : '#fff';
  const textColor = darkMode ? '#eee' : '#222';
  const cardColor = darkMode ? '#1e1e1e' : '#fff';
  const subColor = darkMode ? '#aaa' : '#666';
  const iconColor = darkMode ? '#ddd' : '#333';

  // --- USER LOGIC REWORKED FOR ALWAYS FRESH DATA ---
  const [user, setUser] = useState(auth().currentUser);
  const [username, setUsername] = useState<string | null>(user?.displayName || null);
  const [avatar, setAvatar] = useState<string | null>(user?.photoURL || null);
  const [userLoading, setUserLoading] = useState<boolean>(true);

  // Refetch user (and username/avatar) on focus for latest info!
  useFocusEffect(
    useCallback(() => {
      let isMounted = true;
      const reloadUser = async () => {
        try {
          await auth().currentUser?.reload();
          const freshUser = auth().currentUser;
          if (isMounted) {
            setUser(freshUser);
            setUsername(freshUser?.displayName || null);
            setAvatar(freshUser?.photoURL || null);
          }
        } catch (e) {}
        setUserLoading(false);
      };
      reloadUser();
      return () => { isMounted = false; };
    }, [])
  );

  // If you want, also update username/avatar from Firestore (optional)
  useEffect(() => {
    let isMounted = true;
    const fetchUsername = async () => {
      setUserLoading(true);
      if (!user?.uid) {
        setUserLoading(false);
        return;
      }
      try {
        const doc = await firestore().collection('users').doc(user.uid).get();
        const data = doc.data();
        if (isMounted) {
          if (data?.username) setUsername(data.username);
          if (data?.photoURL) setAvatar(data.photoURL);
        }
      } catch (err) {
        // ok to ignore
      }
      setUserLoading(false);
    };
    fetchUsername();
    return () => { isMounted = false; };
  }, [user]);

  // Exams logic
  const fetchExams = async () => {
    const snapshot = await firestore().collection('exams').get();
    setExams(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Exam)));
  };

  // Refetch exams on refresh
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchExams();
    setRefreshing(false);
  }, []);

  // Fetch exams on mount
  useEffect(() => {
    fetchExams();
  }, []);

  // Animation stuff
  useEffect(() => {
    if (exams.length === 0) return;
    const animArr = exams.map(() => new Animated.Value(0));
    const scaleArr = exams.map(() => new Animated.Value(1));
    setAnimValues(animArr);
    setScaleValues(scaleArr);
    animArr.forEach((av, i) => {
      Animated.timing(av, {
        toValue: 1,
        duration: 600,
        delay: i * 100,
        easing: Easing.out(Easing.exp),
        useNativeDriver: true,
      }).start();
    });
    setAnimValues(animArr);
  }, [exams]);

  // Custom back button handling
  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        Alert.alert(
          'Exit App',
          'Do you really want to exit the app?',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Yes', onPress: () => BackHandler.exitApp() },
          ],
          { cancelable: true }
        );
        return true;
      };
      const backHandler = BackHandler.addEventListener('hardwareBackPress', onBackPress);
      return () => backHandler.remove();
    }, [])
  );

  // Loading animation guards
  if (animValues.length !== exams.length || scaleValues.length !== exams.length) {
    return (
      <ScrollView style={{ backgroundColor: bgColor }} contentContainerStyle={styles.container}>
        <Text style={[styles.heading, { color: textColor }]}>Loading exams…</Text>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={{ backgroundColor: bgColor }}
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#4caf50']} tintColor="#4caf50" />
      }
    >
      <View style={styles.topRow}>
        <TouchableOpacity onPress={() => nav.navigate('Profile')} style={styles.profileRow}>
          {avatar ? (
            <Image source={{ uri: avatar }} style={styles.avatar} />
          ) : (
            <Icon name="account-circle" size={32} color={iconColor} />
          )}
          {username ? (
            <Text style={[styles.greetingText, { color: '#000' }]}>
              Hello, {username} 👋
            </Text>
          ) : userLoading ? (
            <ActivityIndicator size="small" color={iconColor} style={{ marginLeft: 8 }} />
          ) : null}
        </TouchableOpacity>
        {__DEV__ && (
          <TouchableOpacity onPress={() => nav.navigate('AdminSeed')}>
            <Icon name="cog-outline" size={28} color={iconColor} />
          </TouchableOpacity>
        )}
      </View>

      {/* Available Exams */}
      <Text style={[styles.sectionHeading, { color: textColor }]}>Available Exams</Text>
      {exams.filter(e => e.id === 'ssc_cgl').map((exam, i) => {
        const opacity = animValues[i];
        const translateY = opacity.interpolate({
          inputRange: [0, 1],
          outputRange: [20, 0],
        });
        const scale = scaleValues[i];

        const onPressIn = () =>
          Animated.spring(scale, { toValue: 0.97, useNativeDriver: true }).start();
        const onPressOut = () =>
          Animated.spring(scale, { toValue: 1, useNativeDriver: true }).start();

        return (
          <Animated.View
            key={exam.id}
            style={[styles.cardWrapper, { opacity, transform: [{ translateY }] }]}
          >
            <Animated.View style={{ transform: [{ scale }] }}>
              <TouchableWithoutFeedback
                onPressIn={onPressIn}
                onPressOut={onPressOut}
                onPress={() => nav.navigate('SubjectList', { exam })}
              >
                <View style={[styles.card, { backgroundColor: '#ccc' }]}>
                  <LinearGradient
                    colors={['#00000088', '#000000cc']}
                    style={StyleSheet.absoluteFill}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  />
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <View>
                      <Text style={[styles.title, { color: '#eee' }]}>{exam.title}</Text>
                      <Text style={[styles.subtitle, { color: '#bbb' }]}>Tap to start</Text>
                    </View>
                    <Icon name="check-circle" size={26} color="#7CFC00" />
                  </View>
                </View>
              </TouchableWithoutFeedback>
            </Animated.View>
          </Animated.View>
        );
      })}

      {/* Upcoming Exams */}
      <Text style={[styles.sectionHeading, { color: textColor }]}>Upcoming Exams</Text>
      {exams.filter(e => e.id !== 'ssc_cgl').map((exam, i) => {
        const opacity = animValues[i];
        const translateY = opacity.interpolate({
          inputRange: [0, 1],
          outputRange: [30, 0],
        });
        const scale = animValues[i].interpolate({
          inputRange: [0, 1],
          outputRange: [0.9, 1],
        });

        return (
          <Animated.View
            key={exam.id}
            style={[styles.cardWrapper, { opacity, transform: [{ translateY }, { scale }] }]}
          >
            <View style={[styles.card, { backgroundColor: '#ccc' }]}>
              <LinearGradient
                colors={['#00000088', '#000000cc']}
                style={StyleSheet.absoluteFill}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              />
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <View>
                  <Text style={[styles.title, { color: '#eee' }]}>{exam.title}</Text>
                  <Text style={[styles.subtitle, { color: '#bbb' }]}>Coming Soon</Text>
                </View>
                <Icon name="lock" size={26} color="#eee" />
              </View>
            </View>
          </Animated.View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  heading: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  cardWrapper: { marginBottom: 12 },
  card: {
    padding: 18,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
  },
  greetingText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
    color: '#333',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    marginBottom: 24,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 8,
  },
  sectionHeading: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 16,
    paddingBottom: 6,
    borderBottomWidth: 3,
    borderBottomColor: 'green',
    letterSpacing: 0.5,
  },
});
