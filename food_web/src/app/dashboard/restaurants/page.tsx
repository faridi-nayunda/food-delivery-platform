"use client";

import React, { useEffect, useState } from 'react';
import { client } from '@/lib/graphql-client';
import { OPERATIONS } from '@/lib/operations';
import { useAuth } from '@/lib/auth-context';
import { Store, Plus, Search, Star, Loader2, MoreVertical, X } from 'lucide-react';

export default function RestaurantsPage() {
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [newRestaurant, setNewRestaurant] = useState({ name: '', category: 'FAST_FOOD', address: '', phone: '', email: '', description: '', latitude: 0, longitude: 0 });
  const [submitting, setSubmitting] = useState(false);
  const { token, hasPermission } = useAuth();

  useEffect(() => {
    if (token) {
      loadRestaurants();
    }
  }, [token]);

  const loadRestaurants = async () => {
    try {
      setLoading(true);
      const res: any = await client.request(OPERATIONS.GET_RESTAURANTS, { filtering: {} }, token!);
      if (res.getRestaurants.data) {
        setRestaurants(res.getRestaurants.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddRestaurant = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const res: any = await client.request(OPERATIONS.CREATE_RESTAURANT, { input: newRestaurant }, token!);
      if (res.createRestaurant.response.status) {
        setShowModal(false);
        setNewRestaurant({ name: '', category: 'FAST_FOOD', address: '', phone: '', email: '', description: '', latitude: 0, longitude: 0 });
        loadRestaurants();
      } else {
        alert(res.createRestaurant.response.message);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = restaurants.filter(r => r.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="p-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Restaurants</h1>
          <p className="text-neutral-400 mt-1">Manage restaurant profiles and menus</p>
        </div>
        
        {hasPermission('can_manage_restaurants') && (
          <button 
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-orange-500 to-rose-600 hover:from-orange-400 hover:to-rose-500 text-white px-5 py-2.5 rounded-xl font-medium transition-all shadow-lg shadow-orange-500/25"
          >
            <Plus className="w-5 h-5" />
            Add Restaurant
          </button>
        )}
      </div>

      {/* Toolbar */}
      <div className="bg-neutral-950 border border-neutral-800 rounded-2xl p-4 mb-6 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500 w-5 h-5" />
          <input
            type="text"
            placeholder="Search restaurants..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 bg-neutral-900 border border-neutral-800 rounded-xl text-white placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-all"
          />
        </div>
        <div className="flex gap-2">
          <select className="bg-neutral-900 border border-neutral-800 text-white px-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/50">
            <option value="">All Categories</option>
            <option value="FAST_FOOD">Fast Food</option>
            <option value="CAFE">Cafe</option>
            <option value="FINE_DINING">Fine Dining</option>
          </select>
          <select className="bg-neutral-900 border border-neutral-800 text-white px-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/50">
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
            <option value="SUSPENDED">Suspended</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map((restaurant) => (
            <div key={restaurant.uniqueId} className="bg-neutral-950 border border-neutral-800 rounded-2xl overflow-hidden hover:border-neutral-700 transition-all group">
              <div className="h-32 bg-neutral-900 relative">
                {/* Cover placeholder */}
                <div className="absolute inset-0 bg-gradient-to-br from-orange-900/40 to-rose-900/40" />
                <div className="absolute top-4 right-4 bg-black/50 backdrop-blur-md rounded-lg p-1.5 cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity">
                  <MoreVertical className="w-4 h-4 text-white" />
                </div>
              </div>
              <div className="p-5 pt-0 relative">
                <div className="w-16 h-16 rounded-2xl bg-neutral-800 border-4 border-neutral-950 absolute -top-8 left-5 flex items-center justify-center text-orange-500 overflow-hidden shadow-lg shadow-black/50">
                  <Store className="w-8 h-8" />
                </div>
                
                <div className="mt-10">
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="text-lg font-bold text-white truncate">{restaurant.name}</h3>
                    <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border ${
                      restaurant.status === 'ACTIVE' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 
                      'bg-rose-500/10 text-rose-400 border-rose-500/20'
                    }`}>
                      {restaurant.status}
                    </span>
                  </div>
                  <p className="text-sm text-neutral-400 mb-4">{restaurant.category.replace('_', ' ')}</p>
                  
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center text-amber-400">
                      <Star className="w-4 h-4 fill-current mr-1.5" />
                      <span className="font-medium">{restaurant.rating.toFixed(1)}</span>
                      <span className="text-neutral-500 ml-1.5">({restaurant.totalReviews})</span>
                    </div>
                    <div className="text-neutral-500">
                      {restaurant.owner?.firstName} {restaurant.owner?.lastName}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {filtered.length === 0 && (
            <div className="col-span-full py-12 text-center border-2 border-dashed border-neutral-800 rounded-2xl">
              <Store className="w-12 h-12 text-neutral-700 mx-auto mb-3" />
              <h3 className="text-lg font-medium text-white">No restaurants found</h3>
              <p className="text-neutral-500 mt-1">Try adjusting your search or filters.</p>
            </div>
          )}
        </div>
      )}

      {/* Add Restaurant Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-neutral-950/80 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="relative bg-neutral-900 border border-neutral-800 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-neutral-800">
              <h2 className="text-xl font-bold text-white">Add New Restaurant</h2>
              <button onClick={() => setShowModal(false)} className="text-neutral-500 hover:text-white">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <form onSubmit={handleAddRestaurant} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div>
                <label className="block text-xs font-bold text-neutral-500 uppercase mb-2">Restaurant Name</label>
                <input
                  required
                  type="text"
                  value={newRestaurant.name}
                  onChange={e => setNewRestaurant({...newRestaurant, name: e.target.value})}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-orange-500/50"
                  placeholder="e.g. Gourmet Garden"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-neutral-500 uppercase mb-2">Category</label>
                  <select
                    value={newRestaurant.category}
                    onChange={e => setNewRestaurant({...newRestaurant, category: e.target.value})}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-orange-500/50 appearance-none"
                  >
                    <option value="FAST_FOOD">Fast Food</option>
                    <option value="CAFE">Cafe</option>
                    <option value="FINE_DINING">Fine Dining</option>
                    <option value="SUSHI">Sushi</option>
                    <option value="PIZZA">Pizza</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-neutral-500 uppercase mb-2">Contact Email</label>
                  <input
                    type="email"
                    value={newRestaurant.email}
                    onChange={e => setNewRestaurant({...newRestaurant, email: e.target.value})}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-orange-500/50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-500 uppercase mb-2">Physical Address</label>
                <input
                  required
                  type="text"
                  value={newRestaurant.address}
                  onChange={e => setNewRestaurant({...newRestaurant, address: e.target.value})}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-orange-500/50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-500 uppercase mb-2">Description</label>
                <textarea
                  value={newRestaurant.description}
                  onChange={e => setNewRestaurant({...newRestaurant, description: e.target.value})}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-orange-500/50 min-h-[100px]"
                />
              </div>

              <div className="pt-4 sticky bottom-0 bg-neutral-900 mt-auto">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-orange-500/50 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-orange-500/20 flex items-center justify-center gap-2"
                >
                  {submitting && <Loader2 className="w-5 h-5 animate-spin" />}
                  Create Restaurant
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
