import { useLoadingStore } from '../stores/loadingStore';

type Interceptor = (config: RequestInit) => RequestInit;
type ResponseInterceptor = (response: Response) => Response;

interface ApiClientConfig {
  baseUrl: string;
  timeout: number;
  retries: number;
  retryDelay: number;
}

const defaultConfig: ApiClientConfig = {
  baseUrl: '/api',
  timeout: 10000,
  retries: 3,
  retryDelay: 1000,
};

class ApiError extends Error {
  constructor(
    public status: number,
    public statusText: string,
    public body?: unknown
  ) {
    super(`API Error: ${status} ${statusText}`);
    this.name = 'ApiError';
  }
}

const requestInterceptors: Interceptor[] = [];
const responseInterceptors: ResponseInterceptor[] = [];

export function addRequestInterceptor(interceptor: Interceptor) {
  requestInterceptors.push(interceptor);
}

export function addResponseInterceptor(interceptor: ResponseInterceptor) {
  responseInterceptors.push(interceptor);
}

async function fetchWithTimeout(url: string, options: RequestInit, timeout: number): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    return response;
  } finally {
    clearTimeout(id);
  }
}

async function fetchWithRetry(
  url: string,
  options: RequestInit,
  config: ApiClientConfig
): Promise<Response> {
  let lastError: Error | null = null;
  for (let attempt = 0; attempt <= config.retries; attempt++) {
    try {
      const response = await fetchWithTimeout(url, options, config.timeout);
      if (response.status >= 500 && attempt < config.retries) {
        await new Promise((r) => setTimeout(r, config.retryDelay * (attempt + 1)));
        continue;
      }
      return response;
    } catch (err) {
      lastError = err as Error;
      if (attempt < config.retries) {
        await new Promise((r) => setTimeout(r, config.retryDelay * (attempt + 1)));
      }
    }
  }
  throw lastError ?? new Error('Request failed after retries');
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  config: Partial<ApiClientConfig> = {}
): Promise<T> {
  const mergedConfig = { ...defaultConfig, ...config };
  let options: RequestInit = {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  };

  for (const interceptor of requestInterceptors) {
    options = interceptor(options);
  }

  const url = `${mergedConfig.baseUrl}${path}`;
  useLoadingStore.getState().increment();
  let response: Response;
  try {
    response = await fetchWithRetry(url, options, mergedConfig);
  } catch (err) {
    useLoadingStore.getState().decrement();
    throw err;
  }

  for (const interceptor of responseInterceptors) {
    response = interceptor(response);
  }

  try {
    if (!response.ok) {
      const errorBody = await response.text().catch(() => null);
      throw new ApiError(response.status, response.statusText, errorBody);
    }

    const text = await response.text();
    return text ? JSON.parse(text) : null;
  } finally {
    useLoadingStore.getState().decrement();
  }
}

export const apiClient = {
  get: <T>(path: string, config?: Partial<ApiClientConfig>) => request<T>('GET', path, undefined, config),
  post: <T>(path: string, body: unknown, config?: Partial<ApiClientConfig>) => request<T>('POST', path, body, config),
  put: <T>(path: string, body: unknown, config?: Partial<ApiClientConfig>) => request<T>('PUT', path, body, config),
  delete: <T>(path: string, config?: Partial<ApiClientConfig>) => request<T>('DELETE', path, undefined, config),
};

export { ApiError };
export type { ApiClientConfig };
