import { SavedItems, readSavedItems } from "./storage.js";

const cartStorageKey = "shopeasy-cart";

function safeProduct(product) {
  if (!product || !Number.isInteger(product.id) || typeof product.title !== "string" || !product.title.trim()) {
    return null;
  }

  const price = Number(product.price);
  if (!Number.isFinite(price) || price < 0) {
    return null;
  }

  const image = product.thumbnail ?? product.images?.[0] ?? "";
  return { id: product.id, title: product.title.trim(), price, image: typeof image === "string" ? image : "" };
}

export class Cart extends SavedItems {
  constructor(items = []) {
    const cleanItems = Array.isArray(items) ? items.map(function(item) {
      const product = safeProduct(item);
      const quantity = Number(item?.quantity);
      return product && Number.isSafeInteger(quantity) && quantity > 0
        ? { ...product, quantity }
        : null;
    }).filter(Boolean) : [];
    super(cleanItems, cartStorageKey);
  }

  addItem(product) {
    const cleanProduct = safeProduct(product);
    if (!cleanProduct) {
      return false;
    }

    const existingItem = this.items.find(function(item) {
      return item.id === cleanProduct.id;
    });

    if (existingItem) {
      existingItem.quantity = existingItem.quantity + 1;
    } else {
      this.items.push({ ...cleanProduct, quantity: 1 });
    }

    return this.save();
  }

  removeItem(productId) {
    this.items = this.items.filter(function(item) {
      return item.id !== productId;
    });
    return this.save();
  }

  updateQuantity(productId, quantity) {
    const item = this.items.find(function(cartItem) {
      return cartItem.id === productId;
    });

    if (!item) {
      return;
    }

    if (!Number.isSafeInteger(quantity) || quantity < 0) {
      return false;
    }
    if (quantity === 0) {
      return this.removeItem(productId);
    }

    item.quantity = quantity;
    return this.save();
  }

  clear() {
    this.items = [];
    return this.save();
  }

  get totalPrice() {
    return this.items.reduce(function(total, item) {
      return total + item.price * item.quantity;
    }, 0);
  }

  get itemCount() {
    return this.items.reduce(function(total, item) {
      return total + item.quantity;
    }, 0);
  }
}

export function loadCart() {
  const saved = readSavedItems(cartStorageKey);
  const cart = new Cart(saved.items);
  cart.storageError = saved.error;
  return cart;
}
