// App.tsx
import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';

import ExamListScreen from './src/screens/ExamListScreen';
import SubjectListScreen from './src/screens/SubjectListScreen';
import QuizScreen from './src/screens/QuizScreen';
import ResultsScreen from './src/screens/ResultsScreen';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import ProfileScreen from './src/screens/ProfileScreen'; // adjust path as needed
import AdminSeedScreen from './src/screens/AdminSeedScreen';
import { ThemeProvider } from './src/context/ThemeContext';
import QuizListScreen from './src/screens/QuizListScreen';
import { requestUserPermission, setupNotificationListeners } from './src/notifications/firebaseMessaging';
import VerifyEmailScreen from './src/screens/VerifyEmailScreen';
import SubscriptionScreen from './src/screens/SubscriptionScreen';
export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  ExamList: undefined;
  SubjectList: { exam: any };
  Quiz: { examId: string; subject: string; language: string; quizSet: number };
  Results: undefined;
  Profile: undefined;
  AdminSeed: undefined;
  QuizList: { examId: string; subject: string; supportedLangs: string[] };
  VerifyEmail: undefined;
  Subscription: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const [initializing, setInitializing] = useState(true);
  const [user, setUser] = useState<FirebaseAuthTypes.User | null>(null);

  useEffect(() => {
      requestUserPermission();
      setupNotificationListeners();
    }, []);

  useEffect(() => {
    const unsubscribe = auth().onAuthStateChanged(async u => {
      await u?.reload(); // <-- this helps too
      if (u && u.emailVerified) {
        setUser(u);
      } else {
        setUser(null);
      }
      if (initializing) setInitializing(false);
    });
    return unsubscribe;
  }, [initializing]);


  return (
    <ThemeProvider>
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <>
            <Stack.Screen name="ExamList" component={ExamListScreen} />
            <Stack.Screen name="AdminSeed" component={AdminSeedScreen} />
            <Stack.Screen name="SubjectList" component={SubjectListScreen} />
            <Stack.Screen name="QuizList" component={QuizListScreen} />
            <Stack.Screen name="Quiz" component={QuizScreen} />
            <Stack.Screen name="Results" component={ResultsScreen} />
            <Stack.Screen name="Profile" component={ProfileScreen} />
            <Stack.Screen name="Subscription" component={SubscriptionScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen name="VerifyEmail" component={VerifyEmailScreen} />


          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
    </ThemeProvider>
  );
}
