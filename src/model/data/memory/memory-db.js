const validateKey = (key) => typeof key === 'string';

class MemoryDB {
  constructor() {
    /** @type {Record<string, Record<string, any>>} */
    this.db = {}; // { primaryKey: { secondaryKey: value } }
  }

  get(primaryKey, secondaryKey) {
    if (!(validateKey(primaryKey) && validateKey(secondaryKey))) {
      return Promise.reject(new Error(`primaryKey and secondaryKey strings are required, got primaryKey=${primaryKey}, secondaryKey=${secondaryKey}`));
    }
    return Promise.resolve(this.db?.[primaryKey]?.[secondaryKey]);
  }

  put(primaryKey, secondaryKey, value) {
    if (!(validateKey(primaryKey) && validateKey(secondaryKey))) {
      return Promise.reject(new Error(`primaryKey and secondaryKey strings are required, got primaryKey=${primaryKey}, secondaryKey=${secondaryKey}`));
    }
    this.db[primaryKey] = this.db[primaryKey] || {};
    this.db[primaryKey][secondaryKey] = value;
    return Promise.resolve();
  }

  query(primaryKey) {
    if (!validateKey(primaryKey)) {
      return Promise.reject(new Error(`primaryKey string is required, got primaryKey=${primaryKey}`));
    }
    return Promise.resolve(Object.values(this.db?.[primaryKey] || {}));
  }

  async del(primaryKey, secondaryKey) {
    if (!(validateKey(primaryKey) && validateKey(secondaryKey))) {
      return Promise.reject(new Error(`primaryKey and secondaryKey strings are required, got primaryKey=${primaryKey}, secondaryKey=${secondaryKey}`));
    }
    const exists = await this.get(primaryKey, secondaryKey);
    if (!exists) {
      return Promise.reject(new Error(`missing entry for primaryKey=${primaryKey} and secondaryKey=${secondaryKey}`));
    }
    delete this.db[primaryKey][secondaryKey];
    return Promise.resolve();
  }
}

module.exports = MemoryDB;
