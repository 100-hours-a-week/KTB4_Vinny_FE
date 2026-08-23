import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  login as requestLogin,
  logout as requestLogout,
} from '@/api/auth';
import { ApiError, AUTH_UNAUTHORIZED_EVENT } from '@/api/api';
import { getUser } from '@/api/user';
import ConfirmDialog from '@/components/dialog/ConfirmDialog';
import { AuthContext } from '@/context/auth-context';
import { queryKeys } from '@/query/queryKeys';

export default function AuthProvider({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isInitializing, setIsInitializing] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isSessionExpired, setIsSessionExpired] = useState(false);
  const [user, setUser] = useState(null);
  const userRef = useRef(null);
  const validationPromiseRef = useRef(null);

  const clearUserQueries = useCallback(() => {
    queryClient.cancelQueries({ queryKey: queryKeys.users });
    queryClient.removeQueries({ queryKey: queryKeys.users });
  }, [queryClient]);

  const setCurrentUser = useCallback((nextUser) => {
    userRef.current = nextUser;
    setUser(nextUser);
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      if (!userRef.current) {
        return;
      }

      clearUserQueries();
      setCurrentUser(null);
      setIsSessionExpired(true);
    };

    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => {
      window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
    };
  }, [clearUserQueries, setCurrentUser]);

  const validateSession = useCallback(async () => {
    if (!navigator.onLine) {
      setIsInitializing(false);
      return userRef.current;
    }

    if (validationPromiseRef.current) {
      return validationPromiseRef.current;
    }

    const validationPromise = getUser()
      .then((nextUser) => {
        setCurrentUser(nextUser);
        return nextUser;
      })
      .catch((error) => {
        if (error instanceof ApiError && error.status === 401) {
          clearUserQueries();
          setCurrentUser(null);
          return null;
        }

        return userRef.current;
      })
      .finally(() => {
        validationPromiseRef.current = null;
        setIsInitializing(false);
      });

    validationPromiseRef.current = validationPromise;
    return validationPromise;
  }, [clearUserQueries, setCurrentUser]);

  useEffect(() => {
    validateSession();
  }, [validateSession]);

  useEffect(() => {
    if (isLoggingOut && location.pathname === '/') {
      setIsLoggingOut(false);
    }
  }, [isLoggingOut, location.pathname]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (
        document.visibilityState === 'visible'
        && navigator.onLine
        && userRef.current
      ) {
        validateSession();
      }
    };

    const handleOnline = () => {
      validateSession();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('online', handleOnline);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('online', handleOnline);
    };
  }, [validateSession]);

  const login = useCallback(async (credentials) => {
    await requestLogin(credentials);
    const nextUser = await getUser();

    setIsSessionExpired(false);
    setCurrentUser(nextUser);
    return nextUser;
  }, [setCurrentUser]);

  const logout = useCallback(async ({ requestServer = true } = {}) => {
    setIsLoggingOut(true);
    setIsSessionExpired(false);

    if (requestServer) {
      try {
        await requestLogout();
      } catch (error) {
        setIsLoggingOut(false);
        throw error;
      }
    }

    clearUserQueries();
    setCurrentUser(null);
  }, [clearUserQueries, setCurrentUser]);

  const updateUser = useCallback((updatedUser) => {
    setCurrentUser({
      ...userRef.current,
      ...updatedUser,
    });
  }, [setCurrentUser]);

  const value = useMemo(
    () => ({
      user,
      isInitializing,
      isLoggedIn: Boolean(user),
      isLoggingOut,
      login,
      logout,
      updateUser,
    }),
    [isInitializing, isLoggingOut, login, logout, updateUser, user],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
      <ConfirmDialog
        confirmLabel="로그인하기"
        description="로그인 세션이 만료되었습니다. 다시 로그인해주세요."
        onConfirm={() => {
          setIsSessionExpired(false);
          navigate('/login', { replace: true });
        }}
        open={isSessionExpired}
        showCancel={false}
        title="세션이 만료되었습니다"
      />
    </AuthContext.Provider>
  );
}
