import { AuthRepository, SignUpParams } from '../../domain/repositories/AuthRepository';
import { User, UserRole } from '../../domain/entities/User';
import {
  APPWRITE_CONFIG,
  ID,
  Query,
  appwriteAccount,
  appwriteTables,
} from '../datasources/appwriteClient';

export class AppwriteAuthRepository implements AuthRepository {
  private async getActiveSessionUserSafe() {
    try {
      return await appwriteAccount.get();
    } catch {
      return null;
    }
  }

  private async clearSessionIfAny(): Promise<void> {
    const active = await this.getActiveSessionUserSafe();
    if (!active) return;

    try {
      await appwriteAccount.deleteSession({ sessionId: 'current' });
    } catch {
      // Si no se puede borrar la sesión actual, continuamos con precaución
    }
  }

  async signIn(email: string, password: string): Promise<User> {
    const cleanEmail = email.trim().toLowerCase();
    const active = await this.getActiveSessionUserSafe();

    if (active && active.email?.toLowerCase() === cleanEmail) {
      const current = await this.getCurrentUser();
      if (current) {
        return current;
      }
    }

    if (active) {
      await this.clearSessionIfAny();
    }

    await appwriteAccount.createEmailPasswordSession({
      email: cleanEmail,
      password,
    });

    const current = await this.getCurrentUser();
    if (!current) {
      throw new Error('No se pudo obtener el perfil tras iniciar sesión.');
    }
    return current;
  }

  async signUp(params: SignUpParams): Promise<User> {
    const cleanEmail = params.email.trim().toLowerCase();

    await this.clearSessionIfAny();

    const accountUser = await appwriteAccount.create({
      userId: ID.unique(),
      email: cleanEmail,
      password: params.password,
      name: params.fullName,
    });

    const afterCreate = await this.getActiveSessionUserSafe();
    if (!afterCreate) {
      await appwriteAccount.createEmailPasswordSession({
        email: cleanEmail,
        password: params.password,
      });
    }

    try {
      await appwriteAccount.updatePrefs({
        prefs: { role: params.role },
      });
    } catch {
      // Si updatePrefs falla por estado de sesión, el rol quedará en profiles
    }

    await appwriteTables.createRow({
      databaseId: APPWRITE_CONFIG.databaseId,
      tableId: APPWRITE_CONFIG.tables.profiles,
      rowId: ID.unique(),
      data: {
        user_id: accountUser.$id,
        email: cleanEmail,
        full_name: params.fullName,
        role: params.role,
      },
    });

    return {
      id: accountUser.$id,
      email: cleanEmail,
      fullName: params.fullName,
      role: params.role,
    };
  }

  async signOut(): Promise<void> {
    try {
      await appwriteAccount.deleteSession({ sessionId: 'current' });
    } catch {
      // Ignorar si ya no hay sesión activa
    }
  }

  async getCurrentUser(): Promise<User | null> {
    try {
      const accountUser = await appwriteAccount.get();
      const prefsRole =
        (accountUser.prefs?.role as UserRole | undefined) ?? 'cliente';

      const list = await appwriteTables.listRows({
        databaseId: APPWRITE_CONFIG.databaseId,
        tableId: APPWRITE_CONFIG.tables.profiles,
        queries: [Query.equal('user_id', accountUser.$id), Query.limit(1)],
      });

      const profileDoc = list.rows[0] as
        | {
            user_id?: string;
            email?: string;
            full_name?: string;
            role?: string;
          }
        | undefined;

      const resolvedRole: UserRole =
        profileDoc?.role === 'vendedor' || profileDoc?.role === 'cliente'
          ? profileDoc.role
          : prefsRole;

      return {
        id: accountUser.$id,
        email: profileDoc?.email ?? accountUser.email,
        fullName: profileDoc?.full_name ?? (accountUser.name || 'Usuario'),
        role: resolvedRole,
      };
    } catch {
      return null;
    }
  }
}