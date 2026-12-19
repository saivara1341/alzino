export const inventoryLastGoodKey = organizationId => `ALZINO_ERP_INVENTORY_LAST_GOOD_${organizationId || 'LOCAL'}`;

export const countValidInventoryProducts = (snapshot) => (
  Array.isArray(snapshot) ? snapshot.filter(item => item?.id && item?.name).length : 0
);

// Empty and sharply truncated snapshots are treated as failed syncs when a
// substantial inventory already exists. Inventory can still be changed by
// normal product operations, while accidental cloud resets cannot fan out.
export const shouldPreserveInventorySnapshot = (currentSnapshot, incomingSnapshot) => {
  if (!Array.isArray(incomingSnapshot)) return true;
  const currentCount = countValidInventoryProducts(currentSnapshot);
  const incomingCount = countValidInventoryProducts(incomingSnapshot);
  if (currentCount > 0 && incomingCount === 0) return true;
  return currentCount >= 20 && incomingCount < currentCount * 0.5;
};

export const saveLastGoodInventorySnapshot = (snapshot, storage = globalThis.localStorage, organizationId = null) => {
  if (countValidInventoryProducts(snapshot) === 0 || !storage) return false;
  const previous = readLastGoodInventorySnapshot(storage, organizationId);
  if (previous && shouldPreserveInventorySnapshot(previous, snapshot)) return false;
  try {
    storage.setItem(inventoryLastGoodKey(organizationId), JSON.stringify(snapshot));
    return true;
  } catch {
    return false;
  }
};

export const readLastGoodInventorySnapshot = (storage = globalThis.localStorage, organizationId = null) => {
  try {
    const snapshot = JSON.parse(storage?.getItem(inventoryLastGoodKey(organizationId)) || 'null');
    return countValidInventoryProducts(snapshot) > 0 ? snapshot : null;
  } catch {
    return null;
  }
};
