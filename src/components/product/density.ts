/**
 * Shared product-density tokens — keep grids/rails visually connected
 * (CARD|CARD|CARD) without page-level overflow.
 */

/** Horizontal rail slide: ~2 visible on mobile, ~3 tablet, ~4 desktop. */
export const RAIL_ITEM =
  "w-[50vw] max-w-none shrink-0 snap-start border-r border-line sm:w-[33.333vw] lg:w-[25vw]";

/** Narrower CTA / “see all” slide at rail end. */
export const RAIL_CTA =
  "flex w-[42vw] max-w-[200px] shrink-0 snap-start items-center border-r border-line px-5 sm:w-[22vw] lg:w-[16vw]";

/**
 * Dense product grid: 2 cols mobile (touching / 1px divider), scales up.
 * Pair with a full-bleed wrapper when the parent has horizontal padding.
 */
export const PRODUCT_GRID =
  "grid grid-cols-2 gap-px bg-line sm:grid-cols-3 lg:grid-cols-4";

/** Cancels typical page px-5/px-6 gutters so the grid hits the viewport edge on mobile. */
export const PRODUCT_GRID_BLEED =
  "-mx-5 sm:mx-0";

export const PRODUCT_GRID_BLEED_LG =
  "-mx-6 sm:mx-0";
