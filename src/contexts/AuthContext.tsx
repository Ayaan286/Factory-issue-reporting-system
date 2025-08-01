import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { UserRole } from '../types';

interface User {
  id: string;
  email: string;
  role: UserRole;
  name?: string;
  avatar?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, role: UserRole, name: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    console.log('AuthProvider mounted');

    const initializeAuth = async () => {
      try {
        console.log('Starting auth initialization...');
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        console.log('Session check completed:', { hasSession: !!session, error: sessionError });
        
        if (sessionError) {
          console.error('Session error:', sessionError);
          if (mounted) {
            setError(sessionError.message);
            setLoading(false);
          }
          return;
        }

        if (!session?.user) {
          console.log('No active session found');
          if (mounted) {
            setUser(null);
            setLoading(false);
          }
          return;
        }

        console.log('Active session found, fetching profile...');
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', session.user.id)
          .single();

        if (profileError) {
          console.error('Profile fetch error:', profileError);
          if (profileError.code === 'PGRST116') {
            console.log('Profile not found, creating new profile...');
            const { error: insertError } = await supabase
              .from('profiles')
              .insert([
                {
                  id: session.user.id,
                  email: session.user.email,
                  role: session.user.user_metadata?.role || 'worker',
                },
              ]);

            if (insertError) {
              console.error('Profile creation failed:', insertError);
              if (mounted) {
                setError(insertError.message);
                setLoading(false);
              }
              return;
            }

            if (mounted) {
              console.log('New profile created successfully');
              setUser({
                id: session.user.id,
                email: session.user.email!,
                role: session.user.user_metadata?.role || UserRole.WORKER,
              });
              setLoading(false);
            }
          } else {
            if (mounted) {
              setError(profileError.message);
            }
          }
          return;
        }

        if (mounted) {
          console.log('Profile loaded successfully:', profile);
          setUser({
            id: session.user.id,
            email: session.user.email!,
            role: profile?.role || UserRole.WORKER,
          });
          setLoading(false);
        }
      } catch (err) {
        console.error('Auth initialization error:', err);
        if (mounted) {
          setError(err instanceof Error ? err.message : 'An error occurred during authentication');
          setLoading(false);
        }
      }
    };

    // Start initialization immediately
    initializeAuth();

    // Set up auth state change listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('Auth state changed:', event, 'Session:', !!session);
      if (!mounted) return;

      try {
        if (!session?.user) {
          console.log('No session user, setting user to null');
          setUser(null);
          setLoading(false);
          return;
        }

        console.log('Fetching profile for user:', session.user.id);
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', session.user.id)
          .single();

        if (profileError) {
          console.error('Profile error:', profileError);
          if (profileError.code === 'PGRST116') {
            console.log('Profile not found, creating new profile...');
            const { error: insertError } = await supabase
              .from('profiles')
              .insert([
                {
                  id: session.user.id,
                  email: session.user.email,
                  role: session.user.user_metadata?.role || 'worker',
                },
              ]);

            if (insertError) {
              console.error('Failed to create profile:', insertError);
              setError(insertError.message);
              setLoading(false);
              return;
            }

            setUser({
              id: session.user.id,
              email: session.user.email!,
              role: session.user.user_metadata?.role || UserRole.WORKER,
            });
          } else {
            setError(profileError.message);
          }
        } else {
          console.log('Profile loaded:', profile);
          setUser({
            id: session.user.id,
            email: session.user.email!,
            role: profile?.role || UserRole.WORKER,
          });
        }
        setLoading(false);
      } catch (err) {
        console.error('Auth state change error:', err);
        setError(err instanceof Error ? err.message : 'An error occurred during authentication');
        setLoading(false);
      }
    });

    return () => {
      console.log('AuthProvider cleanup');
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string) => {
    try {
      setError(null);
      setLoading(true);
      console.log('Attempting login for:', email);
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('Login error:', error);
        throw error;
      }

      if (data.user) {
        console.log('Login successful for:', data.user.id);
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', data.user.id)
          .single();

        if (profileError) {
          console.error('Profile fetch error after login:', profileError);
          throw profileError;
        }

        setUser({
          id: data.user.id,
          email: data.user.email!,
          role: profile?.role || UserRole.WORKER,
        });
      }
    } catch (error: any) {
      console.error('Login error:', error);
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (email: string, password: string, role: UserRole, name: string) => {
    try {
      setError(null);
      setLoading(true);
      console.log('Attempting signup for:', email);
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            role,
            name,
          },
        },
      });

      if (error) {
        console.error('Signup error:', error);
        throw error;
      }

      if (data.user) {
        console.log('Signup successful for:', data.user.id);
        const { error: profileError } = await supabase
          .from('profiles')
          .insert([
            {
              id: data.user.id,
              email,
              role,
            },
          ]);

        if (profileError) {
          console.error('Profile creation error:', profileError);
          throw profileError;
        }
      }
    } catch (error: any) {
      console.error('Signup error:', error);
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      setError(null);
      setLoading(true);
      console.log('Attempting signout');
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error('Signout error:', error);
        throw error;
      }
      console.log('Signout successful');
      setUser(null);
    } catch (error: any) {
      console.error('Signout error:', error);
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const value = {
    user,
    loading,
    error,
    isAuthenticated: !!user,
    login,
    signUp,
    signOut,
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
          {error && (
            <div className="mt-4 p-4 bg-red-50 rounded-md">
              <p className="text-red-600 font-medium">Error:</p>
              <p className="text-red-500 mt-1">{error}</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};