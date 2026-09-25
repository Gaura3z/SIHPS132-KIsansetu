import React, { createContext, useContext, useEffect, useState } from 'react';
import { fetchCurrentUser, switchUserRole, fetchWeather } from '../services/api.js';
import { UserProfile, UserRole, WeatherCondition } from '../types.js';

interface AuthContextType {
  user: UserProfile | null;
  role: UserRole;
  isAuthenticated: boolean;
  loading: boolean;
  weather: WeatherCondition | null;
  currentDistrict: string;
  changeDistrict: (district: string) => Promise<void>;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  switchRole: (newRole: UserRole) => Promise<void>;
  refreshUser: () => Promise<void>;
  logout: () => void;
  assistantModalOpen: boolean;
  setAssistantModalOpen: (open: boolean) => void;
  isAssistantOpen: boolean;
  setIsAssistantOpen: (open: boolean) => void;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  loginAsUser: (profile: UserProfile) => void;
  selectedTargetWarehouseId: string | null;
  setSelectedTargetWarehouseId: (id: string | null) => void;
  selectedTargetBuyerId: string | null;
  setSelectedTargetBuyerId: (id: string | null) => void;
  selectedTargetMandiName: string | null;
  setSelectedTargetMandiName: (name: string | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [role, setRole] = useState<UserRole>('FARMER');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem('kisansetu_authenticated');
      return stored === 'true';
    } catch {
      return false;
    }
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [weather, setWeather] = useState<WeatherCondition | null>(null);
  const [currentDistrict, setCurrentDistrict] = useState<string>('Nashik');
  const [activeTab, _setActiveTab] = useState<string>('dashboard');
  const [assistantModalOpen, setAssistantModalOpen] = useState<boolean>(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [selectedTargetWarehouseId, setSelectedTargetWarehouseId] = useState<string | null>(null);
  const [selectedTargetBuyerId, setSelectedTargetBuyerId] = useState<string | null>(null);
  const [selectedTargetMandiName, setSelectedTargetMandiName] = useState<string | null>(null);

  // Globally guarantee that every tab / page / step navigation scrolls smoothly to the very top!
  const scrollToTop = () => {
    try {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      const root = document.getElementById('root');
      if (root) root.scrollTop = 0;
      const topAnchor = document.getElementById('app-top-anchor');
      if (topAnchor) topAnchor.scrollIntoView({ behavior: 'instant', block: 'start' });
    } catch {
      // fallback
    }
  };

  const setActiveTab = (tab: string) => {
    _setActiveTab(tab);
    scrollToTop();
    requestAnimationFrame(() => scrollToTop());
    setTimeout(() => scrollToTop(), 50);
    setTimeout(() => scrollToTop(), 150);
  };

  const loginAsUser = (profile: UserProfile) => {
    setUser(profile);
    setRole(profile.role);
    setIsAuthenticated(true);
    try {
      localStorage.setItem('kisansetu_authenticated', 'true');
      localStorage.setItem('kisansetu_user_role', profile.role);
      localStorage.setItem('kisansetu_user', JSON.stringify(profile));
    } catch {}
    if (profile.district) {
      setCurrentDistrict(profile.district);
    }
    setActiveTab('dashboard');
    setIsAuthModalOpen(false);
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    try {
      localStorage.removeItem('kisansetu_authenticated');
      localStorage.removeItem('kisansetu_user');
      localStorage.removeItem('kisansetu_session_token');
      localStorage.removeItem('kisansetu_user_role');
    } catch {}
  };

  const changeDistrict = async (newDistrict: string) => {
    if (!newDistrict || newDistrict === 'All') return;
    setCurrentDistrict(newDistrict);
    try {
      const wData = await fetchWeather(newDistrict);
      setWeather(wData);
      if (user) {
        const updated = { ...user, district: newDistrict };
        setUser(updated);
        try {
          localStorage.setItem('kisansetu_user', JSON.stringify(updated));
        } catch {}
      }
    } catch (err) {
      console.warn(`Weather fetch failed for ${newDistrict}:`, err);
    }
  };

  const refreshUser = async () => {
    try {
      // First check local storage for registered user profile
      let savedUser: UserProfile | null = null;
      try {
        const raw = localStorage.getItem('kisansetu_user');
        if (raw) savedUser = JSON.parse(raw);
      } catch {}

      if (savedUser) {
        setUser(savedUser);
        setRole(savedUser.role);
        setIsAuthenticated(true);
        const dist = savedUser.district || 'Nashik';
        setCurrentDistrict(dist);
        try {
          const w = await fetchWeather(dist);
          setWeather(w);
        } catch {}
      } else {
        const data = await fetchCurrentUser();
        setUser(data.user);
        setRole(data.user.role);
        const userDistrict = data.user.district || 'Nashik';
        setCurrentDistrict(userDistrict);
        try {
          const wData = await fetchWeather(userDistrict);
          setWeather(wData);
        } catch {}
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
    // Immediate optimistic role switch and reset to role dashboard
    setRole(newRole);
    setActiveTab('dashboard');
    try {
      const res = await switchUserRole(newRole);
      if (res?.user) {
        setUser(res.user);
        const targetDist = res.user.district || currentDistrict;
        setCurrentDistrict(targetDist);
        try {
          const w = await fetchWeather(targetDist);
          setWeather(w);
        } catch {
          // ignore
        }
      }
    } catch (err) {
      console.warn('Backend switch-role sync notice (using local state):', err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isAuthenticated,
        loading,
        weather,
        currentDistrict,
        changeDistrict,
        activeTab,
        setActiveTab,
        switchRole: handleSwitchRole,
        refreshUser,
        logout,
        assistantModalOpen,
        setAssistantModalOpen,
        isAssistantOpen: assistantModalOpen,
        setIsAssistantOpen: setAssistantModalOpen,
        isAuthModalOpen,
        setIsAuthModalOpen,
        loginAsUser,
        selectedTargetWarehouseId,
        setSelectedTargetWarehouseId,
        selectedTargetBuyerId,
        setSelectedTargetBuyerId,
        selectedTargetMandiName,
        setSelectedTargetMandiName,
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
