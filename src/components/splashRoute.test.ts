import { expect, test } from 'vitest';
import { isHomeHash } from './Splash';

test('the splash only plays on the home page, never on a shared deep link', () => {
  expect(isHomeHash('')).toBe(true);
  expect(isHomeHash('#')).toBe(true);
  expect(isHomeHash('#/')).toBe(true);
  expect(isHomeHash('#/s/sepm')).toBe(false);
  expect(isHomeHash('#/s/ml/mock')).toBe(false);
  expect(isHomeHash('#/design')).toBe(false);
});
