// src/utils/iap.ts
import * as RNIap from 'react-native-iap';

export const productIds = ['monthly_premium_access', 'yearly_premium_access'];

export const initIAP = async () => {
  try {
    await RNIap.initConnection();
    return await RNIap.getSubscriptions(productIds);
  } catch (error) {
    console.error('IAP init error:', error);
    return [];
  }
};

export const requestSubscription = async (productId: string) => {
  try {
    return await RNIap.requestSubscription(productId);
  } catch (error) {
    console.error('IAP purchase error:', error);
    throw error;
  }
};
