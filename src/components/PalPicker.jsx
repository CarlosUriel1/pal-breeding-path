import { memo, useMemo, useState } from 'react';
import { comparePals, palIcon, palName, palNumber, palSearchTerms, parentPool } from '../engine/breeding.js';
import { normalizeText } from '../data/passiveCatalog.js';

const allPals = [...parentPool].sort(comparePals);

const copy = {
  es: { search: 'Buscar entre las especies…', clear: 'Limpiar', clearTitle: 'Quitar todas las especies seleccionadas' },
  en: { search: 'Search species…', clear: 'Clear', clearTitle: 'Remove every selected species' },
};

// Especies que tiene el jugador en el modo manual.
export default memo(function PalPicker({ owned, onToggleOwned, onClearOwned, language = 'es' }) {
  const text = copy[language] || copy.es;
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const needle = normalizeText(query.trim());
    return needle ? allPals.filter((pal) => normalizeText(palSearchTerms(pal)).includes(needle)) : allPals;
  }, [query]);

  return (
    <>
      <div className="picker-toolbar">
        <label className="search">
          <input
            type="search"
            aria-label={text.search}
            placeholder={text.search}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <span className="counter">
            {filtered.length} / {allPals.length}
          </span>
        </label>
        <button type="button" className="btn-ghost" onClick={onClearOwned} title={text.clearTitle}>
          {text.clear}
        </button>
      </div>
      <div className="pal-grid">
        {filtered.map((pal) => {
          const isOwned = owned.has(pal.id);
          const name = palName(pal, language);
          return (
            <button
              key={pal.id}
              type="button"
              aria-pressed={isOwned}
              className={`pal-cell${isOwned ? ' owned' : ''}`}
              onClick={() => onToggleOwned(pal.id)}
              title={name}
            >
              {palNumber(pal) && <span className="pal-number">{palNumber(pal)}</span>}
              <img src={palIcon(pal)} alt="" loading="lazy" />
              <span className="name">{name}</span>
            </button>
          );
        })}
      </div>
    </>
  );
});
