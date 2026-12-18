"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useCart = create(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product, quantity = 1) => {
        if (!product?.id) return;
        const current = get().items;
        const existing = current.find((item) => item.id === product.id);

        if (existing) {
          set({
            items: current.map((item) =>
              item.id === product.id
                ? { ...item, quantity: item.quantity + quantity }
                : item
            ),
          });
        } else {
          set({
            items: [
              ...current,
              {
                id: product.id,
                slug: product.slug,
                name: product.name,
                price: Number(product.retail_price ?? product.price ?? 0),
                currency: product.currency || "INR",
                unit: product.unit || "pack",
                imageUrl: product.image_url || null,
                quantity,
              },
            ],
          });
        }
      },

      updateQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          set({
            items: get().items.filter((item) => item.id !== productId),
          });
          return;
        }

        set({
          items: get().items.map((item) =>
            item.id === productId ? { ...item, quantity } : item
          ),
        });
      },

      removeItem: (productId) => {
        set({
          items: get().items.filter((item) => item.id !== productId),
        });
      },

      clearCart: () => set({ items: [] }),

      getTotalItems: () =>
        get().items.reduce((sum, item) => sum + item.quantity, 0),

      getSubtotal: () =>
        get().items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    }),
    {
      name: "avshdh-organics-cart",
    }
  )
);
