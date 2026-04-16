import { get } from "./request.js";

/**
 * GET /api/articles/:id
 * 仅 feed_item.type 为 article 时有效，否则后端返回 404。
 */
export function fetchArticle(id) {
  const sid = encodeURIComponent(String(id ?? ""));
  return get(`articles/${sid}`).then((payload) => {
    const root = payload?.data != null ? payload.data : payload;
    return root;
  });
}
