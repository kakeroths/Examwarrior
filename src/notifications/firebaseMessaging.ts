import messaging from '@react-native-firebase/messaging';
import { Alert, PermissionsAndroid, Platform } from 'react-native';

export async function requestUserPermission() {
  // Request permission (for iOS and Android)
  const authStatus = await messaging().requestPermission();
  const enabled =
    authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
    authStatus === messaging.AuthorizationStatus.PROVISIONAL;

  // ✅ Extra: Request POST_NOTIFICATIONS on Android 13+
  if (Platform.OS === 'android' && Platform.Version >= 33) {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
      {
        title: 'ExamQuizApp Notification Permission',
        message: 'This app would like to send you notifications',
        buttonPositive: 'Allow',
        buttonNegative: 'Deny',
      }
    );

    if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
      console.warn('🚫 POST_NOTIFICATIONS permission denied');
      return;
    }
  }

  if (enabled) {
    const fcmToken = await messaging().getToken();
    console.log('✅ FCM Token:', fcmToken);
    // Upload this token to Firestore if you want targeted notifications
  } else {
    console.warn('🚫 Notification permission denied at messaging().requestPermission()');
  }
}

export function setupNotificationListeners() {
  // Foreground message handler
  messaging().onMessage(async remoteMessage => {
    Alert.alert('📢 New Notification', remoteMessage.notification?.body || 'You received a new message');
  });

  // App opened from background state
  messaging().onNotificationOpenedApp(remoteMessage => {
    console.log('👉 Notification caused app to open from background:', remoteMessage?.notification);
  });

  // App opened from quit state
  messaging()
    .getInitialNotification()
    .then(remoteMessage => {
      if (remoteMessage) {
        console.log('📦 Notification caused app to open from quit:', remoteMessage.notification);
      }
    });
}
