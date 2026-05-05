import { create } from 'zustand';

interface CartItem {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  restaurantId: string;
}

interface CartState {
  items: CartItem[];
  restaurantId: string | null;
  addItem: (item: CartItem) => void;
  removeItem: (menuItemId: string) => void;
  clearCart: () => void;
  getTotal: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  restaurantId: null,
  addItem: (item) => {
    const { items, restaurantId } = get();
    
    // Reset cart if adding from a different restaurant
    if (restaurantId && restaurantId !== item.restaurantId) {
      set({ items: [item], restaurantId: item.restaurantId });
      return;
    }

    const existingIndex = items.findIndex(i => i.menuItemId === item.menuItemId);
    if (existingIndex > -1) {
      const newItems = [...items];
      newItems[existingIndex].quantity += item.quantity;
      set({ items: newItems, restaurantId: item.restaurantId });
    } else {
      set({ items: [...items, item], restaurantId: item.restaurantId });
    }
  },
  removeItem: (menuItemId) => {
    const newItems = get().items.filter(i => i.menuItemId !== menuItemId);
    set({ items: newItems, restaurantId: newItems.length > 0 ? get().restaurantId : null });
  },
  clearCart: () => set({ items: [], restaurantId: null }),
  getTotal: () => get().items.reduce((sum, item) => sum + (item.price * item.quantity), 0),
}));
