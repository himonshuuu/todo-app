import axios, { AxiosRequestConfig } from "axios";
import * as SecureStore from "expo-secure-store";

export const API_URL = process.env.EXPO_PUBLIC_API_URL;
const TOKEN_KEY = "auth_token";

const apiClient = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync(TOKEN_KEY);
  // console.log({ token });
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  console.log(
    `[API Request] ${config.method?.toUpperCase()}  ${API_URL}${config.url}`,
    config.data ?? "",
  );
  return config;
});

apiClient.interceptors.response.use(
  (response) => {
    console.log(
      `[API Response] ${response.status} ${response.headers["x-cache-status"] ? `(Cache: ${response.headers["x-cache-status"]})` : ""} ${response.config.url}`,
    );
    return response;
  },
  (error) => {
    console.error(
      `[API Error] ${error.config?.url}`,
      JSON.stringify(error.response?.data, null, 2) || error.message,
    );
    const message = error.response?.data?.error || "Something went wrong";
    return Promise.reject(new Error(message));
  },
);

type ApiOptions = Omit<AxiosRequestConfig, "data"> & {
  body?: any;
};

export const api = async <T>(
  endpoint: string,
  options: ApiOptions = {},
): Promise<T> => {
  const { body, ...config } = options;
  const response = await apiClient.request<T>({
    url: endpoint,
    method: body ? "POST" : "GET",
    data: body,
    ...config,
  });
  return response.data;
};
