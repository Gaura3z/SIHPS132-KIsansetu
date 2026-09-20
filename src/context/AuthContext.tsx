import React, { createContext, useContext, useEffect, useState } from 'react';
import { fetchCurrentUser, switchUserRole, fetchWeather } from '../services/api.js';
import { UserProfile, UserRole, WeatherCondition } from '../types.js';

interface AuthContextType {
  user: UserProfile | null;
  role: UserRole;
  loading: boolean;
  weather: WeatherCondition | null;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  switchRole: (newRole: UserRole) => Promise<void>;
  refreshUser: () => Promise<void>;
  assistantModalOpen: boolean;
  setAssistantModalOpen: (open: boolean) => void;
  isAssistantOpen: boolean;
  setIsAssistantOpen: (open: boolean) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [role, setRole] = useState<UserRole>('FARMER');
  const [loading, setLoading] = useState<boolean>(true);
  const [weather, setWeather] = useState<WeatherCondition | null>(null);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [assistantModalOpen, setAssistantModalOpen] = useState<boolean>(false);

  const refreshUser = async () => {
    try {
      const data = await fetchCurrentUser();
      setUser(data.user);
      setRole(data.user.role);
      // Fetch real weather for user's district
      try {
        const wData = await fetchWeather(data.user.district);
        setWeather(wData);
      } catch (err) {
        console.warn('Weather fetch failed:', err);
      }
    } catch (err) {
      console.error('Failed to load user:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const handleSwitchRole = async (newRole: UserRole) => {
    setLoading(true);
    try {
      const res = await switchUserRole(newRole);
      setUser(res.user);
      setRole(newRole);
      setActiveTab('dashboard'); // reset to role dashboard
      // Refresh weather for district
      try {
        const w = await fetchWeather(res.user.district);
        setWeather(w);
      } catch (e) {
        // ignore
      }
    } catch (err) {
      console.error('Failed to switch role:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        loading,
        weather,
        activeTab,
        setActiveTab,
        switchRole: handleSwitchRole,
        refreshUser,
        assistantModalOpen,
        setAssistantModalOpen,
        isAssistantOpen: assistantModalOpen,
        setIsAssistantOpen: setAssistantModalOpen,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};
