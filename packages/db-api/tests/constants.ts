export enum RoleToUserId {
  ADMIN = 1,
  MANAGER = 5,
  EMPLOYEE = 20,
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
