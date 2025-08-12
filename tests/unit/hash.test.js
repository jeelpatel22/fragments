const { hash } = require('../../src/hash');

describe('hash()', () => {
  test('email addresses should get hashed using sha256 to hex strings', () => {
    const email = 'user1@email.com';
    const hashed = hash(email);
    expect(hashed).toMatch(/^[a-f0-9]{64}$/);
  });

  test('hashing should always return the same value for a given string', () => {
    const email = 'user1@email.com';
    const firstHash = hash(email);
    const secondHash = hash(email);
    expect(firstHash).toBe(secondHash);
  });

  test('specific hash value for user1@email.com', () => {
    const email = 'user1@email.com';
    const expectedHash = '11d4c22e42c8f61feaba154683dea407b101cfd90987dda9e342843263ca420a';
    expect(hash(email)).toBe(expectedHash);
  });
});
