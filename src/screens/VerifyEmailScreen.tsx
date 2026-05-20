// src/screens/VerifyEmailScreen.tsx
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import auth from '@react-native-firebase/auth';

export default function VerifyEmailScreen({ navigation }: { navigation: any }) {
  const [sending, setSending] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const resendVerificationEmail = async () => {
    setSending(true);
    try {
      await auth().currentUser?.sendEmailVerification();
      Alert.alert('Verification Email Sent', 'Check your inbox or Spam folder.');
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
    setSending(false);
  };

  const checkVerificationStatus = async () => {
    navigation.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });

    // Delay signOut to allow navigation stack to reset first
    setTimeout(() => {
      auth().signOut();
    }, 200); // 200ms is usually enough
  };
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Verify Your Email</Text>
      <Text style={styles.text}>
        A verification link has been sent to your Gmail.
      </Text>
      <Text style={styles.subText}>Check Spam or Promotions folder too.</Text>

      <TouchableOpacity
        style={styles.button}
        onPress={resendVerificationEmail}
        disabled={sending}
      >
        <Text style={styles.buttonText}>
          {sending ? 'Resending...' : 'Resend Verification Email'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, { backgroundColor: '#4caf50' }]}
        onPress={checkVerificationStatus}
        disabled={refreshing}
      >
        <Text style={styles.buttonText}>
          {refreshing ? 'Checking...' : 'I Verified My Email'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  heading: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  text: { fontSize: 16, textAlign: 'center' },
  subText: {
    fontSize: 14,
    color: '#888',
    marginTop: 6,
    marginBottom: 24,
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#4287f5',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    marginTop: 12,
  },
  buttonText: { color: '#fff', fontSize: 16 },
});
