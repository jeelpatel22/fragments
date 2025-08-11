const { randomUUID } = require('crypto');
const contentType = require('content-type');


const {
  readFragment,
  writeFragment,
  readFragmentData,
  writeFragmentData,
  listFragments,
  deleteFragment,
} = require('./data');

const supportedTypes = [
  'text/plain',
  'text/markdown',
  'text/html',
  'text/csv',
  'application/json',
  'application/yaml',
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'image/avif',
];

class Fragment {
  constructor({
    id = randomUUID(),
    ownerId,
    created = new Date().toISOString(),
    updated = new Date().toISOString(),
    type,
    size = 0,
  }) {
    if (!ownerId) throw new Error('ownerId is required');
    if (!type) throw new Error('type is required');
    if (!Fragment.isSupportedType(type)) throw new Error(`Unsupported type: ${type}`);
    if (typeof size !== 'number') throw new Error('size must be a number');
    if (size < 0) throw new Error('size must be non-negative');

    this.id = id;
    this.ownerId = ownerId;
    this.created = created;
    this.updated = updated;
    this.type = type; // Preserve original MIME type including charset
    this.size = size;
    this._data = null;
  }

  static isSupportedType(value) {
    try {
      const { type } = contentType.parse(value);
      return supportedTypes.includes(type);
    } catch {
      return false;
    }
  }

  get mimeType() {
    return contentType.parse(this.type).type;
  }

  get isText() {
    return this.mimeType.startsWith('text/') || this.mimeType === 'application/json';
  }

  get formats() {
    const conversionMap = {
      'text/plain': ['text/plain'],
      'text/markdown': ['text/markdown', 'text/html', 'text/plain'],
      'text/html': ['text/html', 'text/plain'],
      'text/csv': ['text/csv', 'text/plain', 'application/json'],
      'application/json': ['application/json', 'application/yaml', 'text/plain'],
      'application/yaml': ['application/yaml', 'text/plain'],
      'image/png': ['image/png', 'image/jpeg', 'image/webp', 'image/avif', 'image/gif'],
      'image/jpeg': ['image/png', 'image/jpeg', 'image/webp', 'image/avif', 'image/gif'],
      'image/webp': ['image/png', 'image/jpeg', 'image/webp', 'image/avif', 'image/gif'],
      'image/gif': ['image/png', 'image/jpeg', 'image/webp', 'image/avif', 'image/gif'],
      'image/avif': ['image/png', 'image/jpeg', 'image/webp', 'image/avif', 'image/gif'],
    };
    return conversionMap[this.mimeType] || [];
  }
  static async byUser(ownerId, expand = false) {
    const fragmentDataArray = await listFragments(ownerId, expand);
    
    // If no fragments found, return empty array
    if (!fragmentDataArray || fragmentDataArray.length === 0) {
      return [];
    }
    
    if (!expand) return fragmentDataArray;

    const fragments = await Promise.all(
      fragmentDataArray.map(async (data) => {
        const fragment = new Fragment(data);
        try {
          // Try to read data, but don't fail if there's no data
          fragment._data = await readFragmentData(fragment.ownerId, fragment.id);
        } catch (error) {
          // If there's no data yet, that's fine - just set to null
          fragment._data = null;
        }
        return fragment;
      })
    );
    return fragments;
  }


  static async byId(ownerId, id) {
    const data = await readFragment(ownerId, id);
    if (!data) throw new Error('Fragment not found');
    const fragment = new Fragment(data);
    try {
      // Try to read data, but don't fail if there's no data
      fragment._data = await readFragmentData(ownerId, id);
    } catch (error) {
      // If there's no data yet, that's fine - just set to null
      fragment._data = null;
    }
    return fragment;
  }

  static async delete(ownerId, id) {
    return deleteFragment(ownerId, id);
  }

  async save() {
    this.updated = new Date().toISOString();
    await writeFragment(this);
  }

  async getData() {
    if (!this._data) {
      this._data = await readFragmentData(this.ownerId, this.id);
    }
    return this._data;
  }

  async setData(data) {
    if (!Buffer.isBuffer(data)) {
      throw new Error('Data must be a Buffer');
    }
    this._data = data;
    this.size = data.length;
    this.updated = new Date().toISOString();
    await writeFragmentData(this.ownerId, this.id, data);
    await writeFragment(this); // Also save the updated metadata to the database
  }
}

module.exports.Fragment = Fragment;
