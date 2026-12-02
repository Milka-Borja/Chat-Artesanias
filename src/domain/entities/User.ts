export type UserRole = 'cliente' | 'vendedor';

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
}