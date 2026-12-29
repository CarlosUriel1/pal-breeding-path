import { memo, useDeferredValue, useMemo, useState } from 'react';
import { comparePals, palIcon, palName, palNumber, palSearchTerms, palsById } from '../engine/breeding.js';
import {
  alternatePassiveName,
  createPassiveLookup,
  getPassiveMeta,
  normalizeText,
  passiveName,
  rankTone,
} from '../data/passiveCatalog.js';

const copy = {
  es: {
    title: 'Tus Pals importados',
    search: 'Nombre, apodo, pasiva o sexo…',
    empty: 'Ningún Pal coincide con la búsqueda.',
    level: 'Nv.',
    noPassives: 'Sin pasivas',
    favorite: 'Favorito',
    alpha: 'ALFA',
    sex: { M: 'macho', F: 'hembra', unknown: 'sexo desconocido' },
    location: { palbox: 'Caja Pal', party: 'Grupo', dimensional: 'Almacén DimensioPal', 'base-or-other': 'Base u otro', unknown: 'Ubicación desconocida' },
  },
  en: {
    title: 'Your imported Pals',
    search: 'Name, nickname, passive, or sex…',
    empty: 'No Pals match your search.',
    level: 'Lv.',
    noPassives: 'No passives',
    favorite: 'Favorite',
    alpha: 'ALPHA',
    sex: { M: 'male', F: 'female', unknown: 'unknown sex' },
    location: { palbox: 'Palbox', party: 'Party', dimensional: 'Dimensional Pal Storage', 'base-or-other': 'Base or other', unknown: 'Unknown location' },
  },
};

// Buscar un sexo filtra por él, en cualquiera de los dos idiomas. Se compara la búsqueda entera
// porque "female" contiene "male".
const SEX_BY_QUERY = { macho: 'M', male: 'M', '♂': 'M', hembra: 'F', female: 'F', '♀': 'F' };

const genderMark = (gender) => gender === 'M' ? '♂' : gender === 'F' ? '♀' : '?';

// Memorizada: con cientos de Pals, volver a pintarla en cada avance del planificador se nota.
export default memo(function ImportedPalList({ collection, language, customPassives }) {
  const text = copy[language] || copy.es;
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const passiveLookup = useMemo(() => createPassiveLookup(customPassives), [customPassives]);

  const rows = useMemo(() => {
    const needle = normalizeText(deferredQuery);
    return [...(collection?.instances || [])]
      .map((instance) => ({ instance, pal: palsById[instance.palId] }))
      .filter(({ pal }) => pal)
      .filter(({ instance, pal }) => {
        if (!needle) return true;
        const sex = SEX_BY_QUERY[needle.trim()];
        if (sex) return instance.gender === sex;
        const passiveTerms = (instance.passiveIds || []).flatMap((id) => {
          const passive = getPassiveMeta(id, customPassives, passiveLookup);
          return [passive.en, passive.es, passive.esMX, id];
        });
        return normalizeText([
          palSearchTerms(pal),
          instance.nickname,
          ...passiveTerms,
        ].join(' ')).includes(needle);
      })
      .sort((a, b) =>
        comparePals(a.pal, b.pal) ||
        (b.instance.level || 0) - (a.instance.level || 0) ||
        a.instance.instanceId.localeCompare(b.instance.instanceId)
      );
  }, [collection, customPassives, passiveLookup, deferredQuery]);

  return (
    <section className="imported-roster" aria-label={text.title}>
      <div className="roster-heading">
        <div>
          <strong>{text.title}</strong>
          <span>{collection?.instances.length || 0} Pals</span>
        </div>
      </div>
      <label className="search roster-search">
        <input type="search" value={query} placeholder={text.search} onChange={(event) => setQuery(event.target.value)} />
        <span className="counter">{rows.length}/{collection?.instances.length || 0}</span>
      </label>

      <div className="imported-pal-list">
        {rows.map(({ instance, pal }) => (
          <article className="imported-pal-card" key={instance.instanceId}>
            {palNumber(pal) && <span className="pal-number">{palNumber(pal)}</span>}
            <img src={palIcon(pal)} alt="" loading="lazy" />
            <div className="imported-pal-body">
              <div className="imported-pal-title">
                <div>
                  <strong>{instance.nickname || palName(pal, language)}</strong>
                  {instance.nickname && <small>{palName(pal, language)}</small>}
                </div>
                {instance.alphaOrBoss && <span className="alpha-badge">{text.alpha}</span>}
                {instance.favorite && <span className="fav-star" title={text.favorite} aria-label={text.favorite}>★</span>}
                <span className={`gender ${instance.gender === 'F' ? 'female' : 'male'}`}>
                  <span aria-hidden="true">{genderMark(instance.gender)}</span>
                  <span className="visually-hidden">{text.sex[instance.gender] || text.sex.unknown}</span>
                </span>
              </div>
              <div className="pal-facts">
                <span>{text.level} {instance.level ?? '?'}</span>
                <span>{text.location[instance.location] || text.location.unknown}</span>
                <span>IV {instance.ivs?.hp ?? '?'} / {instance.ivs?.attack ?? '?'} / {instance.ivs?.defense ?? '?'}</span>
              </div>
              <div className="card-passives">
                {(instance.passiveIds || []).length ? instance.passiveIds.map((id) => {
                  const passive = getPassiveMeta(id, customPassives, passiveLookup);
                  return (
                    <span
                      key={id}
                      className={`mini-passive ${rankTone(passive.rank)}`}
                      title={`${passiveName(passive, language)} / ${alternatePassiveName(passive, language)}`}
                    >
                      {passiveName(passive, language)}
                    </span>
                  );
                }) : <span className="no-passives">{text.noPassives}</span>}
              </div>
            </div>
          </article>
        ))}
        {!rows.length && <div className="picker-empty">{text.empty}</div>}
      </div>
    </section>
  );
});
