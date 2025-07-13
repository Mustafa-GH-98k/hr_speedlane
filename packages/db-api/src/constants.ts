import { addDays, addMinutes } from 'date-fns';

export const COMPANY_ID = 1;

// regexp that matches a numeric ID.
// TODO: apply to all routes that require a numeric ID
export const NUMERIC_ID_PARAM = ':id(\\d+)';

export const LOGIN_TOKEN_EXPIRATION = addMinutes(new Date(), 5);

export const ACCESS_TOKEN_EXPIRATION = '15m';
export const COOKIE_ACCESS_TOKEN_EXPIRATION = 15 * 60 * 1000; // 15 minutes in ms;

export const REFRESH_TOKEN_EXPIRATION = addDays(new Date(), 7);
export const COOKIE_REFRESH_TOKEN_EXPIRATION = 7 * 24 * 60 * 1000;
