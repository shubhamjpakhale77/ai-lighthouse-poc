import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_IDENTITY,
  DEFAULT_LIVE_KPIS,
  DEFAULT_PERIODS,
  DEFAULT_PROMPTS,
  DEFAULT_RETAILERS,
} from '../constants';
import { consoleApi, type StatusResponse } from '../services/consoleApi';
import type { AuthLifecycle, NavigationTab, UserIdentity } from '../types';

function toIdentity(data: StatusResponse): UserIdentity {
  return {
    firstName: data.first_name || 'Shubham',
    fullName: data.full_name || data.first_name || 'Pakhale',
    initials: data.initials || 'SP',
    email: data.email || 'abc@gmail.com',
    username: data.username || 'spakhale',
    userId: data.user_id || '23121',
  };
}

export function useLighthouseShell() {
  const [activeTab, setActiveTab] = useState<NavigationTab>('home');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [queryInput, setQueryInput] = useState('');

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(() => {
    if (typeof window === 'undefined') {
      return false;
    }
    return window.innerWidth < 1200;
  });

  const [identity, setIdentity] = useState<UserIdentity>(DEFAULT_IDENTITY);
  const [authLifecycle, setAuthLifecycle] = useState<AuthLifecycle>('UNAUTHENTICATED');
  const [authErrorMessage, setAuthErrorMessage] = useState('');
  const [sessionExpiresInSeconds, setSessionExpiresInSeconds] = useState<number | null>(null);

  const [suggestedPrompts, setSuggestedPrompts] = useState<string[]>(DEFAULT_PROMPTS);
  const [liveKpis] = useState(DEFAULT_LIVE_KPIS);
  const [businessFeed, setBusinessFeed] = useState<string[]>([]);

  // const [selectedMarket, setSelectedMarket] = useState('Total Market');
  // const [selectedCategory, setSelectedCategory] = useState('All Categories');
  // const [selectedWeek, setSelectedWeek] = useState('1 w/e 25/07/26');

  // const [retailersList, setRetailersList] = useState<string[]>(DEFAULT_RETAILERS);
  // const [categoriesList, setCategoriesList] = useState<string[]>(DEFAULT_CATEGORIES);
  // const [periodsList, setPeriodsList] = useState<string[]>(DEFAULT_PERIODS);

  const [retailersList, setRetailersList] = useState<string[]>(['Total Market']);
  const [selectedMarket, setSelectedMarket] = useState<string>('Total Market');
  const [categoriesList] = useState<string[]>(['All Categories', 'Soft Drinks', 'Snacks']);
  const [selectedCategory, setSelectedCategory] = useState<string>('All Categories');
  const [periodsList] = useState<string[]>(['1 w/e 25/07/26', 'W22 2025']);
  const [selectedWeek, setSelectedWeek] = useState<string>('1 w/e 25/07/26');


  const [isCopilotOpen, setIsCopilotOpen] = useState(false);
  const [loadingStatusMessage, setLoadingStatusMessage] = useState('');

  const isAuthenticated = authLifecycle === 'CONNECTED' || authLifecycle === 'SESSION_EXPIRING';
  const isAuthLoading = authLifecycle === 'AUTHENTICATING' || authLifecycle === 'CONNECTING';

  const fetchBusinessFeed = useCallback(async (mkt = selectedMarket, cat = selectedCategory, prd = selectedWeek) => {
    try {
      const data = await consoleApi.getFeed(mkt, cat, prd);
      if (data.pointers) {
        setBusinessFeed(data.pointers);
      }
    } catch (err) {
      console.warn('Error fetching business feed:', err);
    }
  }, [selectedCategory, selectedMarket, selectedWeek]);

  const fetchLiveKpis = useCallback(async (mkt = selectedMarket, cat = selectedCategory, prd = selectedWeek) => {
    try {
      await consoleApi.getKpis(mkt, cat, prd);
    } catch {
      // default KPIs retained
    }
  }, [selectedCategory, selectedMarket, selectedWeek]);

  const fetchAuthStatus = useCallback(async (isBackgroundPoll = false) => {
    try {
      const data = await consoleApi.getStatus();
      setIdentity(toIdentity(data));
      setSessionExpiresInSeconds(
        typeof data.session_expires_in_seconds === 'number' ? data.session_expires_in_seconds : null,
      );

      if (data.authenticated) {
        const backendState = data.connection_state === 'SESSION_EXPIRING' ? 'SESSION_EXPIRING' : 'CONNECTED';
        setAuthLifecycle(backendState);
        setAuthErrorMessage('');
      } else {
        setAuthLifecycle(isBackgroundPoll ? 'SESSION_EXPIRED' : 'UNAUTHENTICATED');
      }
    } catch {
      if (!isBackgroundPoll) {
        setAuthLifecycle('ERROR');
        setAuthErrorMessage('Unable to reach backend status service.');
      }
    }
  }, []);

  const fetchSpaceInfo = useCallback(async () => {
    try {
      const data = await consoleApi.getSpace();
      if (data.suggested_questions && data.suggested_questions.length > 0) {
        setSuggestedPrompts(data.suggested_questions);
      }
    } catch {
      // fallback prompts retained
    }
  }, []);

  const fetchFilterOptions = useCallback(async () => {
    try {
      const [rData, cData, pData] = await Promise.all([
        consoleApi.getRetailers(),
        consoleApi.getCategories(),
        consoleApi.getPeriods(),
      ]);

      if (rData.retailers?.length) {
        setRetailersList(rData.retailers);
      }
      if (cData.categories?.length) {
        setSelectedCategory(cData.categories[0]);
      }
    } catch (err) {
      console.warn('Error fetching filter options:', err);
    }
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1200) {
        setIsSidebarCollapsed(true);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
        async function loadRetailers() {
      try {
        const data = await consoleApi.getRetailers();
        if (data.retailers && data.retailers.length > 0) {
          setRetailersList(data.retailers);
          setSelectedMarket(data.retailers[0]); // Default to first API retailer item
        }
      } catch (err) {
        console.warn('Error fetching retailers:', err);
      }
    }
    loadRetailers();
    
    // fetchAuthStatus();
    // fetchSpaceInfo();
    // fetchFilterOptions();
    // fetchLiveKpis(selectedMarket, selectedCategory, selectedWeek);
    // fetchBusinessFeed(selectedMarket, selectedCategory, selectedWeek);

    // const interval = setInterval(() => {
    //   fetchAuthStatus(true);
    // }, 3000);

    // return () => clearInterval(interval);
  }, [
    // fetchAuthStatus,
    // fetchSpaceInfo,
    // fetchFilterOptions,
    // fetchLiveKpis,
    // fetchBusinessFeed,
    // selectedMarket,
    // selectedCategory,
    // selectedWeek,
  ]);

  const handleDatabricksLogin = useCallback(async () => {
    setAuthLifecycle('AUTHENTICATING');
    setAuthErrorMessage('');
    setLoadingStatusMessage('Opening Databricks Login...');

    try {
      const data = await consoleApi.login();

      if (data.auth_url) {
        window.open(data.auth_url, '_blank');
        setLoadingStatusMessage('Please complete login in the opened browser window...');
      }

      let attempts = 0;
      const pollInterval = setInterval(async () => {
        attempts += 1;

        const statusData = await consoleApi.getStatus();
        setIdentity(toIdentity(statusData));
        setSessionExpiresInSeconds(
          typeof statusData.session_expires_in_seconds === 'number' ? statusData.session_expires_in_seconds : null,
        );

        if (statusData.authenticated) {
          setLoadingStatusMessage('Authentication successful! Getting the console ready for you...');
          setAuthLifecycle('CONNECTING');

          await fetchSpaceInfo();
          await fetchLiveKpis();

          setTimeout(() => {
            setAuthLifecycle(statusData.connection_state === 'SESSION_EXPIRING' ? 'SESSION_EXPIRING' : 'CONNECTED');
            setLoadingStatusMessage('');
          }, 1200);

          clearInterval(pollInterval);
        } else if (attempts > 60) {
          setAuthLifecycle('SESSION_EXPIRED');
          setAuthErrorMessage('Login timed out before Databricks confirmed the session. Please try again.');
          setLoadingStatusMessage('');
          clearInterval(pollInterval);
        }
      }, 1500);
    } catch (err) {
      console.error('Databricks Login error:', err);
      setAuthLifecycle('ERROR');
      setAuthErrorMessage('Unable to start Databricks sign-in.');
      setLoadingStatusMessage('');
    }
  }, [fetchLiveKpis, fetchSpaceInfo]);

  const handleDatabricksLogout = useCallback(async () => {
    try {
      await consoleApi.logout();
    } catch (err) {
      console.warn('Logout request failed:', err);
    }

    setAuthLifecycle('UNAUTHENTICATED');
    setAuthErrorMessage('');
    setSessionExpiresInSeconds(null);
    setIdentity(DEFAULT_IDENTITY);
  }, []);

  const handleNavChange = useCallback((tab: NavigationTab) => {
    setActiveTab(tab);
    setIsMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const applyMarket = useCallback((value: string) => {
    setSelectedMarket(value);
    fetchLiveKpis(value, selectedCategory, selectedWeek);
    fetchBusinessFeed(value, selectedCategory, selectedWeek);
  }, [fetchBusinessFeed, fetchLiveKpis, selectedCategory, selectedWeek]);

  const applyCategory = useCallback((value: string) => {
    setSelectedCategory(value);
    fetchLiveKpis(selectedMarket, value, selectedWeek);
    fetchBusinessFeed(selectedMarket, value, selectedWeek);
  }, [fetchBusinessFeed, fetchLiveKpis, selectedMarket, selectedWeek]);

  const applyWeek = useCallback((value: string) => {
    setSelectedWeek(value);
    fetchLiveKpis(selectedMarket, selectedCategory, value);
    fetchBusinessFeed(selectedMarket, selectedCategory, value);
  }, [fetchBusinessFeed, fetchLiveKpis, selectedCategory, selectedMarket]);

  return useMemo(() => ({
    applyCategory,
    applyMarket,
    applyWeek,
    activeTab,
    authErrorMessage,
    authLifecycle,
    businessFeed,
    categoriesList,
    handleDatabricksLogin,
    handleDatabricksLogout,
    handleNavChange,
    identity,
    isAuthLoading,
    isAuthenticated,
    isCopilotOpen,
    isMobileMenuOpen,
    isSidebarCollapsed,
    liveKpis,
    loadingStatusMessage,
    queryInput,
    retailersList,
    selectedCategory,
    selectedMarket,
    selectedWeek,
    sessionExpiresInSeconds,
    setIsCopilotOpen,
    setIsMobileMenuOpen,
    setIsSidebarCollapsed,
    setQueryInput,
    suggestedPrompts,
    periodsList,
  }), [
    activeTab,
    applyCategory,
    applyMarket,
    applyWeek,
    authErrorMessage,
    authLifecycle,
    businessFeed,
    categoriesList,
    handleDatabricksLogin,
    handleDatabricksLogout,
    handleNavChange,
    identity,
    isAuthLoading,
    isAuthenticated,
    isCopilotOpen,
    isMobileMenuOpen,
    isSidebarCollapsed,
    liveKpis,
    loadingStatusMessage,
    periodsList,
    queryInput,
    retailersList,
    selectedCategory,
    selectedMarket,
    selectedWeek,
    sessionExpiresInSeconds,
    setIsCopilotOpen,
    setIsMobileMenuOpen,
    setIsSidebarCollapsed,
    setQueryInput,
    suggestedPrompts,
  ]);
}
