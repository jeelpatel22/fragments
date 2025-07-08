const dataStore = new Map(); // For storing fragment binary/text data

function writeFragmentData(ownerId, id, data) {
  const key = `${ownerId}:${id}`;
  dataStore.set(key, data);
}

function readFragmentData(ownerId, id) {
  const key = `${ownerId}:${id}`;
  return dataStore.get(key);
}

const MemoryDB = require('../memory-db');
const db = new MemoryDB();

function writeFragment(fragment) {
  const key = `${fragment.ownerId}`;
  const secondaryKey = `${fragment.id}`;
  db.put(key, secondaryKey, fragment);
}

function readFragment(ownerId, id) {
  return db.get(ownerId, id);
}

function listFragments(ownerId, expand = false) {
  const fragments = db.query(ownerId);
  return expand ? fragments : fragments.map((frag) => frag.id);
}

function deleteFragment(ownerId, id) {
  return db.del(ownerId, id);
}

module.exports = {
  writeFragment,
  readFragment,
  listFragments,
  deleteFragment,
  writeFragmentData,
  readFragmentData, // ✅ Don't forget to export this!
};
