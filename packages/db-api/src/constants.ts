export const COMPANY_ID = 1;

// regexp that matches a numeric ID.
// TODO: apply to all routes that require a numeric ID
export const NUMERIC_ID_PARAM = ':id(\\d+)';

export const LOGIN_TOKEN_EXPIRATION_MINUTES = 5; //minutes
export const ACCESS_TOKEN_EXPIRATION = '15m';
export const COOKIE_ACCESS_TOKEN_EXPIRATION = 15 * 60 * 1000; // 15 minutes in ms;

export const REFRESH_TOKEN_EXPIRATION_DAYS = 7; //days
export const COOKIE_REFRESH_TOKEN_EXPIRATION = 7 * 24 * 60 * 60 * 1000;
