import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Image, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, MapPin, Star, Clock } from 'lucide-react-native';
import { client } from '../../graphql/client';
import { GET_RESTAURANTS } from '../../graphql/queries';

export default function HomeScreen() {
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRestaurants();
  }, []);

  const loadRestaurants = async () => {
    try {
      const data: any = await client.request(GET_RESTAURANTS, { filtering: {} });
      setRestaurants(data.getRestaurants.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const renderRestaurant = ({ item }: { item: any }) => (
    <TouchableOpacity style={styles.card}>
      <View style={styles.imageContainer}>
        {/* Placeholder if image is null */}
        <View style={styles.placeholderImage} />
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{item.category.replace('_', ' ')}</Text>
        </View>
      </View>
      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <Text style={styles.restaurantName}>{item.name}</Text>
          <View style={styles.ratingContainer}>
            <Star color="#f59e0b" size={14} fill="#f59e0b" />
            <Text style={styles.ratingText}>{item.rating.toFixed(1)}</Text>
          </View>
        </View>
        <View style={styles.details}>
          <View style={styles.detailItem}>
            <Clock color="#737373" size={14} />
            <Text style={styles.detailText}>{item.avgPrepTime} min</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailText}>•</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailText}>Fee: ${item.deliveryFee.toFixed(2)}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.locationLabel}>Delivery to</Text>
          <View style={styles.locationContainer}>
            <MapPin color="#f97316" size={18} />
            <Text style={styles.locationText}>Current Location</Text>
          </View>
        </View>
      </View>

      <View style={styles.searchBar}>
        <Search color="#737373" size={20} />
        <Text style={styles.searchText}>Search for restaurants, dishes...</Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.sectionTitle}>Featured Restaurants</Text>
        {loading ? (
          <ActivityIndicator color="#f97316" style={{ marginTop: 40 }} />
        ) : (
          <FlatList
            data={restaurants}
            renderItem={renderRestaurant}
            keyExtractor={(item) => item.uniqueId}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 24 }}
            ListEmptyComponent={
              <View style={{ marginTop: 60, alignItems: 'center' }}>
                <Text style={{ color: '#525252', fontSize: 16 }}>No restaurants found</Text>
              </View>
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a0a' },
  header: { padding: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  locationLabel: { color: '#737373', fontSize: 12, marginBottom: 4 },
  locationContainer: { flexDirection: 'row', alignItems: 'center' },
  locationText: { color: '#fff', fontSize: 16, fontWeight: 'bold', marginLeft: 4 },
  searchBar: {
    marginHorizontal: 24,
    height: 52,
    backgroundColor: '#171717',
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#262626',
  },
  searchText: { color: '#525252', marginLeft: 12, fontSize: 16 },
  content: { flex: 1, paddingHorizontal: 24, marginTop: 24 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: '#fff', marginBottom: 16 },
  card: { backgroundColor: '#171717', borderRadius: 20, marginBottom: 20, overflow: 'hidden', borderWidth: 1, borderColor: '#262626' },
  imageContainer: { height: 160, backgroundColor: '#262626' },
  placeholderImage: { flex: 1, backgroundColor: '#1f1f1f' },
  badge: { position: 'absolute', top: 12, left: 12, backgroundColor: '#f97316', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
  cardContent: { padding: 16 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  restaurantName: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  ratingContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#262626', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  ratingText: { color: '#fff', fontSize: 12, fontWeight: 'bold', marginLeft: 4 },
  details: { flexDirection: 'row', alignItems: 'center' },
  detailItem: { flexDirection: 'row', alignItems: 'center', marginRight: 8 },
  detailText: { color: '#737373', fontSize: 14, marginLeft: 4 },
});
