import { offers } from "../data/foodData";

export default function OfferBanner() {
  // Duplicate for seamless loop
  const items = [...offers, ...offers];

  return (
    <div className="offer-banner" aria-label="Current offers">
      <div className="offer-banner__track">
        {items.map((o, i) => (
          <span key={i} className="offer-banner__item">
            {o.text}
            <span className="offer-banner__sep">•</span>
          </span>
        ))}
      </div>
    </div>
  );
}
