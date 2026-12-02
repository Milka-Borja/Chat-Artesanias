import { useEffect, useState } from 'react';
import { Keyboard } from 'react-native';
import { User, UserRole } from '../../domain/entities/User';
import {
  GetCurrentUserUseCase,
  SignInUseCase,
  SignOutUseCase,
  SignUpUseCase,
} from '../../domain/usecases/chatUseCases';
import { Feedback } from '../components/FeedbackModal';

interface AuthUseCases {
  getCurrentUser: GetCurrentUserUseCase;
  signIn: SignInUseCase;
  signOut: SignOutUseCase;
  signUp: SignUpUseCase;
}

export function useAuth(
  useCases: AuthUseCases,
  loadWorkspace: (user: User) => Promise<boolean>,
  clearWorkspace: () => void,
  showError: (message: string) => void,
  showFeedback: (feedback: Feedback) => void
) {
  const [booting, setBooting] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  useEffect(() => {
    let mounted = true;
    useCases.getCurrentUser
      .execute()
      .then(async (sessionUser) => {
        if (!mounted) return;
        setUser(sessionUser);
        if (sessionUser) {
          await loadWorkspace(sessionUser);
        }
      })
      .catch((err) => {
        if (mounted) {
          showError(
            err instanceof Error ? err.message : 'Error verificando la sesión.'
          );
        }
      })
      .finally(() => {
        if (mounted) setBooting(false);
      });
    return () => {
      mounted = false;
    };
  }, [useCases, loadWorkspace, showError]);

  const signIn = async (email: string, password: string) => {
    setAuthLoading(true);
    try {
      const signedInUser = await useCases.signIn.execute(email, password);
      setUser(signedInUser);
      await loadWorkspace(signedInUser);
      Keyboard.dismiss();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Error al iniciar sesión.');
    } finally {
      setAuthLoading(false);
    }
  };

  const signUp = async (params: {
    email: string;
    password: string;
    fullName: string;
    role: UserRole;
  }) => {
    setAuthLoading(true);
    try {
      const createdUser = await useCases.signUp.execute(params);
      setUser(createdUser);
      if (await loadWorkspace(createdUser)) {
        Keyboard.dismiss();
        showFeedback({ type: 'success', title: '¡Cuenta creada!', message: 'Ya formas parte de la comunidad Aya Uma.' });
      }
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Error al registrarse.');
    } finally {
      setAuthLoading(false);
    }
  };

  const signOut = async () => {
    try {
      await useCases.signOut.execute();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Error al cerrar sesión.');
    } finally {
      clearWorkspace();
      setUser(null);
    }
  };

  return { booting, user, authLoading, signIn, signUp, signOut };
}
