export enum RoleToUserId {
  ADMIN = 1,
  MANAGER = 5,
  EMPLOYEE = 20,
}

export type Cookie = {
  adminCookie: string;
  employeeCookie: string;
  managerCookie: string;
};

export const NON_EXISTING_ID = 2147483647;
