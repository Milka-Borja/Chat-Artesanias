import { AuthRepository, SignUpParams } from '../../domain/repositories/AuthRepository';
import { User, UserRole } from '../../domain/entities/User';
import { supabase } from '../datasources/supabaseClient';
import { mapProfileToUser } from '../mappers/chatMappers';

export class SupabaseAuthRepository implements AuthRepository {
  async signIn(email: string, password: string): Promise<User> {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      throw new Error(error?.message ?? 'No se pudo iniciar sesión.');
    }
    const profile = await this.fetchOrCreateProfile(
      data.user.id,
      data.user.email ?? email,
      (data.user.user_metadata?.full_name as string) ?? 'Usuario',
      (data.user.user_metadata?.role as UserRole) ?? 'cliente'
    );
    return profile;
  }

  async signUp(params: SignUpParams): Promise<User> {
    const { data, error } = await supabase.auth.signUp({
      email: params.email,
      password: params.password,
      options: {
        data: {
          full_name: params.fullName,
          role: params.role,
        },
      },
    });

    if (error || !data.user) {
      throw new Error(error?.message ?? 'No se pudo completar el registro.');
    }

    if (data.session) {
      const { error: profileError } = await supabase.from('profiles').upsert({
        id: data.user.id,
        email: params.email,
        full_name: params.fullName,
        role: params.role,
      });
      if (profileError) {
        throw new Error(profileError.message);
      }
    }

    return {
      id: data.user.id,
      email: params.email,
      fullName: params.fullName,
      role: params.role,
    };
  }

  async signOut(): Promise<void> {
    const { error } = await supabase.auth.signOut();
    if (error) {
      throw new Error(error.message);
    }
  }

  async getCurrentUser(): Promise<User | null> {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) {
      return null;
    }
    return this.fetchOrCreateProfile(
      data.user.id,
      data.user.email ?? '',
      (data.user.user_metadata?.full_name as string) ?? 'Usuario',
      (data.user.user_metadata?.role as UserRole) ?? 'cliente'
    );
  }

  private async fetchOrCreateProfile(
    userId: string,
    email: string,
    fallbackName: string,
    fallbackRole: UserRole
  ): Promise<User> {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, email, full_name, role')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      throw new Error(error.message);
    }

    if (data) {
      return mapProfileToUser(data);
    }

    const { data: inserted, error: insertError } = await supabase
      .from('profiles')
      .insert({
        id: userId,
        email,
        full_name: fallbackName,
        role: fallbackRole,
      })
      .select('id, email, full_name, role')
      .single();

    if (insertError || !inserted) {
      return {
        id: userId,
        email,
        fullName: fallbackName,
        role: fallbackRole,
      };
    }

    return mapProfileToUser(inserted);
  }
}