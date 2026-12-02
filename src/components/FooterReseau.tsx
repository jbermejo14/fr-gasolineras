import React from 'react';
import { getSectionsReseau } from '@/lib/reseau';

const FOOTER_RESEAU_TITRE = 'Les autres outils Ododex';
const FOOTER_LINK_CLASS = 'inline-flex items-center min-h-10 hover:text-[var(--orange-primary)] transition-colors';

/** Liste des autres outils Ododex ; n'affiche rien sans réseau (développement local). */
export function FooterReseau() {
  const sections = getSectionsReseau();
  if (sections.length === 0) return null;

  return (
    <nav aria-label={FOOTER_RESEAU_TITRE} className="max-w-7xl mx-auto px-4 mt-4 pt-4 border-t border-[var(--border-color)] text-xs text-[var(--text-muted)]">
      <p className="font-semibold text-[var(--text-main)]">{FOOTER_RESEAU_TITRE}</p>
      <ul className="mt-1 flex flex-wrap gap-x-4">
        {sections.map((section) => (
          <li key={section.ruta}>
            <a href={section.ruta} className={FOOTER_LINK_CLASS}>
              {section.nombre}
            </a>{' '}
            : {section.descripcion}
          </li>
        ))}
      </ul>
    </nav>
  );
}
