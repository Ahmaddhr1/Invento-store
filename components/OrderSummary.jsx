"use client";
// Cart / checkout totals with the shop's order offers applied: the discount,
// free delivery, and a nudge towards the next offer ("Add $18 more for free
// delivery").
import { useSite } from "./Providers";
import { applyOffers, offerReward } from "@/lib/offers";

export function useOrderTotals(subtotal) {
  const { site } = useSite();
  return applyOffers(site.offers, subtotal, Number(site.checkout?.deliveryFee || 0));
}

export default function OrderSummary({ subtotal }) {
  const { t, fmt } = useSite();
  const deal = useOrderTotals(subtotal);
  const need = deal.next ? deal.next.minTotal - subtotal : 0;
  return (
    <div>
      {deal.next && (
        <div className="offer-nudge">
          <div>{t("Add {0} more for {1}", { 0: fmt(need), 1: offerReward(deal.next, t, fmt) })}</div>
          <div className="offer-bar"><span style={{ width: `${Math.min(100, (subtotal / deal.next.minTotal) * 100)}%` }} /></div>
        </div>
      )}
      <div className="sum-row"><span>{t("Subtotal")}</span><span className="tnum">{fmt(subtotal)}</span></div>
      {deal.discount > 0 && (
        <div className="sum-row offer-row"><span>{t("Offer")} · {offerReward(deal.offer, t, fmt)}</span><span className="tnum">-{fmt(deal.discount)}</span></div>
      )}
      <div className="sum-row muted">
        <span>{t("Delivery")}</span>
        <span>{deal.fee ? fmt(deal.fee) : deal.offer?.freeDelivery ? <span className="offer-free">{t("Free")}</span> : t("Free")}</span>
      </div>
      <div className="sum-row total"><span>{t("Total")}</span><span className="tnum">{fmt(deal.total)}</span></div>
    </div>
  );
}
