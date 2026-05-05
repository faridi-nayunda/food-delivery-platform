import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import Constants from 'expo-constants';

// For Android emulator, use 10.0.2.2. For real devices, use the host machine's IP.
// Expo provides the host IP via Constants.
const getBaseUrl = () => {
  if (Platform.OS === 'web') return 'http://localhost:8002/api/';
  
  // Try to get host from Expo constants
  let address = '10.0.2.2'; // Default for Android Emulator
  
  const hostUri = Constants.expoConfig?.hostUri || Constants.experienceId;
  if (hostUri) {
    address = hostUri.split(':')[0];
  } else if (Platform.OS === 'ios') {
    address = 'localhost';
  }

  // If we're still at localhost on native, use the last known good IP from your logs
  if (address === 'localhost' || !address) {
    address = '172.17.17.247'; 
  }

  console.log('[GraphQL] Using API Endpoint:', `http://${address}:8002/api/`);
  return `http://${address}:8002/api/`;
};

const API_URL = getBaseUrl();

export class GraphQLClient {
  private endpoint: string;

  constructor(endpoint: string) {
    this.endpoint = endpoint;
  }

  async request<T>(
    query: string,
    variables: Record<string, any> = {},
    useAuth: boolean = true
  ): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };

    if (useAuth) {
      const token = await AsyncStorage.getItem('access_token');
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }

    try {
      const response = await fetch(this.endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          query,
          variables,
        }),
      });

      const result = await response.json();

      if (result.errors && result.errors.length > 0) {
        throw new Error(result.errors[0].message || 'GraphQL Error');
      }

      return result.data;
    } catch (error) {
      console.error('GraphQL Request Error:', error);
      throw error;
    }
  }
}

export const client = new GraphQLClient(API_URL);
