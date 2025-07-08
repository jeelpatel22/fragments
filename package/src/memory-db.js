class MemoryDB {
  constructor() {
    this.db = new Map();
  }

  get(primaryKey, secondaryKey) {
    if (!this.db.has(primaryKey)) return undefined;
    const nested = this.db.get(primaryKey);
    return nested.get(secondaryKey);
  }

  put(primaryKey, secondaryKey, value) {
    if (!this.db.has(primaryKey)) {
      this.db.set(primaryKey, new Map());
    }
    const nested = this.db.get(primaryKey);
    nested.set(secondaryKey, value);
  }

  del(primaryKey, secondaryKey) {
    if (!this.db.has(primaryKey)) return;
    const nested = this.db.get(primaryKey);
    nested.delete(secondaryKey);
  }

  query(primaryKey) {
    if (!this.db.has(primaryKey)) return [];
    const nested = this.db.get(primaryKey);
    return [...nested.values()];
  }
}

module.exports = MemoryDB;
