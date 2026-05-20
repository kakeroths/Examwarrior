// src/screens/SubscriptionScreen.tsx
import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import * as RNIap from 'react-native-iap';
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';

export default function SubscriptionScreen({ navigation }: { navigation: any }) {
  const productId = 'monthly_premium_access'; // Replace this with your actual product ID from Play Console
  const [price, setPrice] = useState('₹79 / month');

  useEffect(() => {
    const initializeIAP = async () => {
      try {
        await RNIap.initConnection();
        await RNIap.flushFailedPurchasesCachedAsPendingAndroid();

        const products = await RNIap.getSubscriptions([productId]);
        if (products && products.length > 0) {
          setPrice(products[0].localizedPrice);
        }
      } catch (err) {
        console.warn('IAP init failed:', err);
      }
    };

    initializeIAP();

    return () => {
      RNIap.endConnection();
    };
  }, []);

  const handleSubscribe = async () => {
    try {
      const purchase = await RNIap.requestSubscription(productId);

      if (purchase) {
        const userId = auth().currentUser?.uid;
        if (userId) {
          await firestore().collection('users').doc(userId).set(
            { isPremium: true },
            { merge: true }
          );
          Alert.alert('Success', 'You’re now a Premium user!');
          navigation.goBack();
        }
      }
    } catch (err) {
      console.error('Subscription failed:', err);
      Alert.alert('Error', 'Subscription failed. Please try again.');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>⭐ Go Premium</Text>

      <Text style={styles.description}>
        Unlock unlimited access to all quizzes, mock exams, and future features.
      </Text>

      <View style={styles.benefitsBox}>
        <Text style={styles.benefit}><Icon name="check-circle-outline" size={18} /> Unlimited quizzes</Text>
        <Text style={styles.benefit}><Icon name="check-circle-outline" size={18} /> Exclusive exam sets</Text>
        <Text style={styles.benefit}><Icon name="check-circle-outline" size={18} /> Early access to new features</Text>
        <Text style={styles.benefit}><Icon name="check-circle-outline" size={18} /> Ad-free experience</Text>
      </View>

      <TouchableOpacity style={styles.subscribeBtn} onPress={handleSubscribe}>
        <Text style={styles.subscribeText}>Subscribe {price}</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.cancelText}>No thanks, maybe later</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 24, justifyContent: 'center', alignItems: 'center' },
  heading: { fontSize: 28, fontWeight: 'bold', marginBottom: 16 },
  description: { fontSize: 16, color: '#555', textAlign: 'center', marginBottom: 24 },
  benefitsBox: { width: '100%', marginBottom: 32 },
  benefit: { fontSize: 16, marginBottom: 10, color: '#333' },
  subscribeBtn: {
    backgroundColor: '#f9b600',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    width: '100%',
    alignItems: 'center',
  },
  subscribeText: { fontSize: 16, fontWeight: 'bold' },
  cancelText: { fontSize: 14, color: '#666', textDecorationLine: 'underline' },
});
