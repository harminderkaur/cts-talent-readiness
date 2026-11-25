import { ping } from './index';

describe('ping', () => {
  it('returns ok', () => {
    expect(ping()).toBe('ok');
  });
});
