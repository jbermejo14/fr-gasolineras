import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, afterEach, before, beforeEach, describe, it } from 'node:test';
import { register } from 'node:module';
register(new URL('./support/tsx-loader.mjs', import.meta.url));
import { renderToStaticMarkup } from 'react-dom/server';
import React from 'react';
import { RESEAU_ENV, getLiensReseau, getSectionsReseau, departementReseauKey } from '../src/lib/reseau.ts';
const { ReseauLiens } = await import('../src/components/ReseauLiens.tsx');
const { FooterReseau } = await import('../src/components/FooterReseau.tsx');

const BASE = '/fr/prix-carburants';
const OTHER = '/fr/radars';
const LIEN = { seccion: OTHER, texto: 'Radars : exemple (00)', href: `${OTHER}/departement/00` };
const CLE = `${BASE}/exemple`;

const EXEMPLE = {
  version: 1,
  generado: '2026-12-02T00:00:00.000Z',
  secciones: [
    { ruta: BASE, nombre: 'Propre', descripcion: 'La section courante' },
    { ruta: OTHER, nombre: 'Radars', descripcion: 'Carte des radars' },
  ],
  enlaces: { [CLE]: [LIEN] },
};

let tmpDir = '';
let fileCounter = 0;
let previousEnv: string | undefined;

function writeReseau(content: string): string {
  fileCounter += 1;
  const file = path.join(tmpDir, `reseau-${fileCounter}.json`);
  fs.writeFileSync(file, content);
  return file;
}

function useExemple(): void {
  process.env[RESEAU_ENV] = writeReseau(JSON.stringify(EXEMPLE));
}

describe('reseau', () => {
  before(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'reseau-test-'));
  });

  after(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  beforeEach(() => {
    previousEnv = process.env[RESEAU_ENV];
  });

  afterEach(() => {
    if (previousEnv === undefined) delete process.env[RESEAU_ENV];
    else process.env[RESEAU_ENV] = previousEnv;
  });

  it('sans variable : aucun lien ni section', () => {
    delete process.env[RESEAU_ENV];
    assert.deepEqual(getLiensReseau(CLE), []);
    assert.deepEqual(getSectionsReseau(), []);
  });

  it('fichier absent : aucun lien ni section', () => {
    process.env[RESEAU_ENV] = path.join(tmpDir, 'absent.json');
    assert.deepEqual(getLiensReseau(CLE), []);
    assert.deepEqual(getSectionsReseau(), []);
  });

  it('JSON invalide : lève une erreur en français', () => {
    process.env[RESEAU_ENV] = writeReseau('{ pas du json');
    assert.throws(() => getLiensReseau(BASE), /n'est pas un JSON valide .*npm run red:fr/);
  });

  it('version différente : lève une erreur', () => {
    process.env[RESEAU_ENV] = writeReseau(JSON.stringify({ ...EXEMPLE, version: 2 }));
    assert.throws(() => getSectionsReseau(), /a la version 2 ; version attendue : 1\./);
  });

  it('clé avec ou sans barre finale : mêmes liens', () => {
    useExemple();
    assert.deepEqual(getLiensReseau(CLE), [LIEN]);
    assert.deepEqual(getLiensReseau(`${CLE}/`), [LIEN]);
    assert.deepEqual(getLiensReseau(`${BASE}/inconnue`), []);
  });

  it('exclut la section propre', () => {
    useExemple();
    assert.deepEqual(getSectionsReseau().map((section) => section.ruta), [OTHER]);
  });

  it('clé de page', () => {
    assert.equal(departementReseauKey('ain'), '/fr/prix-carburants/departement/ain');
  });

  it('ReseauLiens : h2 et liens <a href> sans chemin de base', () => {
    useExemple();
    const html = renderToStaticMarkup(React.createElement(ReseauLiens, { cle: CLE }));
    assert.match(html, /<h2[^>]*>Autres outils pour ce département<\/h2>/);
    assert.ok(html.includes(`<a href="${LIEN.href}"`));
    assert.ok(!html.includes(`${BASE}${LIEN.href}`));
  });

  it('ReseauLiens : chaîne vide sans liens', () => {
    useExemple();
    assert.equal(renderToStaticMarkup(React.createElement(ReseauLiens, { cle: `${BASE}/inconnue` })), '');
  });

  it('FooterReseau : liste les autres outils sans la section propre', () => {
    useExemple();
    const html = renderToStaticMarkup(React.createElement(FooterReseau));
    assert.ok(html.includes('Les autres outils Ododex'));
    assert.ok(html.includes(`<a href="${OTHER}"`));
    assert.ok(html.includes('Carte des radars'));
    assert.ok(!html.includes('La section courante'));
  });

  it('FooterReseau : chaîne vide sans réseau', () => {
    delete process.env[RESEAU_ENV];
    assert.equal(renderToStaticMarkup(React.createElement(FooterReseau)), '');
  });
});
