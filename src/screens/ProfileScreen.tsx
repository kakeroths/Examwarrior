import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';
import auth from '@react-native-firebase/auth';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';

export default function ProfileScreen() {
  const user = auth().currentUser;
  const navigation = useNavigation();
  const { darkMode, toggleDarkMode } = useTheme();

  const theme = darkMode ? stylesDark : stylesLight;

  const handleLogout = () => {
    auth().signOut().catch(err => Alert.alert('Logout failed', err.message));
  };

  return (
    <ScrollView style={{ backgroundColor: theme.bg }}>
      <LinearGradient colors={['#7F7FD5', '#86A8E7', '#91EAE4']} style={theme.header}>
        <Image
          source={{
            uri:
              user?.photoURL ??
              `https://ui-avatars.com/api/?name=${user?.displayName || 'User'}`,
          }}
          style={theme.avatar}
        />
        <Text style={theme.name}>{user?.displayName || 'Anonymous'}</Text>
        <Text style={theme.email}>{user?.email}</Text>

        <TouchableOpacity
          style={theme.premiumBtn}
          onPress={() => navigation.navigate('Subscription')}
        >
          <Icon name="crown" size={18} color="#000" />
          <Text style={theme.premiumText}>Go Premium</Text>
        </TouchableOpacity>
      </LinearGradient>

      <View style={theme.body}>
        <View style={theme.card}>
          <View style={theme.cardRow}>
            <Text style={theme.label}>Dark Mode</Text>
            <Switch value={darkMode} onValueChange={toggleDarkMode} />
          </View>
        </View>

        <TouchableOpacity style={theme.card} onPress={() => navigation.navigate('Results')}>
          <View style={theme.cardRow}>
            <Text style={theme.label}>Your Results</Text>
            <Icon name="chevron-right" size={24} color={theme.icon} />
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={theme.logoutBtn} onPress={handleLogout}>
          <Text style={theme.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const commonStyles = {
  header: {
    alignItems: 'center',
    paddingTop: 50,
    paddingBottom: 30,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#eee',
    marginBottom: 10,
  },
  name: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  email: {
    fontSize: 14,
    marginBottom: 10,
  },
  premiumBtn: {
    flexDirection: 'row',
    backgroundColor: '#f9b600',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 20,
    alignItems: 'center',
    gap: 8,
  },
  premiumText: {
    color: '#000',
    fontWeight: '600',
  },
  body: {
    padding: 20,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 18,
    marginBottom: 15,
    elevation: 2,
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
  },
  logoutBtn: {
    marginTop: 20,
    backgroundColor: '#d32f2f',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  logoutText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
};

const stylesLight = StyleSheet.create({
  ...commonStyles,
  bg: '#fff',
  name: { ...commonStyles.name, color: '#000' },
  email: { ...commonStyles.email, color: '#333' },
  label: { ...commonStyles.label, color: '#222' },
  icon: '#666',
});

const stylesDark = StyleSheet.create({
  ...commonStyles,
  bg: '#121212',
  card: {
    ...commonStyles.card,
    backgroundColor: '#1e1e1e',
  },
  name: { ...commonStyles.name, color: '#fff' },
  email: { ...commonStyles.email, color: '#bbb' },
  label: { ...commonStyles.label, color: '#ddd' },
  icon: '#ccc',
});
