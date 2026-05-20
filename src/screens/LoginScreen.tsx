import React, { useState } from 'react';
import {
  SafeAreaView,
  ImageBackground,
  View,
  TextInput,
  TouchableOpacity,
  Text,
  Alert,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Image,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import auth from '@react-native-firebase/auth';

export default function LoginScreen({ navigation }: { navigation: any }) {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    try {
      await auth().signInWithEmailAndPassword(email.trim(), password);
    } catch (error: any) {
      console.error('Login Error:', error);

      let message = 'Login failed. Please try again.';

      switch (error.code) {
        case 'auth/user-not-found':
          message = 'Email is not registered.';
          break;
        case 'auth/wrong-password':
          message = 'Incorrect password.';
          break;
        case 'auth/invalid-email':
          message = 'Please enter a valid email.';
          break;
        case 'auth/user-disabled':
          message = 'This account has been disabled.';
          break;
        case 'auth/invalid-credential':
          message = 'Email is not registered or the password is invalid.';
          break;
      }

      Alert.alert('Login Error', message);
    }
  };
  const handleResetPassword = async () => {
    if (!email.trim()) {
      return Alert.alert('Please enter your email first.');
    }
    try {
      await auth().sendPasswordResetEmail(email.trim());
      Alert.alert('Reset Email Sent', 'Check your inbox.');
    } catch (error: any) {
      console.error(error);
      Alert.alert('Reset Error', error.message);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ImageBackground
        source={require('../assets/bg.webp')}
        style={styles.bg}
        blurRadius={5}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.container}
        >
          <Image
            source={require('../assets/bg.webp')}
            style={styles.logo}
          />

          {/* Email */}
          <View style={styles.inputRow}>
            <Icon name="account" size={20} color="#fff" style={styles.icon} />
            <TextInput
              style={styles.input}
              placeholder="Username"
              placeholderTextColor="rgba(255,255,255,0.7)"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
          </View>

          {/* Password */}
          <View style={styles.inputRow}>
            <Icon
              name="lock-outline"
              size={20}
              color="#fff"
              style={styles.icon}
            />
            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor="rgba(255,255,255,0.7)"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
          </View>

          {/* SIGN IN */}
          <TouchableOpacity style={styles.button} onPress={handleLogin}>
            <Text style={styles.buttonText}>SIGN IN</Text>
          </TouchableOpacity>

          {/* Forgot Password */}
          <TouchableOpacity onPress={handleResetPassword}>
            <Text style={styles.linkText}>Forgot your password?</Text>
          </TouchableOpacity>

          {/* Go to Register */}
          <TouchableOpacity
            style={styles.switchLink}
            onPress={() => navigation.navigate('Register')}
          >
            <Text style={styles.linkText}>SIGN UP</Text>
          </TouchableOpacity>
        </KeyboardAvoidingView>
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, resizeMode: 'cover' },
  container: { flex: 1, paddingHorizontal: 32, justifyContent: 'center' },
  logo: { width: 80, height: 80, alignSelf: 'center', marginBottom: 32 },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.7)',
    marginBottom: 24,
  },
  icon: { marginRight: 12 },
  input: { flex: 1, color: '#fff', paddingVertical: 8 },
  button: {
    backgroundColor: '#fff',
    borderRadius: 25,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: { color: '#000', fontWeight: 'bold', fontSize: 16 },
  linkText: {
    color: 'rgba(255,255,255,0.8)',
    alignSelf: 'center',
    marginTop: 12,
    fontSize: 14,
    textDecorationLine: 'underline',
  },
  switchLink: { marginTop: 32 },
});
