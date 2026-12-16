import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/axios';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem('sm_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [addOns, setAddOns] = useState(() => {
    try {
      const saved = localStorage.getItem('sm_addons');
      return saved
        ? JSON.parse(saved)
        : { insuredShipping: false, extendedReturn: false, extraSafeBox: false };
    } catch {
      return { insuredShipping: false, extendedReturn: false, extraSafeBox: false };
    }
  });

  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('sm_cart', JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem('sm_addons', JSON.stringify(addOns));
  }, [addOns]);

  useEffect(() => {
    const syncCartStock = async () => {
      if (!items.length) return;
      try {
        const updates = await Promise.all(
          items.map(async (item) => {
            if (!item.slug) return item;
            const res = await api.get(`/products/${item.slug}`);
            const stock = res.data?.product?.stock;
            if (typeof stock !== 'number') return item;
            return {
              ...item,
              stock: Math.max(0, stock),
              quantity: stock > 0 ? Math.min(item.quantity, stock) : 0,
            };
          })
        );
        setItems(updates.filter((i) => i.quantity > 0));
      } catch {
        // Ignore network errors during background stock sync
      }
    };
    syncCartStock();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addToCart = (product, quantity = 1, openDrawer = true) => {
    const maxStock = typeof product.stock === 'number' ? Math.max(0, product.stock) : Infinity;
    if (maxStock <= 0) return;

    setItems((prev) => {
      const idx = prev.findIndex((i) => i.product === product._id);
      if (idx > -1) {
        const copy = [...prev];
        const nextQty = Math.min(maxStock, copy[idx].quantity + quantity);
        if (nextQty <= 0) return prev.filter((_, i) => i !== idx);
        copy[idx] = { ...copy[idx], stock: maxStock, quantity: nextQty };
        return copy;
      }
      return [
        ...prev,
        {
          product: product._id,
          slug: product.slug,
          title: product.title,
          sku: product.sku,
          price: product.price,
          image: product.images?.[0] || '/images/product-placeholder.svg',
          stock: maxStock,
          quantity: Math.min(maxStock, Math.max(1, quantity)),
        },
      ];
    });
    if (openDrawer) setDrawerOpen(true);
  };

  const updateQty = (productId, qty) => {
    if (qty <= 0) {
      removeItem(productId);
      return;
    }
    setItems((prev) =>
      prev
        .map((i) => {
          if (i.product !== productId) return i;
          const maxStock = typeof i.stock === 'number' ? Math.max(0, i.stock) : Infinity;
          if (maxStock <= 0) return null;
          return { ...i, quantity: Math.min(maxStock, qty) };
        })
        .filter(Boolean)
    );
  };

  const removeItem = (productId) => {
    setItems((prev) => prev.filter((i) => i.product !== productId));
  };

  const clearCart = () => {
    setItems([]);
    setAddOns({ insuredShipping: false, extendedReturn: false, extraSafeBox: false });
  };

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const addOnsTotal =
    (addOns.insuredShipping ? 100 : 0) +
    (addOns.extendedReturn ? 200 : 0) +
    (addOns.extraSafeBox ? 80 : 0);
  const shippingFee = items.length > 0 ? 150 : 0;
  const grandTotal = subtotal + addOnsTotal + shippingFee;

  return (
    <CartContext.Provider
      value={{
        items,
        addOns,
        setAddOns,
        drawerOpen,
        setDrawerOpen,
        addToCart,
        updateQty,
        removeItem,
        clearCart,
        itemCount,
        subtotal,
        addOnsTotal,
        shippingFee,
        grandTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
