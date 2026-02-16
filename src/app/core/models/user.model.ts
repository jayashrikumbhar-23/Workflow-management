export type UserRole = 'Admin' | 'Manager' | 'User';

export interface User {
  id: number;
  email: string;
  password?: string;
  name: string;
  role: UserRole;
}

