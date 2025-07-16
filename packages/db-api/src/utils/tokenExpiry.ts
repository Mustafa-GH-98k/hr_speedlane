import {
  LOGIN_TOKEN_EXPIRATION_MINUTES,
  REFRESH_TOKEN_EXPIRATION_DAYS,
} from '@/constants';
import { addDays, addMinutes } from 'date-fns';

export const getLoginTokenExpiration = () =>
  addMinutes(new Date(), LOGIN_TOKEN_EXPIRATION_MINUTES);

export const getRefreshTokenExpiration = () =>
  addDays(new Date(), REFRESH_TOKEN_EXPIRATION_DAYS);
