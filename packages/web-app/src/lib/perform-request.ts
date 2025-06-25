import axios, { AxiosError, AxiosRequestConfig } from 'axios';

import { API_URL } from './constants';

export type Endpoint = '/calendar-events';

interface RequestOptions<T> {
  endpoint: Endpoint;
  method: 'get' | 'post' | 'put' | 'delete' | 'patch';
  params?: Record<string, any>;
  data?: any;
  headers?: Record<string, string>;
  onSuccess?: (response: T) => void;
  onError?: (error: AxiosError) => void;
}

export async function performRequest<T = any>({
  endpoint,
  method,
  params,
  data,
  headers,
  onSuccess,
  onError,
}: RequestOptions<T>): Promise<void> {
  const config: AxiosRequestConfig = {
    url: `${API_URL}/${endpoint}`,
    method,
    params,
    data,
    headers,
    withCredentials: true,
  };

  try {
    const response = await axios(config);
    onSuccess?.(response.data);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      onError?.(error);
    } else {
      onError?.(new AxiosError('Unknown error'));
    }
  }
}
