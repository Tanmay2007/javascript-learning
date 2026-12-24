import { SavedItems, readSavedItems } from "./storage.js";

const wishlistStorageKey = "shopeasy-wishlist";

export class Wishlist extends SavedItems {
  constructor(items = []) {
    const productIds = Array.isArray(items)
      ? [...new Set(items.filter(function(id) { return Number.isInteger(id) && id > 0; }))]
      : [];
    super(productIds, wishlistStorageKey);
  }

  has(productId) {
    return this.items.includes(productId);
  }

  toggle(productId) {
    if (this.has(productId)) {
      this.items = this.items.filter(function(id) { return id !== productId; });
    } else if (Number.isInteger(productId) && productId > 0) {
      this.items.push(productId);
    } else {
      return false;
    }
    return this.save();
  }
}

export function loadWishlist() {
  const saved = readSavedItems(wishlistStorageKey);
  const wishlist = new Wishlist(saved.items);
  wishlist.storageError = saved.error;
  return wishlist;
}
