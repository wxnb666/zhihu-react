import { get } from "./request.js";

/**
 * GET /api/feed/recommend
 * 常见返回：{ list, total, page, pageSize } / { data: { items } } / 直接数组
 */
export function fetchRecommendFeed(params) {
  return get("feed/recommend", { params });
}

/** GET /api/search/hot */
export function fetchHotSearch() {
  return get("search/hot");
}

function pickArray(source, keys) {
  if (!source || typeof source !== "object") return null;
  for (const k of keys) {
    const v = source[k];
    if (Array.isArray(v)) return v;
  }
  return null;
}

export function normalizeFeedPayload(payload) {
  if (Array.isArray(payload)) {
    return {
      list: payload,
      total: payload.length,
      page: 1,
      pageSize: payload.length || 10,
    };
  }
  const root = payload?.data && typeof payload.data === "object" ? payload.data : payload;
  const list =
    pickArray(root, ["list", "items", "rows", "records"]) ??
    pickArray(payload, ["list", "items", "rows", "records"]) ??
    (Array.isArray(payload?.data) ? payload.data : []) ??
    [];
  const total = root?.total ?? payload?.total ?? list.length;
  const page = Number(root?.page ?? payload?.page ?? 1) || 1;
  const pageSize = Number(root?.pageSize ?? root?.limit ?? payload?.pageSize ?? 10) || 10;
  return { list, total, page, pageSize };
}

export function normalizeHotSearchPayload(payload) {
  if (Array.isArray(payload)) return payload;
  const root = payload?.data && typeof payload.data === "object" ? payload.data : payload;
  return (
    pickArray(root, ["list", "items", "rows", "records"]) ??
    pickArray(payload, ["list", "items", "rows", "records"]) ??
    (Array.isArray(payload?.data) ? payload.data : []) ??
    []
  );
}
