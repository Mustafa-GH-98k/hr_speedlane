export enum RoleToUserId {
  ADMIN = 91,
  MANAGER = 92,
  EMPLOYEE = 93,
}

export type Cookies = {
  session: string;
  refreshToken: string;
};

export type RoleToCookies = {
  adminCookie: Cookies;
  employeeCookie: Cookies;
  managerCookie: Cookies;
};

export const NON_EXISTING_ID = 2147483647;
