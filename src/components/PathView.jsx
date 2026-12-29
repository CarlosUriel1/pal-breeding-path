import { palIcon, palName, palsById, describeBreeding, genderMark } from '../engine/breeding.js';

function PalTag({ id, gender, isChild, language }) {
  const pal = palsById[id];
  return (
    <span className={`pal${isChild ? ' child' : ''}`}>
      <img src={palIcon(pal)} alt="" />
      {palName(pal, language)}
      {genderMark(gender)}
    </span>
  );
}

export default function PathView({ steps, language = 'es' }) {
  const uniqueLabel = language === 'en' ? 'special combo' : 'receta especial';
  return (
    <div className="steps">
      {steps.map((step, i) => {
        const info = describeBreeding(step.a, step.b);
        return (
          <div className="step" key={i}>
            <span className="num">{i + 1}.</span>
            <PalTag id={step.a} gender={step.genderA} language={language} />
            <span className="op">+</span>
            <PalTag id={step.b} gender={step.genderB} language={language} />
            <span className="op">→</span>
            <PalTag id={step.child} isChild language={language} />
            {info?.unique && <span className="unique-tag">{uniqueLabel}</span>}
          </div>
        );
      })}
    </div>
  );
}
