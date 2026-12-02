import fs from 'node:fs';
import { BASE_PATH } from './site.ts';

/** Variable d'environnement : chemin absolu de config/red-enlaces-fr.json (ou red-enlaces.json) d'ododex-sitio. */
export const RESEAU_ENV = 'ODODEX_RED_ENLACES';

/** Seule version du format du fichier de réseau que ce module comprend. */
export const RESEAU_VERSION = 1;

const TRAILING_SLASHES = /\/+$/;

/** Section du réseau Ododex (pour le pied de page). */
export interface SectionReseau {
  ruta: string;
  nombre: string;
  descripcion: string;
}

/** Lien vers une page d'une autre section ; `href` part de la racine du domaine. */
export interface LienReseau {
  seccion: string;
  texto: string;
  href: string;
}

export interface FichierReseau {
  version: number;
  generado: string;
  secciones: SectionReseau[];
  enlaces: Record<string, LienReseau[]>;
}

const reseauCache = new Map<string, FichierReseau>();

export function parseFichierReseau(raw: string, filePath: string): FichierReseau {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(`Le fichier de réseau ${filePath} n'est pas un JSON valide (${reason}). Régénérez-le avec npm run red:fr dans ododex-sitio.`);
  }
  const version = (parsed as { version?: unknown } | null)?.version;
  if (version !== RESEAU_VERSION) {
    throw new Error(`Le fichier de réseau ${filePath} a la version ${String(version)} ; version attendue : ${RESEAU_VERSION}.`);
  }
  return parsed as FichierReseau;
}

/**
 * Lit le fichier de réseau indiqué par la variable ODODEX_RED_ENLACES, avec cache en mémoire.
 * Renvoie null si la variable ou le fichier n'existe pas (pas de liens, pas d'erreur).
 * Lève une Error si le fichier n'est pas un JSON valide ou si sa version n'est pas 1.
 */
export function loadReseau(): FichierReseau | null {
  const filePath = process.env[RESEAU_ENV];
  if (!filePath) return null;
  const cached = reseauCache.get(filePath);
  if (cached) return cached;
  if (!fs.existsSync(filePath)) return null;
  const file = parseFichierReseau(fs.readFileSync(filePath, 'utf8'), filePath);
  reseauCache.set(filePath, file);
  return file;
}

/** Liens d'une page ; clé = chemin depuis la racine du domaine (la barre finale est ignorée). Liste vide s'il n'y en a pas. */
export function getLiensReseau(cle: string): LienReseau[] {
  const key = cle.replace(TRAILING_SLASHES, '');
  return loadReseau()?.enlaces[key] ?? [];
}

/** Sections du réseau sans la section courante (BASE_PATH). Liste vide s'il n'y a pas de réseau. */
export function getSectionsReseau(): SectionReseau[] {
  const sections = loadReseau()?.secciones ?? [];
  return sections.filter((section) => section.ruta !== BASE_PATH);
}

/** Clé réseau de la page d'un département. Les pages de ville utilisent la clé de leur département. */
export function departementReseauKey(departementSlug: string): string {
  return `${BASE_PATH}/departement/${departementSlug}`;
}
