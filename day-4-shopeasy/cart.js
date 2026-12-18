const cartStorageKey = "shopeasy-cart";

export class Cart {
  constructor(items = []) {
    this.items = items;
  }

  addItem(product) {
    const existingItem = this.items.find(function(item) {
      return item.id === product.id;
    });

    if (existingItem) {
      existingItem.quantity = existingItem.quantity + 1;
    } else {
      this.items.push({ ...product, quantity: 1 });
    }

    this.save();
  }

  removeItem(productId) {
    this.items = this.items.filter(function(item) {
      return item.id !== productId;
    });
    this.save();
  }

  updateQuantity(productId, quantity) {
    const item = this.items.find(function(cartItem) {
      return cartItem.id === productId;
    });

    if (!item) {
      return;
    }

    if (quantity <= 0) {
      this.removeItem(productId);
      return;
    }

    item.quantity = quantity;
    this.save();
  }

  clear() {
    this.items = [];
    this.save();
  }

  save() {
    localStorage.setItem(cartStorageKey, JSON.stringify(this.items));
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
  const savedCart = localStorage.getItem(cartStorageKey);

  if (!savedCart) {
    return new Cart();
  }

  try {
    const items = JSON.parse(savedCart);
    return new Cart(Array.isArray(items) ? items : []);
  } catch {
    return new Cart();
  }
}
