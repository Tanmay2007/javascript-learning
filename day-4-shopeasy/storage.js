export class SavedItems {
  constructor(items, storageKey) {
    this.items = items;
    this.storageKey = storageKey;
  }

  save() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.items));
      return true;
    } catch {
      return false;
    }
  }
}

export function readSavedItems(storageKey) {
  try {
    const saved = localStorage.getItem(storageKey);
    return { items: saved ? JSON.parse(saved) : [], error: false };
  } catch {
    return { items: [], error: true };
  }
}
