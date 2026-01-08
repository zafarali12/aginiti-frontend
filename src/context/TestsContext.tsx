'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import axios from 'axios';

interface ProgressMessage {
  timestamp: string;
  message: string;
  level?: 'info' | 'warning' | 'error' | 'success';
}

export interface Test {
  _id: string;
  agent_id: string;
  test_type: string;
  status: 'completed' | 'failed' | 'running' | 'pending';
  created_at: string;
  updated_at: string;
  agent_name?: string;
  version_id?: string;
  github_url?: string;
  progress_messages?: ProgressMessage[];
  error_message?: string;
  has_results?: boolean;
  results_url?: string;
}

interface TestsContextType {
  tests: Test[];
  currentTest: Test | null;
  loading: boolean;
  error: string | null;
  fetchTests: () => Promise<void>;
  fetchCurrentTest: () => Promise<void>;
  fetchTestDetails: (testId: string) => Promise<Test | null>;
}

const TestsContext = createContext<TestsContextType | undefined>(undefined);

export const TestsProvider = ({ children }: { children: React.ReactNode }) => {
  const [tests, setTests] = useState<Test[]>([]);
  const [currentTest, setCurrentTest] = useState<Test | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { getAccessToken, user } = useAuth();

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://agentanium-backend-production.up.railway.app';

  const fetchTests = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = await getAccessToken();
      const response = await axios.get(`${API_BASE_URL}/tests/`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 10000,
      });
      setTests(response.data);
    } catch (err: any) {
      // Handle different types of errors
      if (err.response) {
        // Server responded with error status
        if (err.response.status === 404) {
          // No tests found - this is not an error, just empty array
          setTests([]);
        } else if (err.response.status >= 400 && err.response.status < 500) {
          setError(`Client error: ${err.response.data?.message || 'Failed to fetch tests'}`);
        } else {
          setError(`Server error: ${err.response.data?.message || 'Failed to fetch tests'}`);
        }
      } else if (err.request) {
        // Request was made but no response received (network error)
        if (err.code === 'ECONNABORTED') {
          setError('Request timeout: Server took too long to respond');
        } else if (err.code === 'NETWORK_ERROR' || err.message === 'Network Error') {
          // This is the specific error you're seeing
          setError('Network connection failed. Please check your internet connection and try again.');
          console.error('Network error details:', {
            url: `${API_BASE_URL}/tests`,
            message: err.message,
            code: err.code,
            config: err.config
          });
        } else {
          setError('Network error: Unable to connect to server');
        }
      } else {
        // Other errors
        setError(err.message || 'Failed to fetch tests');
      }
      console.error('Fetch tests error:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCurrentTest = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = await getAccessToken();
      const response = await axios.get(`${API_BASE_URL}/tests/current`, {
        headers: { Authorization: `Bearer ${token}` },
        validateStatus: (status) => status < 500,
        timeout: 10000,
      });
      
      if (response.status === 404) {
        // No current test found - this is expected behavior
        setCurrentTest(null);
        return;
      }
      
      if (response.status === 200 && response.data.testId) {
        const details = await fetchTestDetails(response.data.testId);
        setCurrentTest(details);
      } else {
        setCurrentTest(null);
      }
    } catch (err: any) {
      // Handle network errors or other exceptions
      if (axios.isAxiosError(err)) {
        if (err.code === 'ECONNABORTED') {
          setError('Request timeout: Server took too long to respond');
        } else if (err.code === 'NETWORK_ERROR' || err.message === 'Network Error') {
          setError('Network connection failed. Please check your internet connection.');
        } else if (err.response) {
          if (err.response.status === 404) {
            setCurrentTest(null);
          } else {
            setError(`Server error: ${err.response.status}`);
          }
        }
      } else {
        setError(err.message || 'Failed to fetch current test');
      }
      console.error('Fetch current test error:', err);
      setCurrentTest(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchTestDetails = async (testId: string): Promise<Test | null> => {
    try {
      const token = await getAccessToken();
      const response = await axios.get(`${API_BASE_URL}/tests/${testId}`, {
        headers: { Authorization: `Bearer ${token}` },
        validateStatus: (status) => status < 500,
        timeout: 10000,
      });
      
      if (response.status === 404) {
        console.log(`Test ${testId} not found`);
        return null;
      }
      
      return response.data;
    } catch (err: any) {
      console.error('Fetch test details error:', err);
      return null;
    }
  };

  useEffect(() => {
    if (user) {
      fetchTests();
      fetchCurrentTest();
    }
  }, [user]);

  return (
    <TestsContext.Provider value={{ tests, currentTest, loading, error, fetchTests, fetchCurrentTest, fetchTestDetails }}>
      {children}
    </TestsContext.Provider>
  );
};

export const useTests = () => {
  const context = useContext(TestsContext);
  if (!context) {
    throw new Error('useTests must be used within a TestsProvider');
  }
  return context;
};