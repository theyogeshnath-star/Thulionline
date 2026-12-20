import paatiDeliverSvg from '../assets/paati-deliver.svg';
import paatiPrepareSvg from '../assets/paati-prepare.svg';
import paatiSvg from '../assets/paati.svg';

interface BottleArtProps {
  readonly interactive?: boolean;
}

export function BottleArt({ interactive = false }: BottleArtProps) {
  return (
    <div className={`bottlebox${interactive ? ' reveal' : ''}`} aria-hidden="true">
      <div className="bottle">
        <div className="label">
          thuli.
          <small>AUTHENTIC AROMA</small>
          <small>
            HAIR GROWTH OIL
            <br />
            100 ml
          </small>
        </div>
      </div>
    </div>
  );
}

export const PAATI_ASSETS = {
  hero: paatiSvg,
  prepare: paatiPrepareSvg,
  deliver: paatiDeliverSvg,
} as const;
