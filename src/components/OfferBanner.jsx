import { memo, useEffect, useState } from "react";
import { offers as fallbackOffers } from "../data/foodData";
import { fetchOffers } from "../services/api";

function OfferBanner() {
  const [offerList, setOfferList] = useState(fallbackOffers);

  useEffect(() => {
    const controller = new AbortController();

    fetchOffers({ signal: controller.signal })
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setOfferList(data);
        }
      })
      .catch(() => {
        // Keep static fallback offers silently when offline or in test environments
      });

    return () => controller.abort();
  }, []);

  const items = [...offerList, ...offerList];

  return (
    <div className="offer-banner" aria-label="Current offers">
      <div className="offer-banner__track">
        {items.map((o, i) => (
          <span key={`${o.code}-${i}`} className="offer-banner__item">
            {o.text}
            <span className="offer-banner__sep">•</span>
          </span>
        ))}
      </div>
    </div>
  );
}

export default memo(OfferBanner);
