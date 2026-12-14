import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  communeRobotsMetadata,
  isCommuneIndexable,
  MIN_STATIONS_FOR_INDEXED_COMMUNE,
} from '../src/lib/seo.ts';

test('el umbral de municipio indexable es 3', () => {
  assert.equal(MIN_STATIONS_FOR_INDEXED_COMMUNE, 3);
});

test('isCommuneIndexable: 0, 1 y 2 estaciones no; 3 y 50 sí', () => {
  for (const count of [0, 1, 2]) assert.equal(isCommuneIndexable(count), false);
  for (const count of [3, 50]) assert.equal(isCommuneIndexable(count), true);
});

test('communeRobotsMetadata: 2 estaciones dan noindex, follow', () => {
  assert.deepEqual(communeRobotsMetadata(2), { robots: { index: false, follow: true } });
});

test('communeRobotsMetadata: 3 estaciones no añaden robots', () => {
  assert.deepEqual(communeRobotsMetadata(3), {});
});
