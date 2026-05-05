import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { UtensilsCrossed, Eye, EyeOff } from 'lucide-react-native';
import { client } from '../../graphql/client';
import { LOGIN_MUTATION, CREATE_USER } from '../../graphql/mutations';
import { useAuthStore } from '../../store/authStore';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function LoginScreen() {
  const [isLogin, setIsLogin] = useState(true);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { setToken } = useAuthStore();

  const handleAuth = async () => {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      if (isLogin) {
        const data: any = await client.request(LOGIN_MUTATION, { username: email, password }, false);
        if (data.tokenAuth.success) {
          await AsyncStorage.setItem('access_token', data.tokenAuth.token);
          setToken(data.tokenAuth.token);
        } else {
          setError(data.tokenAuth.errors?.[0] || 'Invalid credentials');
        }
      } else {
        const data: any = await client.request(CREATE_USER, {
          input: { firstName, lastName, email, password, profileType: 'CUSTOMER' }
        }, false);
        
        if (data.createUser.response.status) {
          setSuccess('Account created! Please sign in.');
          setIsLogin(true);
          setFirstName('');
          setLastName('');
          setPassword('');
        } else {
          setError(data.createUser.response.message || 'Signup failed');
        }
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <UtensilsCrossed color="#fff" size={40} />
          </View>
          <Text style={styles.title}>FoodDash</Text>
          <Text style={styles.subtitle}>{isLogin ? 'Welcome Back' : 'Create Account'}</Text>
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}
        {success ? <Text style={styles.success}>{success}</Text> : null}

        <View style={styles.form}>
          {!isLogin && (
            <View style={styles.row}>
              <View style={[styles.inputWrapper, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.label}>First Name</Text>
                <TextInput
                  style={styles.input}
                  placeholder="John"
                  placeholderTextColor="#525252"
                  value={firstName}
                  onChangeText={setFirstName}
                />
              </View>
              <View style={[styles.inputWrapper, { flex: 1, marginLeft: 8 }]}>
                <Text style={styles.label}>Last Name</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Doe"
                  placeholderTextColor="#525252"
                  value={lastName}
                  onChangeText={setLastName}
                />
              </View>
            </View>
          )}

          <Text style={styles.label}>Email Address</Text>
          <TextInput
            style={styles.input}
            placeholder="email@example.com"
            placeholderTextColor="#525252"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <Text style={styles.label}>Password</Text>
          <View style={styles.passwordContainer}>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="••••••••"
              placeholderTextColor="#525252"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
            />
            <TouchableOpacity 
              style={styles.eyeButton} 
              onPress={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff color="#737373" size={20} /> : <Eye color="#737373" size={20} />}
            </TouchableOpacity>
          </View>

          <TouchableOpacity 
            style={styles.button} 
            onPress={handleAuth}
            disabled={loading}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{isLogin ? 'Sign In' : 'Sign Up'}</Text>}
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>{isLogin ? 'New to FoodDash?' : 'Already have an account?'}</Text>
          <TouchableOpacity onPress={() => setIsLogin(!isLogin)}>
            <Text style={styles.linkText}>{isLogin ? 'Create Account' : 'Sign In'}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a0a' },
  scrollContent: { padding: 24, paddingVertical: 40 },
  header: { alignItems: 'center', marginBottom: 32 },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: '#f97316',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    shadowColor: '#f97316',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
  },
  title: { fontSize: 32, fontWeight: 'bold', color: '#fff' },
  subtitle: { fontSize: 16, color: '#a3a3a3', marginTop: 4 },
  form: { width: '100%' },
  row: { flexDirection: 'row', marginBottom: 8 },
  inputWrapper: {},
  label: { color: '#d4d4d4', fontSize: 12, fontWeight: 'bold', marginBottom: 8, marginTop: 16, textTransform: 'uppercase' },
  input: {
    height: 56,
    backgroundColor: '#171717',
    borderWidth: 1,
    borderColor: '#262626',
    borderRadius: 16,
    paddingHorizontal: 16,
    color: '#fff',
    fontSize: 16,
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  eyeButton: {
    position: 'absolute',
    right: 16,
  },
  button: {
    height: 56,
    backgroundColor: '#f97316',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 32,
  },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  error: { color: '#f87171', textAlign: 'center', marginBottom: 16, backgroundColor: '#7f1d1d20', padding: 12, borderRadius: 12 },
  success: { color: '#4ade80', textAlign: 'center', marginBottom: 16, backgroundColor: '#064e3b20', padding: 12, borderRadius: 12 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 32 },
  footerText: { color: '#737373', marginRight: 8 },
  linkText: { color: '#f97316', fontWeight: 'bold' },
});
