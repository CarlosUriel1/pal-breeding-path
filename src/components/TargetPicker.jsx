import { memo, useMemo, useState } from 'react';
import { breedingPool, comparePals, palIcon, palName, palNumber, palSearchTerms } from '../engine/breeding.js';
import { normalizeText } from '../data/passiveCatalog.js';

const allPals = [...breedingPool].sort(comparePals);

const copy = {
  es: { title: 'Elige el Pal objetivo', search: 'Buscar Pal objetivo…' },
  en: { title: 'Choose the target Pal', search: 'Search for a target Pal…' },
};

export default memo(function TargetPicker({ target, onSetTarget, language }) {
  const text = copy[language] || copy.es;
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => {
    const needle = normalizeText(query.trim());
    return needle ? allPals.filter((pal) => normalizeText(palSearchTerms(pal)).includes(needle)) : allPals;
  }, [query]);

  return (
    <section className="target-picker" aria-label={text.title}>
      <div className="section-heading compact-heading">
        <strong>{text.title}</strong>
      </div>
      <label className="search target-search">
        <input type="search" value={query} placeholder={text.search} onChange={(event) => setQuery(event.target.value)} />
        <span className="counter">{filtered.length}/{allPals.length}</span>
      </label>
      <div className="target-grid">
        {filtered.map((pal) => (
          <button
            type="button"
            key={pal.id}
            className={`target-cell${target === pal.id ? ' selected' : ''}`}
            aria-pressed={target === pal.id}
            onClick={() => onSetTarget(pal.id)}
          >
            {palNumber(pal) && <span className="pal-number">{palNumber(pal)}</span>}
            <img src={palIcon(pal)} alt="" loading="lazy" />
            <span>{palName(pal, language)}</span>
          </button>
        ))}
      </div>
    </section>
  );
});
