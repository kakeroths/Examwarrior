import React, { useState } from 'react';
import {
  SafeAreaView,
  ImageBackground,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Image,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import auth from '@react-native-firebase/auth';

export default function RegisterScreen({ navigation }: { navigation: any }) {
  const [username, setUsername]       = useState('');
  const [email, setEmail]             = useState('');
  const [password, setPassword]       = useState('');
  const [confirmPassword, setConfirm] = useState('');

  const handleRegister = async () => {
    if (password !== confirmPassword) {
      return Alert.alert('Passwords do not match.');
    }

    const avatars = [
      "https://api.dicebear.com/7.x/avataaars/png?seed=jack",
      "https://api.dicebear.com/7.x/avataaars/png?seed=jill",
      "https://api.dicebear.com/7.x/avataaars/png?seed=emma",
      "https://api.dicebear.com/7.x/avataaars/png?seed=liam",
      "https://api.dicebear.com/7.x/avataaars/png?seed=oliver",
      "https://api.dicebear.com/7.x/bottts/png?seed=astronaut",
      "https://api.dicebear.com/7.x/bottts/png?seed=alien",
      "https://api.dicebear.com/7.x/bottts/png?seed=robot",
      "https://api.dicebear.com/7.x/shapes/png?seed=sun",
      "https://api.dicebear.com/7.x/shapes/png?seed=moon",
    ];
    const randomPhoto = avatars[Math.floor(Math.random() * avatars.length)];

    try {
      const userCred = await auth().createUserWithEmailAndPassword(email.trim(), password);
      await userCred.user.updateProfile({
        displayName: username.trim(),
        photoURL: randomPhoto,
      });

      await userCred.user.sendEmailVerification();

      Alert.alert(
        'Verify Your Email',
        'A verification link has been sent to your Gmail. Please verify before logging in.'
      );

      await auth().signOut(); // Force logout until verified
      navigation.navigate('VerifyEmail');
    } catch (error: any) {
      console.error(error);
      Alert.alert('Registration Error', error.message);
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

          <Text style={styles.title}>Create Your Account</Text>

          {/* Username */}
          <View style={styles.inputRow}>
            <Icon name="account" size={20} color="#fff" style={styles.icon} />
            <TextInput
              style={styles.input}
              placeholder="Username"
              placeholderTextColor="rgba(255,255,255,0.7)"
              value={username}
              onChangeText={setUsername}
            />
          </View>

          {/* E‑Mail */}
          <View style={styles.inputRow}>
            <Icon
              name="email-outline"
              size={20}
              color="#fff"
              style={styles.icon}
            />
            <TextInput
              style={styles.input}
              placeholder="E‑Mail"
              placeholderTextColor="rgba(255,255,255,0.7)"
              keyboardType="email-address"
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

          {/* Confirm Password */}
          <View style={styles.inputRow}>
            <Icon
              name="lock-check-outline"
              size={20}
              color="#fff"
              style={styles.icon}
            />
            <TextInput
              style={styles.input}
              placeholder="Confirm Password"
              placeholderTextColor="rgba(255,255,255,0.7)"
              secureTextEntry
              value={confirmPassword}
              onChangeText={setConfirm}
            />
          </View>

          {/* SIGN UP */}
          <TouchableOpacity style={styles.button} onPress={handleRegister}>
            <Text style={styles.buttonText}>SIGN UP</Text>
          </TouchableOpacity>

          {/* Already have an account? */}
          <TouchableOpacity
            style={styles.switchLink}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.linkText}>SIGN IN</Text>
          </TouchableOpacity>
        </KeyboardAvoidingView>
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, resizeMode: 'cover' },
  container: { flex: 1, paddingHorizontal: 32, justifyContent: 'center' },
  logo: { width: 80, height: 80, alignSelf: 'center', marginBottom: 24, },
  title: {
    fontSize: 24,
    color: '#fff',
    alignSelf: 'center',
    marginBottom: 32,
    fontWeight: '600',
  },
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
    marginTop: 16,
  },
  buttonText: { color: '#000', fontWeight: 'bold', fontSize: 16 },
  linkText: {
    color: 'rgba(255,255,255,0.8)',
    textDecorationLine: 'underline',
    fontSize: 14,
  },
  switchLink: { marginTop: 24, alignSelf: 'center' },
});
