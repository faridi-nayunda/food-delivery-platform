import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native';
import { useAuthStore } from '../../store/authStore';
import { LogOut } from 'lucide-react-native';

export default function ProfileScreen() {
  const { logout } = useAuthStore();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Account</Text>
        
        <TouchableOpacity style={styles.logoutButton} onPress={logout}>
          <LogOut color="#f87171" size={20} />
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a0a' },
  content: { padding: 24 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#fff', marginBottom: 32 },
  logoutButton: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#171717', 
    padding: 16, 
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#262626'
  },
  logoutText: { color: '#f87171', fontSize: 16, fontWeight: 'bold', marginLeft: 12 },
});
