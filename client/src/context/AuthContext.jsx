import { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  // TEMPORARY: Mocked user because Supabase auth is not possible right now
  const [user, setUser] = useState({
    id: 'temp-user-id',
    email: 'temp@example.com',
    user_metadata: {
      full_name: 'Temporary User'
    }
  });
  const [loading, setLoading] = useState(false);

  // We are bypassing Supabase for now, so we comment out the real auth listener
  useEffect(() => {
    /*
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
    */
  }, []);

  const loginWithEmail = async (email, password) => {
    setUser({
      id: 'temp-user-id',
      email: email,
      user_metadata: {
        full_name: 'Temporary User'
      }
    });
  };

  const registerWithEmail = async (email, password, name) => {
    setUser({
      id: 'temp-user-id',
      email: email,
      user_metadata: {
        full_name: name
      }
    });
  };

  const loginWithOAuth = async (provider) => {
    setUser({
      id: 'temp-user-id',
      email: 'oauth@example.com',
      user_metadata: {
        full_name: 'OAuth User'
      }
    });
  };

  const logout = async () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, loginWithEmail, registerWithEmail, loginWithOAuth, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
