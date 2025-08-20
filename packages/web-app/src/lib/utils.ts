import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';
import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

import { authApi, publicApi } from './api';

interface LabelOption {
  value: string;
  label: string;
}

export const GENERIC_ERROR_MESSAGE =
  'An error occurred. Please try again later.';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const authFetcher = async (url: string) => {
  const response = await authApi.get(url, {
    withCredentials: true,
  });
  return response.data;
};

export const publicFetcher = async (url: string) => {
  const response = await publicApi.get(url);
  return response.data;
};

export const fetcherWithQueryParams = async ([url, config]: [
  string,
  AxiosRequestConfig,
]) => {
  try {
    config.withCredentials = true;
    const response = await axios.get(url, config);
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
};

export const getErrorMessage = (error: any) => {
  let errorMessage = undefined;

  if (axios.isAxiosError(error)) {
    errorMessage = error?.response?.data?.message;
  }

  errorMessage = errorMessage || GENERIC_ERROR_MESSAGE;
  return errorMessage;
};

export const isResponseSuccessful = (response: AxiosResponse) => {
  return response.status >= 200 && response.status < 300;
};

export const getInitials = (firstName: string, lastName: string) => {
  if (!firstName && !lastName) return '';

  const firstInitial = firstName ? firstName[0] : '';
  const lastInitial = lastName ? lastName[0] : '';

  return `${firstInitial}${lastInitial}`;
};

export const capitalize = (str: string) => {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

export const getLabelFromValue = (
  value: string,
  options: LabelOption[],
): string => {
  const foundOption = options.find((option) => option.value === value);
  return foundOption ? foundOption.label : value;
};
