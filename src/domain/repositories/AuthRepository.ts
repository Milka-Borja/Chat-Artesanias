import { User, UserRole } from '../entities/User';

export interface SignUpParams {
  email: string;
  password: string;
  fullName: string;
  role: UserRole;
}

export interface AuthRepository {
  signIn(email: string, password: string): Promise<User>;
  signUp(params: SignUpParams): Promise<User>;
  signOut(): Promise<void>;
  getCurrentUser(): Promise<User | null>;
}