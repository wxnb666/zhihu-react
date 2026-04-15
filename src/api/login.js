import { post } from "./request.js";

/** baseURL 已为 `/api` 时，请用相对路径，避免拼成 `/login` 丢掉前缀 */
export function loginApi(payload) {
  return post("login", payload);
}
