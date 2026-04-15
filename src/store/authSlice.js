import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { loginApi } from "../api/login.js";
import {
  clearStoredToken,
  getStoredToken,
  setStoredToken,
} from "../constants/authToken.js";

function extractToken(payload) {
  if (!payload || typeof payload !== "object") return null;
  return (
    payload.token ??
    payload.accessToken ??
    payload.access_token ??
    payload.data?.token ??
    null
  );
}

export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async ({ phone, password }, { rejectWithValue }) => {
    try {
      return await loginApi({ phone, password });
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const body = err.response?.data;
        const msg =
          (typeof body === "string" && body) ||
          body?.message ||
          body?.msg ||
          err.message ||
          "登录失败";
        return rejectWithValue(
          typeof msg === "string" ? msg : JSON.stringify(msg),
        );
      }
      return rejectWithValue(err instanceof Error ? err.message : "登录失败");
    }
  },
);

const authSlice = createSlice({
  name: "auth",
  initialState: {
    token: getStoredToken(),
    status: "idle",
    error: null,
  },
  reducers: {
    logout(state) {
      state.token = null;
      state.status = "idle";
      state.error = null;
      clearStoredToken();
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        const token = extractToken(action.payload);
        if (!token) {
          state.status = "failed";
          state.error = "登录成功但未返回 token";
          return;
        }
        state.token = token;
        state.status = "succeeded";
        state.error = null;
        setStoredToken(token);
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = "failed";
        state.error =
          (typeof action.payload === "string" && action.payload) ||
          action.error.message ||
          "登录失败";
      });
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
