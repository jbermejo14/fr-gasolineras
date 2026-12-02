import React from 'react';
import { getLiensReseau } from '@/lib/reseau';

const RESEAU_LIENS_TITRE = 'Autres outils pour ce département';
const RESEAU_LIENS_TITRE_ID = 'reseau-liens-titre';

interface ReseauLiensProps {
  /** Clé de la page dans le fichier de réseau (chemin depuis la racine du domaine, sans barre finale). */
  cle: string;
}

/**
 * Liens vers les pages équivalentes des autres outils Ododex. N'affiche rien s'il n'y a pas de liens.
 * Les href appartiennent à une autre section : on les utilise tels quels, sans <Link> ni chemin de base.
 */
export function ReseauLiens({ cle }: ReseauLiensProps) {
  const liens = getLiensReseau(cle);
  if (liens.length === 0) return null;

  return (
    <section aria-labelledby={RESEAU_LIENS_TITRE_ID} className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-color)] p-4 md:p-6 shadow-sm space-y-4">
      <h2 id={RESEAU_LIENS_TITRE_ID} className="text-lg font-extrabold text-[var(--text-main)]">{RESEAU_LIENS_TITRE}</h2>
      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {liens.map((lien) => (
          <li key={lien.href} className="min-w-0">
            <a
              href={lien.href}
              className="flex items-center min-h-10 p-2.5 rounded-lg bg-[var(--bg-input)] border border-[var(--border-color)] hover:border-[var(--orange-primary)] hover:bg-[var(--bg-card-hover)] transition-all text-xs font-semibold text-[var(--text-main)] hover:text-[var(--orange-primary)]"
            >
              {lien.texto}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
