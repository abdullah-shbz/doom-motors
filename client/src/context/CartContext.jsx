import React, { createContext, useContext, useEffect, useState } from 'react';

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

  const addToCart = (product, quantity = 1, openDrawer = true) => {
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.product === product._id);
      if (idx > -1) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + quantity };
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
          quantity,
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
      prev.map((i) => (i.product === productId ? { ...i, quantity: qty } : i))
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
