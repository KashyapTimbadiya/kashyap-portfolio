import { test } from 'node:test';
import assert from 'node:assert/strict';
import { stickTop } from '../src/core/mobile-math';

test('a short card pins at its usual place', () => {
  assert.equal(stickTop(70, 700, 400, 80), 70);
});

test('a tall card pins higher, so its bottom can still be read', () => {
  assert.equal(stickTop(70, 640, 600, 80), -40);
});
