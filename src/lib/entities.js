/**
 * Reading loosely shaped API records: lists, numbers, ids and owners.
 */

export const toArray = (value) => (Array.isArray(value) ? value : []);

/** The value as a finite number, or 0. */
export const toNumber = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};

/** A record's id, whichever field holds it. */
export const getIdentifier = (value) => value?.id || value?._id || value?.userId || value?.ownerId || null;

/** Whether the user owns the listing (or other record), wherever it names its owner. */
export const isOwnedByUser = (entity, userId) => {
  if (!userId || !entity) return false;

  const ownerId =
    getIdentifier(entity.owner) ||
    entity.ownerId ||
    entity.farmerId ||
    entity.sellerId ||
    getIdentifier(entity.seller) ||
    getIdentifier(entity.farmer) ||
    null;

  return ownerId === userId;
};
