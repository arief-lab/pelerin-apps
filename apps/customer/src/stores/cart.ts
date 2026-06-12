import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
  imageUrl: string | null;
  inventoryItemId: string;
  name: string;
  priceCents: number;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity">) => void;
  removeItem: (inventoryItemId: string) => void;
  updateQuantity: (inventoryItemId: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: () => number;
  totalCents: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item) =>
        set((state) => {
          const existing = state.items.find(
            (i) => i.inventoryItemId === item.inventoryItemId,
          );
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.inventoryItemId === item.inventoryItemId
                  ? { ...i, quantity: i.quantity + 1 }
                  : i,
              ),
            };
          }
          return {
            items: [...state.items, { ...item, quantity: 1 }],
          };
        }),

      removeItem: (inventoryItemId) =>
        set((state) => ({
          items: state.items.filter(
            (i) => i.inventoryItemId !== inventoryItemId,
          ),
        })),

      updateQuantity: (inventoryItemId, quantity) =>
        set((state) => {
          if (quantity <= 0) {
            return {
              items: state.items.filter(
                (i) => i.inventoryItemId !== inventoryItemId,
              ),
            };
          }
          return {
            items: state.items.map((i) =>
              i.inventoryItemId === inventoryItemId
                ? { ...i, quantity }
                : i,
            ),
          };
        }),

      clearCart: () => set({ items: [] }),

      totalItems: () =>
        get().items.reduce((sum, i) => sum + i.quantity, 0),

      totalCents: () =>
        get().items.reduce((sum, i) => sum + i.priceCents * i.quantity, 0),
    }),
    {
      name: "pelerin-cart",
    },
  ),
);
