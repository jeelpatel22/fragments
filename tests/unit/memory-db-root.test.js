const MemoryDB = require('../../src/memory-db');

describe('root memory-db (Map-based)', () => {
  let db;
  beforeEach(() => {
    db = new MemoryDB();
  });

  test('put/get roundtrip', () => {
    db.put('user', 'a', Buffer.from('x'));
    expect(db.get('user', 'a').toString()).toBe('x');
  });

  test('query returns array of values', () => {
    db.put('user', 'a', 1);
    db.put('user', 'b', 2);
    expect(db.query('user')).toEqual([1, 2]);
  });

  test('del removes value', () => {
    db.put('user', 'a', 'x');
    db.del('user', 'a');
    expect(db.get('user', 'a')).toBeUndefined();
  });
});


