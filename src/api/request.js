import axios from "axios";
import { getStoredToken } from "../constants/authToken.js";

const DEFAULT_TIMEOUT_MS = 15_000;

function normalizeBaseURL() {
  const raw =
    import.meta.env.VITE_API_BASE_URL ??
    (import.meta.env.DEV ? "/api" : "");
  const trimmed = String(raw).replace(/\/+$/, "");
  return trimmed || undefined;
}

export const httpClient = axios.create({
  baseURL: normalizeBaseURL(),
  timeout: DEFAULT_TIMEOUT_MS,
  headers: { "Content-Type": "application/json" },
});

httpClient.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

httpClient.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error),
);

export async function request(url, config = {}) {
  const res = await httpClient.request({ url, method: "get", ...config });
  return res.data;
}

export function get(url, config) {
  return httpClient.get(url, config).then((res) => res.data);
}

export function post(url, data, config) {
  return httpClient.post(url, data, config).then((res) => res.data);
}

export function put(url, data, config) {
  return httpClient.put(url, data, config).then((res) => res.data);
}

export function del(url, config) {
  return httpClient.delete(url, config).then((res) => res.data);
}

export const http = {
  request,
  get,
  post,
  put,
  delete: del,
  client: httpClient,
};
