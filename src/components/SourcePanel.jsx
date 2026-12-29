import { useState } from 'react';
import SaveImporter from './SaveImporter.jsx';
import ImportedPalList from './ImportedPalList.jsx';
import PalPicker from './PalPicker.jsx';

const copy = {
  es: {
    manual: 'Seleccionar manualmente', import: 'Importar guardado', region: 'Origen de los Pals',
    manualNote: 'Modo rápido que solo tiene en cuenta las especies. Para incluir sexo y pasivas, importa un guardado.',
  },
  en: {
    manual: 'Select manually', import: 'Import save', region: 'Pal source',
    manualNote: 'Quick mode that only considers species. Import a save to include sex and passives.',
  },
};

export default function SourcePanel({
  sourceMode,
  onSourceMode,
  collection,
  onImported,
  onClearCollection,
  owned,
  onToggleOwned,
  onClearOwned,
  language,
  customPassives,
}) {
  const text = copy[language] || copy.es;
  const [importBusy, setImportBusy] = useState(false);
  return (
    <div className="source-panel">
      <div className="source-tabs" role="group" aria-label={text.region}>
        <button
          type="button"
          className={sourceMode === 'manual' ? 'active' : ''}
          aria-pressed={sourceMode === 'manual'}
          disabled={importBusy}
          onClick={() => onSourceMode('manual')}
        >
          {text.manual}
        </button>
        <button
          type="button"
          className={sourceMode === 'import' ? 'active' : ''}
          aria-pressed={sourceMode === 'import'}
          disabled={importBusy}
          onClick={() => onSourceMode('import')}
        >
          {text.import}
        </button>
      </div>

      {sourceMode === 'import' ? (
        <>
          <SaveImporter
            collection={collection}
            onImported={onImported}
            onClear={onClearCollection}
            onBusyChange={setImportBusy}
            language={language}
          />
          {collection && (
            <ImportedPalList
              collection={collection}
              language={language}
              customPassives={customPassives}
            />
          )}
        </>
      ) : (
        <>
          <p className="manual-note">{text.manualNote}</p>
          <PalPicker
            owned={owned}
            onToggleOwned={onToggleOwned}
            onClearOwned={onClearOwned}
            language={language}
          />
        </>
      )}
    </div>
  );
}
