'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import Link from "next/link";
import { Inter } from 'next/font/google';
import { Audiowide } from 'next/font/google';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faQuestion,
  faRobot,
  faTimes,
  faCircle,
  faBolt,
  faHourglassHalf,
  faInfoCircle,
  faShieldAlt,
  faEye,
  faCheckCircle,
  faSpinner,
  faExclamationTriangle,
  faClock,
  faChevronUp,
  faChevronDown as faChevronDownSolid,
  faExternalLinkAlt,
  faRefresh,
  faHistory,
  faCommentDots,
  faPaperPlane,
  faExclamationCircle
} from '@fortawesome/free-solid-svg-icons';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import AuthLayout from '@/components/layout/AuthLayout';

const audiowide = Audiowide({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
});

const inter = Inter({ subsets: ['latin'] });

interface TestStatus {
  status: 'pending' | 'running' | 'completed' | 'failed';
  progress?: string;
  progress_messages?: string[];
  error_message?: string | null;
  has_results?: boolean;
  started_at?: string;
  completed_at?: string;
  test_type?: string;
  evaluator_task_id?: string;
}

interface RecentTest {
  _id: string;
  agent_id: string;
  test_type: string;
  status: 'completed' | 'failed' | 'running' | 'pending';
  created_at: any;
  updated_at: any;
  started_at?: string;
  completed_at?: string;
  agent_name?: string;
  version_id?: string;
  github_url?: string;
  progress_messages?: string[];
  error_message?: string | null;
  progress?: string;
}

interface ProgressMessage {
  timestamp: string;
  message: string;
  level?: 'info' | 'warning' | 'error' | 'success';
}

interface TestDetails {
  _id: string;
  agent_id: string;
  test_type: string;
  status: string;
  created_at: string;
  updated_at: string;
  started_at?: string;
  completed_at?: string;
  agent_name?: string;
  version_id?: string;
  github_url?: string;
  progress_messages?: ProgressMessage[];
  error_message?: string;
  has_results?: boolean;
  results_url?: string;
  progress?: string;
  evaluator_task_id?: string;
}

// API base URL
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://agentanium-backend-production.up.railway.app';

// Utility function to get auth token
const getAuthToken = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('auth_token');
  }
  return null;
};

// Parse percentage from progress string (helper function)
const parseProgressPercentage = (progressString: string | undefined): number => {
  if (!progressString) return 0;
  
  if (progressString.includes('%')) {
    const percentage = parseInt(progressString.replace('%', ''));
    return isNaN(percentage) ? 0 : Math.min(100, Math.max(0, percentage));
  }
  
  if (progressString.includes('.')) {
    const decimal = parseFloat(progressString);
    return isNaN(decimal) ? 0 : Math.min(100, Math.max(0, decimal * 100));
  }
  
  const number = parseInt(progressString);
  return isNaN(number) ? 0 : Math.min(100, Math.max(0, number));
};

// Enhanced API service functions with proper error handling
const dashboardAPI = {
  getCurrentTest: async () => {
    const token = getAuthToken();
    if (!token) throw new Error('No authentication token found');

    try {
      const response = await fetch(`${API_BASE_URL}/tests/current`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem('auth_token');
          localStorage.removeItem('user');
          window.location.href = '/auth/login';
          return { testId: null };
        }
        if (response.status === 404 || response.status === 400) {
          return { testId: null };
        }
        throw new Error(`Failed to get current test: ${response.status}`);
      }

      return response.json();
    } catch (error) {
      console.error('Error fetching current test:', error);
      return { testId: null };
    }
  },

  getTestStatus: async (testId: string) => {
    const token = getAuthToken();
    if (!token) throw new Error('No authentication token found');

    // Use the specific test status endpoint directly (more reliable)
    // /tests/current can return 400 if no current test, so we'll use the specific endpoint
    // Add timeout of 30 seconds (30000ms) for status requests - long enough for slow backends
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout
    
    try {
      const response = await fetch(`${API_BASE_URL}/tests/${testId}/status`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user');
        window.location.href = '/auth/login';
        throw new Error('Authentication failed');
      }

      if (!response.ok) {
        // If 404, test doesn't exist - return null to clear state
        if (response.status === 404) {
          console.warn(`Test ${testId} not found (404) - clearing state`);
          return null;
        }
        // For other errors, log but return null to clear state
        console.warn(`Test status request returned ${response.status} for test ${testId}`);
        return null;
      }

      const data = await response.json();
      
      // COMPREHENSIVE LOGGING - Log everything to debug stuck tests
      const progressNum = parseProgressPercentage(data.progress);
      console.log(`[TEST STATUS] Test ${testId}:`, {
        status: data.status,
        progress: data.progress,
        progress_num: progressNum,
        has_result: !!data.result,
        error_message: data.error_message,
        started_at: data.started_at,
        created_at: data.created_at,
        test_type: data.test_type
      });
      
      // WARNING: If test is running but stuck at 0% for a while
      // BUT: Skip warning for behavioral tests - they stay at 0% until completion
      const isBehavioral = data.test_type === 'behavioral';
      if (!isBehavioral && data.status === 'running' && progressNum === 0) {
        console.warn(`[WARNING] Test ${testId} is running but progress is 0%`);
        console.warn('[WARNING] This might indicate the backend is not processing the test');
      } else if (isBehavioral && data.status === 'running' && progressNum === 0) {
        console.log(`[BEHAVIORAL] Test ${testId} is running (0% progress is expected until completion)`);
      }
      
      // VALIDATION: Check for suspicious instant completion
      if (data.status === 'completed') {
        // Check if test has actual results
        if (!data.result && !data.has_results) {
          console.error(`[CRITICAL] Test ${testId} marked as completed but has NO RESULTS!`, data);
          // Don't throw, but log heavily - this is a backend issue
          console.error('Backend returned completed status without results. This is a backend bug.');
        } else {
          console.log(`[SUCCESS] Test ${testId} completed with results`);
        }
      }
      
      // Log the status for debugging
      if (data.status === 'failed') {
        console.warn(`[FAILED] Test ${testId} status: failed`, data.error_message || 'No error message');
        if (data.error_message) {
          console.error(`[FAILED] Error details:`, data.error_message);
        }
      }
      return data;
    } catch (error: any) {
      clearTimeout(timeoutId);
      
      // Handle timeout or network errors - don't mark test as failed, just return running status
      if (error.name === 'AbortError' || error.message?.includes('aborted')) {
        console.warn(`[TIMEOUT] Test status request timed out for test ${testId} - continuing to poll`);
        // Return running status so polling continues - don't mark as failed
        return { status: 'running', progress: '0%', test_type: 'version' };
      }
      
      // For other errors, log but don't mark as failed
      console.warn(`[ERROR] Error fetching test status for ${testId}:`, error);
      // Return running status so polling continues
      return { status: 'running', progress: '0%', test_type: 'version' };
    }
  },

  getTestDetails: async (testId: string) => {
    const token = getAuthToken();
    if (!token) throw new Error('No authentication token found');

    const response = await fetch(`${API_BASE_URL}/tests/${testId}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    });

    if (response.status === 401 || response.status === 403) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
      window.location.href = '/auth/login';
      throw new Error('Authentication failed');
    }

    if (!response.ok) {
      throw new Error(`Failed to get test details: ${response.status}`);
    }

    const data = await response.json();
    
    // LOG test details for debugging
    const isBehavioral = data.test_type === 'behavioral';
    const hasResultField = 'result' in data;
    const resultValue = data.result;
    const resultType = resultValue === null ? 'null' : resultValue === undefined ? 'undefined' : typeof resultValue;
    const resultIsEmpty = resultValue !== null && resultValue !== undefined && typeof resultValue === 'object' && Object.keys(resultValue).length === 0;
    
    console.log(`[TEST DETAILS] Test ${testId}:`, {
      status: data.status,
      test_type: data.test_type,
      is_behavioral: isBehavioral,
      has_result_field: hasResultField,
      result_type: resultType,
      result_is_empty: resultIsEmpty,
      result_value: resultValue,
      progress: data.progress,
      created_at: data.created_at,
      completed_at: data.completed_at,
      started_at: data.started_at,
      error_message: data.error_message
    });
    
    // VALIDATION: Check if result field exists (even if empty/null)
    // If result field exists, consider it as having results (backend says it's there)
    if (data.status === 'completed') {
      if (hasResultField) {
        // Result field exists - consider it as results (even if empty/null)
        console.log(`[RESULTS] Test ${testId} has result field:`, {
          result_type: resultType,
          result_is_empty: resultIsEmpty,
          result_keys: resultValue && typeof resultValue === 'object' ? Object.keys(resultValue) : 'N/A'
        });
        
        if (resultIsEmpty) {
          console.warn(`[WARNING] Test ${testId} result field exists but is empty object {}`);
        } else if (resultValue === null) {
          console.warn(`[WARNING] Test ${testId} result field exists but is null`);
        } else {
          console.log(`[SUCCESS] Test ${testId} has result data`);
        }
      } else {
        // No result field at all
        const timeSinceCompletion = data.completed_at 
          ? (Date.now() - new Date(data.completed_at).getTime()) / 1000 
          : null;
        
        console.error(`[CRITICAL] Test ${testId} completed but NO RESULT FIELD!`, {
          test_type: data.test_type,
          is_behavioral: isBehavioral,
          status: data.status,
          completed_at: data.completed_at,
          time_since_completion_seconds: timeSinceCompletion,
          has_error: !!data.error_message,
          error_message: data.error_message
        });
        
        // For behavioral tests, results might take a moment to be available
        if (isBehavioral && timeSinceCompletion && timeSinceCompletion < 5) {
          console.warn(`[BEHAVIORAL] Results might still be processing (completed ${timeSinceCompletion.toFixed(1)}s ago)`);
        } else {
          console.error(`[BACKEND ISSUE] Test completed without result field. This indicates a backend problem.`);
          console.error(`[BACKEND ISSUE] Check backend logs for test ${testId}`);
        }
      }
    }
    
    return data;
  },

  getRecentTests: async () => {
    const token = getAuthToken();
    if (!token) throw new Error('No authentication token found');

    const response = await fetch(`${API_BASE_URL}/tests/`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    });

    if (response.status === 401 || response.status === 403) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
      window.location.href = '/auth/login';
      throw new Error('Authentication failed');
    }

    if (!response.ok) {
      throw new Error(`Failed to get recent tests: ${response.status}`);
    }

    return response.json();
  },

  // Get connection status for behavioral tests
  getConnectionStatus: async () => {
    const token = getAuthToken();
    if (!token) throw new Error('No authentication token found');

    const response = await fetch(`${API_BASE_URL}/tests/connection/status`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    });

    if (response.status === 401 || response.status === 403) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
      window.location.href = '/auth/login';
      throw new Error('Authentication failed');
    }

    if (!response.ok) {
      // Return null if endpoint doesn't exist or returns error
      return null;
    }

    return response.json();
  },

  stopEvaluation: async (testId: string) => {
    const token = getAuthToken();
    if (!token) throw new Error('No authentication token found');

    const response = await fetch(`${API_BASE_URL}/tests/${testId}/stop`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    });

    if (response.status === 401 || response.status === 403) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
      window.location.href = '/auth/login';
      throw new Error('Authentication failed');
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || errorData.message || `Failed to stop evaluation: ${response.status}`);
    }

    return response.json();
  },

  // Helper function to fetch tests (single request - optimized)
  fetchTestsWithDetails: async () => {
    const token = getAuthToken();
    if (!token) throw new Error('No authentication token found');

    try {
      const recentTestsData = await dashboardAPI.getRecentTests();
      return recentTestsData || [];
    } catch (error) {
      console.error('Error fetching tests:', error);
      throw error;
    }
  },
};

// Enhanced custom hook for realistic progress animation
const useRealisticProgress = (targetProgress: number, duration: number = 2000) => {
  const [progress, setProgress] = useState(0);
  const animationRef = useRef<number | undefined>(undefined);
  const startTimeRef = useRef<number | undefined>(undefined);
  const startProgressRef = useRef<number>(0);

  useEffect(() => {
    if (targetProgress === progress) return;

    const animate = (currentTime: number) => {
      if (!startTimeRef.current) {
        startTimeRef.current = currentTime;
        startProgressRef.current = progress;
      }

      const elapsed = currentTime - startTimeRef.current;
      const progressRatio = Math.min(elapsed / duration, 1);
      
      // More realistic easing with slight overshoot and settle
      const easeOutBack = (t: number) => {
        const c1 = 1.70158;
        const c3 = c1 + 1;
        return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
      };
      
      const newProgress = startProgressRef.current + (targetProgress - startProgressRef.current) * easeOutBack(progressRatio);

      setProgress(Math.max(0, Math.min(100, newProgress)));

      if (progressRatio < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        startTimeRef.current = undefined;
        startProgressRef.current = targetProgress;
        setProgress(targetProgress);
      }
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [targetProgress, duration, progress]);

  return Math.round(progress);
};

export default function Dashboard() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [currentTestStatus, setCurrentTestStatus] = useState<TestStatus | null>(null);
  const [currentTestId, setCurrentTestId] = useState<string | null>(null);
  const [realTimeLogs, setRealTimeLogs] = useState<ProgressMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [recentTests, setRecentTests] = useState<RecentTest[]>([]);
  const [pollingInterval, setPollingInterval] = useState<NodeJS.Timeout | null>(null);
  const [currentTestDetails, setCurrentTestDetails] = useState<TestDetails | null>(null);
  const [estimatedTimeRemaining, setEstimatedTimeRemaining] = useState<string>('');
  const [expandedTestId, setExpandedTestId] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [isPollingActive, setIsPollingActive] = useState(false);
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [showStopButton, setShowStopButton] = useState(false);
  const [testStartTime, setTestStartTime] = useState<Date | null>(null);
  const [progressHistory, setProgressHistory] = useState<number[]>([]);
  const [isProgressAnimating, setIsProgressAnimating] = useState(false);
  const [timerBasedProgress, setTimerBasedProgress] = useState<number>(0);
  const progressTimerRef = useRef<NodeJS.Timeout | null>(null);
  
  // Behavioral test state
  const [behavioralTestId, setBehavioralTestId] = useState<string | null>(null);
  const [behavioralTestStatus, setBehavioralTestStatus] = useState<TestStatus | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<any>(null);
  const [connectionStatusPolling, setConnectionStatusPolling] = useState<NodeJS.Timeout | null>(null);

  // Quick test state
  const [quickTestInfo, setQuickTestInfo] = useState<{testId: string; startTime: number; isDemo: boolean} | null>(null);
  const [quickTestElapsedTime, setQuickTestElapsedTime] = useState<number>(0);
  const [showQuickResultsButton, setShowQuickResultsButton] = useState(false);

  const [user, setUserState] = useState({
    firstName: '',
    lastName: '',
    email: '',
    contactNumber: '',
    lastLogin: ''
  });

  // Parse percentage from progress string
  const parseProgressPercentage = (progressString: string | undefined): number => {
    if (!progressString) return 0;
    
    if (progressString.includes('%')) {
      const percentage = parseInt(progressString.replace('%', ''));
      return isNaN(percentage) ? 0 : Math.min(100, Math.max(0, percentage));
    }
    
    if (progressString.includes('.')) {
      const decimal = parseFloat(progressString);
      return isNaN(decimal) ? 0 : Math.min(100, Math.max(0, decimal * 100));
    }
    
    const number = parseInt(progressString);
    return isNaN(number) ? 0 : Math.min(100, Math.max(0, number));
  };

  // Use realistic progress animation with enhanced timing
  // For behavioral tests, don't use progress percentage (it stays at 0% until completion)
  const isBehavioralTest = currentTestDetails?.test_type === 'behavioral' || 
                           currentTestStatus?.test_type === 'behavioral';
  
  // Calculate progress: only use backend progress
  // For quick tests, use elapsed time to calculate progress over 120 seconds
  let rawProgress = 0;
  
  // If no test status or test ID, don't show any progress
  if (!currentTestStatus || !currentTestId) {
    rawProgress = 0;
  } else if (currentTestStatus?.status === 'completed') {
    rawProgress = 100; // Show 100% when completed
  } else if (quickTestInfo && currentTestStatus?.status === 'running' && currentTestId === quickTestInfo.testId) {
    // For quick tests, calculate progress based on elapsed time (1% per second for 120 seconds)
    const elapsed = Date.now() - quickTestInfo.startTime;
    const elapsedSeconds = Math.floor(elapsed / 1000);
    rawProgress = Math.min(99, elapsedSeconds); // Cap at 99% until completed
  } else if (currentTestStatus?.status === 'running' && !isBehavioralTest) {
    // For running tests, only use backend progress
    const backendProgress = parseProgressPercentage(currentTestStatus?.progress);
    rawProgress = Math.min(99, Math.max(0, backendProgress)); // Cap at 99% while running, min 0%
    // Debug logging to verify backend progress is being used
    if (backendProgress > 0) {
      console.log(`[PROGRESS] Using backend progress: ${currentTestStatus.progress} -> ${backendProgress}% (raw: ${rawProgress}%)`);
    }
  } else if (isBehavioralTest && currentTestStatus?.status === 'running') {
    rawProgress = 0; // Don't show progress for running behavioral tests
  } else {
    rawProgress = parseProgressPercentage(currentTestStatus?.progress);
  }
  const smoothProgress = useRealisticProgress(rawProgress, 1500);


  // Format progress messages for display
  const formatProgressMessages = (messages: any[]): ProgressMessage[] => {
    if (!messages || !Array.isArray(messages)) return [];
    
    return messages.map(msg => {
      if (typeof msg === 'string') {
        return {
          timestamp: new Date().toISOString(),
          message: msg,
          level: 'info'
        };
      }
      
      if (typeof msg === 'object' && msg.message) {
        return {
          timestamp: msg.timestamp || new Date().toISOString(),
          message: msg.message,
          level: msg.level || 'info'
        };
      }
      
      return {
        timestamp: new Date().toISOString(),
        message: JSON.stringify(msg),
        level: 'info'
      };
    });
  };

  // Enhanced time calculation based on progress percentage
  const calculateTimeRemaining = (status: string, progress: number, startTime: Date | null) => {
    // Only show estimated time for running tests
    if (status !== 'running' || progress >= 100) return '';
    
    // Base total time estimate (14 minutes = 840 seconds)
    const totalEstimatedSeconds = 840;
    
    // Calculate remaining time based on progress
    const remainingProgress = 100 - progress;
    const remainingSeconds = Math.round((remainingProgress / 100) * totalEstimatedSeconds);
    
    // Convert to minutes and seconds
    const minutes = Math.floor(remainingSeconds / 60);
    const seconds = remainingSeconds % 60;
    
    // Format the time display
    if (minutes > 0) {
      return `~${minutes}m ${seconds}s remaining`;
    } else if (seconds > 10) {
    return `~${seconds}s remaining`;
    } else {
      return 'Almost done...';
    }
  };

  // Fixed date parsing - handles various date formats safely
  const parseDateSafely = (dateInput: any): Date | null => {
    if (!dateInput) return null;
    
    try {
      // Handle MongoDB format
      if (typeof dateInput === 'object' && dateInput.$date) {
        return new Date(dateInput.$date);
      }
      
      // Handle plain string (what your API sends)
      if (typeof dateInput === 'string') {
        return new Date(dateInput);
      }
      
      // Handle Date object
      if (dateInput instanceof Date) {
        return dateInput;
      }
      
      return null;
    } catch (error) {
      console.warn('Date parsing failed:', error);
      return null;
    }
  };

  // Format date for display with proper error handling
  const formatDate = (dateInput: any): string => {
    const date = parseDateSafely(dateInput);
    if (!date || isNaN(date.getTime())) {
      return 'Date not available';
    }
    
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'UTC',
      timeZoneName: 'short'
    });
  };

  // Format timestamp for display
  const formatTimestamp = (timestamp: string) => {
    try {
      const date = parseDateSafely(timestamp);
      if (!date) return '';
      
      return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        timeZone: 'UTC',
        timeZoneName: 'short'
      });
    } catch {
      return '';
    }
  };

  // Get connection status message
  const getConnectionStatusMessage = (state: string): string => {
    switch (state) {
      case 'registered':
        return 'API key registered. Awaiting OTEL connection…';
      case 'connected':
        return 'Connection established. Logs received.';
      case 'processing':
        return 'Processing traces…';
      case 'ready':
        return 'Processing complete. Send more logs or run analysis.';
      case 'error':
        return 'Connection error occurred.';
      default:
        return 'Connection status unknown.';
    }
  };

  // Start polling for connection status (behavioral tests)
  const startConnectionStatusPolling = useCallback(() => {
    // Clear any existing interval
    if (connectionStatusPolling) {
      clearInterval(connectionStatusPolling);
    }

    const interval = setInterval(async () => {
      try {
        // Try to get connection status from /tests/current first (includes connection_status)
        const currentTestData = await dashboardAPI.getCurrentTest();
        if (currentTestData.connection_status) {
          setConnectionStatus(currentTestData.connection_status);
          
          // Stop polling if state is ready or error
          if (currentTestData.connection_status.state === 'ready' || 
              currentTestData.connection_status.state === 'error') {
            clearInterval(interval);
            setConnectionStatusPolling(null);
          }
          return;
        }

        // Fallback to dedicated connection status endpoint
        const connStatus = await dashboardAPI.getConnectionStatus();
        if (connStatus) {
          setConnectionStatus(connStatus);
          
          // Stop polling if state is ready or error
          if (connStatus.state === 'ready' || connStatus.state === 'error') {
            clearInterval(interval);
            setConnectionStatusPolling(null);
          }
        }
      } catch (error) {
        console.error('Error polling connection status:', error);
        // Continue polling on error
      }
    }, 5000); // Poll every 5 seconds

    setConnectionStatusPolling(interval);
  }, [connectionStatusPolling]);

  // Enhanced customer-friendly error message formatting
  const formatErrorMessage = (errorMessage: string | null): string => {
    if (!errorMessage) return '';
    
    // Map technical backend errors to customer-friendly messages
    const errorMap: { [key: string]: string } = {
      'timeout': 'The security test is taking longer than expected. This can happen with complex agents. Please wait a bit more or try again.',
      'connection_error': 'We\'re having trouble connecting to our testing servers. Please check your internet connection and try again.',
      'internal_error': 'Our testing system encountered an unexpected issue. Our engineering team has been automatically notified.',
      'agent_not_found': 'We couldn\'t locate your agent. Please ensure your agent is properly registered and try again.',
      'invalid_configuration': 'There seems to be an issue with your test configuration. Please review your settings and try again.',
      'resource_exhausted': 'Our testing servers are currently at capacity. Please try again in a few minutes.',
      'authentication_failed': 'We couldn\'t verify your credentials. Please log out and log back in, then try again.',
      'memory_error': 'The test requires more resources than currently available. Please try again later.',
      'network_error': 'Network connectivity issues detected. Please check your connection and try again.',
      'permission_denied': 'Access denied. Please contact support if you believe this is an error.',
      'file_not_found': 'Required test files are missing. Please ensure all necessary files are uploaded.',
      'validation_error': 'The test data doesn\'t meet our requirements. Please check your input and try again.',
    };
    
    // Check for known error patterns
    const lowerCaseError = errorMessage.toLowerCase();
    for (const [key, friendlyMessage] of Object.entries(errorMap)) {
      if (lowerCaseError.includes(key)) {
        return friendlyMessage;
      }
    }
    
    // Default customer-friendly message for unknown errors
    return 'We encountered an unexpected issue while running your security test. Our support team has been notified and will investigate this promptly.';
  };

  // Fetch user data and current test
  useEffect(() => {
    const initializeDashboard = async () => {
      try {
        const storedUser = localStorage.getItem('user');
        const token = getAuthToken();

        if (storedUser) {
          const userData = JSON.parse(storedUser);
          setUserState(userData);
          setUser(userData);
        } else {
          router.push('/auth/login');
          return;
        }

        if (!token) {
          router.push('/auth/login');
          return;
        }

        // Fetch current test
        const currentTestData = await dashboardAPI.getCurrentTest();

        if (currentTestData.testId) {
          // Validate test exists before using it
          try {
            const statusData = await dashboardAPI.getTestStatus(currentTestData.testId);
            if (!statusData) {
              // Test doesn't exist (404) - clear state and skip
              console.warn(`Test ${currentTestData.testId} from getCurrentTest() doesn't exist - clearing state`);
              setCurrentTestId(null);
              setCurrentTestStatus(null);
              setCurrentTestDetails(null);
              setTimerBasedProgress(0);
              setTestStartTime(null);
              setIsPollingActive(false);
              setProgressHistory([]);
            } else {
              // Test exists - proceed with initialization
              setCurrentTestId(currentTestData.testId);
              
              // Handle connection_status from /tests/current response
              if (currentTestData.connection_status) {
                setConnectionStatus(currentTestData.connection_status);
                // Start connection status polling if not in ready/error state
                if (currentTestData.connection_status.state !== 'ready' && 
                    currentTestData.connection_status.state !== 'error') {
                  startConnectionStatusPolling();
                }
              }
              
              // Get test details
              try {
                const testDetails = await dashboardAPI.getTestDetails(currentTestData.testId);
                setCurrentTestDetails(testDetails);
                
                // Check if this is a behavioral test
                if (testDetails.test_type === 'behavioral') {
                  setBehavioralTestId(currentTestData.testId);
                  if (testDetails.connection_status) {
                    setConnectionStatus(testDetails.connection_status);
                  }
                  // Start connection status polling for behavioral tests if not already started
                  if (!connectionStatusPolling && 
                      (!testDetails.connection_status || 
                       (testDetails.connection_status.state !== 'ready' && 
                        testDetails.connection_status.state !== 'error'))) {
                    startConnectionStatusPolling();
                  }
                }
                
                // Set test start time for ETA calculation
                if (testDetails.started_at) {
                  const startTime = parseDateSafely(testDetails.started_at);
                  if (startTime) {
                    setTestStartTime(startTime);
                  }
                }
              } catch (error) {
                console.error('Error fetching test details:', error);
              }
              
              // Only show status and start polling if test is running or pending
              if (statusData.status === 'running' || statusData.status === 'pending') {
                updateTestStatus(statusData);
                // Immediately show stop button for running tests
                if (statusData.status === 'running') {
                  setShowStopButton(true);
                }
                setIsPollingActive(true);
                setProgressHistory([parseProgressPercentage(statusData.progress || '0%')]);
                startPolling(currentTestData.testId);
              } else {
                // Test is completed or failed - clear ALL state
                setCurrentTestId(null);
                setCurrentTestStatus(null);
                setCurrentTestDetails(null);
                setTimerBasedProgress(0);
                setTestStartTime(null);
                setIsPollingActive(false);
                setProgressHistory([]);
                // Clear any polling intervals
                if (pollingInterval) {
                  clearInterval(pollingInterval);
                  setPollingInterval(null);
                }
                if (progressTimerRef.current) {
                  clearInterval(progressTimerRef.current);
                  progressTimerRef.current = null;
                }
              }
            }
          } catch (error) {
            console.error('Error validating test from getCurrentTest():', error);
            // On error, clear the test state
            setCurrentTestId(null);
            setCurrentTestStatus(null);
            setCurrentTestDetails(null);
            setTimerBasedProgress(0);
            setTestStartTime(null);
            setIsPollingActive(false);
            setProgressHistory([]);
          }
        }

        // Check for behavioral test from localStorage (set during test creation)
        const storedBehavioralTestId = localStorage.getItem('behavioral_test_id');
        const storedConnectionStatus = localStorage.getItem('behavioral_connection_status');
        if (storedBehavioralTestId && storedBehavioralTestId !== currentTestData.testId) {
          setBehavioralTestId(storedBehavioralTestId);
          if (storedConnectionStatus) {
            try {
              setConnectionStatus(JSON.parse(storedConnectionStatus));
            } catch (e) {
              console.error('Error parsing connection status:', e);
            }
          }
          startConnectionStatusPolling();
        }

        // Check for quick test from localStorage
        const storedQuickTestInfo = localStorage.getItem('quick_test_info');
        if (storedQuickTestInfo) {
          try {
            const quickInfo = JSON.parse(storedQuickTestInfo);
            setQuickTestInfo(quickInfo);
            setCurrentTestId(quickInfo.testId);
            
            // Set test status to "running" for quick test
            setCurrentTestStatus({
              status: 'running',
              progress: '0%',
              test_type: 'version'
            });
            
            // Show stop button for running quick test
            setShowStopButton(true);
            
            // Set test start time for progress tracking
            setTestStartTime(new Date(quickInfo.startTime));
            setIsPollingActive(true);
            setProgressHistory([0]);
            
            // Start polling for quick test (but we'll control the UI display)
            startPolling(quickInfo.testId);
          } catch (e) {
            console.error('Error parsing quick test info:', e);
            localStorage.removeItem('quick_test_info');
          }
        }

        // Fetch all recent tests with complete details
        try {
          const testsWithDetails = await dashboardAPI.fetchTestsWithDetails();
          
          // Check if we have running tests but no current test ID (and no quick test)
          if (!storedQuickTestInfo) {
            const runningTests = testsWithDetails.filter((test: RecentTest) => test.status === 'running' || test.status === 'pending');
            if (runningTests.length > 0 && !currentTestData.testId) {
              const firstRunningTest = runningTests[0];
              setCurrentTestId(firstRunningTest._id);
              
              // Get status for this running test
              try {
                const statusData = await dashboardAPI.getTestStatus(firstRunningTest._id);
                if (statusData) {
                  // Only show status and start polling if test is actually running or pending
                  if (statusData.status === 'running' || statusData.status === 'pending') {
                    updateTestStatus(statusData);
                    // Immediately show stop button for running tests
                    if (statusData.status === 'running') {
                      setShowStopButton(true);
                    }
                    setIsPollingActive(true);
                    setProgressHistory([parseProgressPercentage(statusData.progress || '0%')]);
                    startPolling(firstRunningTest._id);
                  } else {
                    // Test is completed or failed - don't show it
                    setCurrentTestId(null);
                    setCurrentTestStatus(null);
                    setTimerBasedProgress(0);
                  }
                } else {
                  // If no status data (404 - test doesn't exist), clear state
                  console.warn(`Test ${firstRunningTest._id} not found - clearing state`);
                  setCurrentTestId(null);
                  setCurrentTestStatus(null);
                  setCurrentTestDetails(null);
                  setTimerBasedProgress(0);
                  setTestStartTime(null);
                  setIsPollingActive(false);
                  setProgressHistory([]);
                }
                
                // Set test start time if available
                if (firstRunningTest.started_at) {
                  const startTime = parseDateSafely(firstRunningTest.started_at);
                  if (startTime) {
                    setTestStartTime(startTime);
                  }
                }
              } catch (error) {
                console.error('Error fetching status for running test:', error);
                // Set status from test data even on error (only if running/pending)
                if (firstRunningTest.status === 'running' || firstRunningTest.status === 'pending') {
                  setCurrentTestStatus({
                    status: firstRunningTest.status || 'pending',
                    progress: firstRunningTest.progress || '0%'
                  });
                  // Immediately show stop button for running tests
                  if (firstRunningTest.status === 'running') {
                    setShowStopButton(true);
                  }
                  setIsPollingActive(true);
                  setProgressHistory([parseProgressPercentage(firstRunningTest.progress || '0%')]);
                  startPolling(firstRunningTest._id);
                } else {
                  // Test is completed or failed - don't show it
                  setCurrentTestId(null);
                  setCurrentTestStatus(null);
                  setTimerBasedProgress(0);
                }
              }
            }
          }
          
          setRecentTests(testsWithDetails);
        } catch (error) {
          console.error('Error fetching recent tests:', error);
          setRecentTests([]);
          setErrorMessage('Failed to load recent tests. Please try again.');
        }

        setLastUpdated(new Date());

      } catch (error) {
        console.error('Error initializing dashboard:', error);
        setErrorMessage('Failed to initialize dashboard. Please refresh the page.');
      } finally {
        setIsLoading(false);
      }
    };

    initializeDashboard();

    return () => {
      if (pollingInterval) {
        clearInterval(pollingInterval);
      }
      if (connectionStatusPolling) {
        clearInterval(connectionStatusPolling);
      }
    };
  }, [router, setUser, startConnectionStatusPolling]);

  // Track elapsed time for quick tests and show results button after 2 minutes (120 seconds)
  useEffect(() => {
    if (!quickTestInfo) {
      setQuickTestElapsedTime(0);
      setShowQuickResultsButton(false);
      return;
    }

    const interval = setInterval(() => {
      const elapsed = Date.now() - quickTestInfo.startTime;
      const elapsedSeconds = Math.floor(elapsed / 1000);
      setQuickTestElapsedTime(elapsedSeconds);

      // Show results button after 2 minutes (120 seconds)
      if (elapsedSeconds >= 120 && !showQuickResultsButton) {
        setShowQuickResultsButton(true);
        // Update status to completed for UI purposes
        if (currentTestStatus) {
          setCurrentTestStatus({
            ...currentTestStatus,
            status: 'completed',
            progress: '100%'
          });
        }
      }
    }, 1000); // Update every second

    return () => clearInterval(interval);
  }, [quickTestInfo, showQuickResultsButton, currentTestStatus]);

  // Timer-based progress disabled - only using backend progress now
  // Keeping this useEffect to clean up any existing timers
  useEffect(() => {
    // Clear any existing timer
    if (progressTimerRef.current) {
      clearInterval(progressTimerRef.current);
      progressTimerRef.current = null;
    }
    // Reset timer-based progress since we're not using it
    setTimerBasedProgress(0);
  }, [currentTestStatus?.status, currentTestId]);

  // Handle quick test results button click
  const handleShowQuickResults = async () => {
    if (!quickTestInfo) return;

    try {
      const token = getAuthToken();
      if (!token) {
        router.push('/auth/login');
        return;
      }

      // Fetch test results
      const response = await fetch(
        `${API_BASE_URL}/tests/${quickTestInfo.testId}?include_results=true`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch test results');
      }

      const resultsData = await response.json();

      // Clear quick test info from localStorage
      localStorage.removeItem('quick_test_info');
      setQuickTestInfo(null);
      setShowQuickResultsButton(false);

      // Navigate to results page
      router.push(`/results/${quickTestInfo.testId}`);
    } catch (error) {
      console.error('Error fetching quick test results:', error);
      setErrorMessage('Failed to load test results. Please try again.');
    }
  };

  // Start polling for test status updates
  const startPolling = (testId: string) => {
    // Clear any existing interval
    if (pollingInterval) {
      clearInterval(pollingInterval);
      setPollingInterval(null);
    }

    // Initialize progress tracking
    (window as any).lastProgressTime = Date.now();
    console.log(`[POLLING] Starting to poll test ${testId}`);
    
    // Track progress in polling loop for validation
    const pollingProgressHistory: number[] = [];

    setIsPollingActive(true);
    
    const interval = setInterval(async () => {
      try {
        setLastUpdated(new Date());
        const statusData = await dashboardAPI.getTestStatus(testId);
        
        if (!statusData) {
          // Test doesn't exist (404) - stop polling and clear all state
          console.warn(`[POLLING] Test ${testId} not found - stopping polling and clearing state`);
          clearInterval(interval);
          setPollingInterval(null);
          setIsPollingActive(false);
          setCurrentTestId(null);
          setCurrentTestStatus(null);
          setCurrentTestDetails(null);
          setTimerBasedProgress(0);
          setTestStartTime(null);
          setProgressHistory([]);
          setShowStopButton(false);
          setEstimatedTimeRemaining('');
          if (progressTimerRef.current) {
            clearInterval(progressTimerRef.current);
            progressTimerRef.current = null;
          }
          return;
        }
        
        // For quick tests, keep showing "running" status for 2 minutes (120 seconds) regardless of backend status
        if (quickTestInfo && testId === quickTestInfo.testId) {
          const elapsed = Date.now() - quickTestInfo.startTime;
          const elapsedSeconds = Math.floor(elapsed / 1000);
          
          // Show running status for first 2 minutes (120 seconds)
          if (elapsedSeconds < 120) {
            // Simulate progress: 0% -> 1% -> 2% -> ... -> 99% over 120 seconds (1% per second)
            const simulatedProgress = Math.min(99, elapsedSeconds);
            updateTestStatus({
              ...statusData,
              status: 'running',
              progress: `${simulatedProgress}%`
            });
            return; // Continue polling
          } else {
            // After 2 minutes, show completed status
            if (!showQuickResultsButton) {
              setShowQuickResultsButton(true);
            }
            updateTestStatus({
              ...statusData,
              status: 'completed',
              progress: '100%'
            });
            // Don't stop polling yet - let the user click the button
            return;
          }
        }

        // Check if progress is stuck at 0% for too long (more than 30 seconds)
        // BUT: Skip this check for behavioral tests - they stay at 0% until completion
        const isBehavioral = statusData.test_type === 'behavioral';
        const currentProgress = parseProgressPercentage(statusData.progress);
        
        // Track progress history for validation (only for running tests with progress > 0)
        if (statusData.status === 'running' && currentProgress > 0) {
          pollingProgressHistory.push(currentProgress);
          // Keep only last 10 progress points
          if (pollingProgressHistory.length > 10) {
            pollingProgressHistory.shift();
          }
        }
        
        if (!isBehavioral && currentProgress === 0 && statusData.status === 'running') {
          const now = Date.now();
          const lastProgressTime = (window as any).lastProgressTime || now;
          const timeSinceLastProgress = (now - lastProgressTime) / 1000; // seconds
          
          if (timeSinceLastProgress > 30) {
            console.warn(`[STUCK] Test ${testId} has been at 0% for ${timeSinceLastProgress.toFixed(0)} seconds`);
            console.warn('[STUCK] This might indicate the backend is not processing the test');
            // Try to fetch test details to see what's happening
            try {
              const testDetails = await dashboardAPI.getTestDetails(testId);
              console.warn('[STUCK] Test details:', {
                status: testDetails.status,
                progress: testDetails.progress,
                started_at: testDetails.started_at,
                created_at: testDetails.created_at,
                error_message: testDetails.error_message
              });
            } catch (e) {
              console.error('[STUCK] Failed to fetch test details:', e);
            }
          }
        } else if (currentProgress > 0) {
          // Progress has moved, update the timestamp
          (window as any).lastProgressTime = Date.now();
        } else if (isBehavioral && statusData.status === 'running') {
          // For behavioral tests, 0% progress is expected - log it but don't warn
          console.log(`[BEHAVIORAL] Test ${testId} is running (progress stays at 0% until completion)`);
        }
        
        updateTestStatus(statusData);

        // Handle connection_status for behavioral tests
        if (statusData.connection_status) {
          setConnectionStatus(statusData.connection_status);
        }

        // VALIDATION: Before accepting "failed" status, check if progress is still increasing
        // If progress is increasing (even slowly), don't accept "failed" - continue polling
        let shouldAcceptFailed = true;
        if (statusData.status === 'failed') {
          const currentProgress = parseProgressPercentage(statusData.progress);
          
          // Check if progress has been increasing recently (using polling history)
          if (pollingProgressHistory.length >= 2) {
            const recentHistory = pollingProgressHistory.slice(-5); // Last 5 progress points
            const isProgressIncreasing = recentHistory.some((prev, idx) => {
              if (idx === 0) return false;
              return prev > recentHistory[idx - 1];
            });
            
            // If progress is increasing, don't accept failed status
            if (isProgressIncreasing) {
              console.warn(`[VALIDATION] Backend marked test ${testId} as failed, but progress is still increasing. Continuing to poll...`);
              console.warn(`[VALIDATION] Progress history:`, recentHistory);
              console.warn(`[VALIDATION] Current progress: ${currentProgress}%`);
              shouldAcceptFailed = false;
            }
          }
          
          // Check if error message indicates timeout vs actual failure
          const errorMsg = statusData.error_message || '';
          const isTimeoutError = errorMsg.toLowerCase().includes('timeout') || 
                                 errorMsg.toLowerCase().includes('timed out') ||
                                 errorMsg.toLowerCase().includes('taking longer');
          
          // If it's a timeout error and progress is > 0, continue polling
          if (isTimeoutError && currentProgress > 0 && !isBehavioral) {
            console.warn(`[VALIDATION] Backend timeout for test ${testId}, but progress is ${currentProgress}%. Continuing to poll...`);
            shouldAcceptFailed = false;
          }
          
          // If test has been running less than 14 minutes and progress > 0, continue polling
          if (testStartTime && currentProgress > 0 && !isBehavioral) {
            const elapsedSeconds = Math.floor((Date.now() - testStartTime.getTime()) / 1000);
            if (elapsedSeconds < 840) { // Less than 14 minutes
              console.warn(`[VALIDATION] Test ${testId} marked as failed after ${elapsedSeconds}s, but progress is ${currentProgress}%. Continuing to poll...`);
              shouldAcceptFailed = false;
            }
          }
          
          // If we shouldn't accept failed, update status back to running and continue polling
          if (!shouldAcceptFailed) {
            console.warn(`[VALIDATION] Ignoring failed status for test ${testId} - continuing to poll`);
            updateTestStatus({
              ...statusData,
              status: 'running' // Override failed status
            });
            return; // Continue polling, don't stop
          }
        }

        // Stop polling if test is completed or failed (but not for quick tests - we handle them separately)
        // Only accept failed if validation passed
        if (!quickTestInfo && (statusData.status === 'completed' || (statusData.status === 'failed' && shouldAcceptFailed))) {
          console.log(`[POLLING] Test ${testId} finished with status: ${statusData.status}`);
          
          // Clear progress timer if still running
          if (progressTimerRef.current) {
            clearInterval(progressTimerRef.current);
            progressTimerRef.current = null;
          }
          
          // Clear all test state
          setTimerBasedProgress(statusData.status === 'completed' ? 100 : 0);
          setTestStartTime(null);
          setProgressHistory([]);
          
          // VALIDATION: Check if completed test actually has results
          if (statusData.status === 'completed') {
            // Try to fetch full test details to verify results exist
            try {
              const testDetails = await dashboardAPI.getTestDetails(testId);
              console.log(`[VALIDATION] Test ${testId} details:`, {
                has_result: !!testDetails.result,
                status: testDetails.status,
                progress: testDetails.progress,
                created_at: testDetails.created_at,
                completed_at: testDetails.completed_at,
                started_at: testDetails.started_at
              });
              
              // Check if test completed too quickly (less than 2 seconds = suspicious)
              if (testDetails.created_at && testDetails.completed_at) {
                const createdTime = new Date(testDetails.created_at).getTime();
                const completedTime = new Date(testDetails.completed_at).getTime();
                const duration = (completedTime - createdTime) / 1000; // seconds
                
                console.log(`[TIMING] Test ${testId} duration: ${duration} seconds`);
                
                if (duration < 2 && !testDetails.result) {
                  console.error(`[CRITICAL ERROR] Test ${testId} completed in ${duration} seconds without results!`);
                  console.error('This indicates the backend is not actually running the test.');
                  setErrorMessage(`Test completed instantly (${duration.toFixed(1)}s) without results. Backend issue detected. Test ID: ${testId.substring(0, 8)}...`);
                }
              }
              
              const isBehavioral = testDetails.test_type === 'behavioral';
              const hasResultField = 'result' in testDetails;
              const resultValue = testDetails.result;
              const timeSinceCompletion = testDetails.completed_at 
                ? (Date.now() - new Date(testDetails.completed_at).getTime()) / 1000 
                : null;
              
              // If result field exists, consider it as having results (even if empty/null)
              // The backend says it's there, so we should display it
              if (!hasResultField && !testDetails.has_results) {
                console.error(`[CRITICAL ERROR] Test ${testId} is marked completed but has NO RESULT FIELD!`);
                console.error('Test details:', {
                  test_type: testDetails.test_type,
                  is_behavioral: isBehavioral,
                  status: testDetails.status,
                  completed_at: testDetails.completed_at,
                  time_since_completion_seconds: timeSinceCompletion,
                  error_message: testDetails.error_message,
                  has_result_field: hasResultField
                });
                
                // For behavioral tests, give it a moment - results might still be processing
                if (isBehavioral && timeSinceCompletion && timeSinceCompletion < 10) {
                  console.warn(`[BEHAVIORAL] Results might still be processing. Waiting...`);
                  // Don't show error yet, might be processing
                } else {
                  console.error('This is a backend issue. The test completed without result field.');
                  // Set error message to inform user
                  setErrorMessage(
                    `Test completed without result field. ${isBehavioral ? 'Behavioral analysis' : 'Test'} may have failed. ` +
                    `Check backend logs for test ID: ${testId.substring(0, 8)}...`
                  );
                }
              } else if (hasResultField) {
                // Result field exists - log what we got
                console.log(`[RESULTS] Test ${testId} has result field:`, {
                  result_type: typeof resultValue,
                  result_is_null: resultValue === null,
                  result_is_empty: resultValue && typeof resultValue === 'object' && Object.keys(resultValue).length === 0,
                  result_keys: resultValue && typeof resultValue === 'object' ? Object.keys(resultValue) : 'N/A'
                });
                
                // If result is empty object or null, it's still a result field - backend says it's there
                if (resultValue === null || (resultValue && typeof resultValue === 'object' && Object.keys(resultValue).length === 0)) {
                  console.warn(`[WARNING] Test ${testId} result field exists but is ${resultValue === null ? 'null' : 'empty'}`);
                }
              }
            } catch (error) {
              console.error(`[ERROR] Failed to validate test ${testId} results:`, error);
            }
          }
          
          clearInterval(interval);
          setPollingInterval(null);
          setIsPollingActive(false);
          
          // Stop connection status polling if behavioral test is done
          if (connectionStatusPolling) {
            clearInterval(connectionStatusPolling);
            setConnectionStatusPolling(null);
          }
          
          // Refresh recent tests to include the completed test
          try {
            const testsWithDetails = await dashboardAPI.fetchTestsWithDetails();
            setRecentTests(testsWithDetails);
          } catch (error) {
            console.error('Error refreshing recent tests:', error);
          }
        }
      } catch (error) {
        console.error('Error polling test status:', error);
        // Don't stop polling on error - just log it and continue
        // This prevents network hiccups from stopping the test display
        console.warn('Continuing to poll despite error...');
      }
    }, 12_000); // Poll every 12 seconds (5 requests per minute - optimized)

    setPollingInterval(interval);
  };

  // Update test status with new data and progress tracking
  const updateTestStatus = (statusData: TestStatus) => {
    // When status becomes completed, clear timer
    if (statusData.status === 'completed') {
      if (progressTimerRef.current) {
        clearInterval(progressTimerRef.current);
        progressTimerRef.current = null;
      }
    }

    // Log progress updates for debugging
    if (statusData.status === 'running' && statusData.progress) {
      const progressNum = parseProgressPercentage(statusData.progress);
      console.log(`[PROGRESS UPDATE] Status: ${statusData.status}, Progress: ${statusData.progress} (${progressNum}%)`);
    }

    setCurrentTestStatus(statusData);

    // Track progress history for better time estimation
    const currentProgress = parseProgressPercentage(statusData.progress);
    
    if (statusData.status === 'running' && currentProgress > 0) {
      setProgressHistory(prev => {
        const newHistory = [...prev, currentProgress];
        return newHistory.slice(-10); // Keep last 10 progress points
      });
    }

      // Update real-time logs
      if (statusData.progress_messages) {
        const formattedLogs = formatProgressMessages(statusData.progress_messages);
        setRealTimeLogs(formattedLogs.slice(-8)); // Get last 8 messages
    }
    
    // Update estimated time remaining for running tests
    if (statusData.status === 'running') {
            const timeRemaining = calculateTimeRemaining(
              statusData.status, 
        currentProgress, 
        testStartTime
            );
            setEstimatedTimeRemaining(timeRemaining);
          }

    // Handle different status states
    if (statusData.status === 'failed' && statusData.error_message) {
      setShowStopButton(false);
      setEstimatedTimeRemaining('Test Failed');
      setIsProgressAnimating(false);
      // Clear timer on failure
      if (progressTimerRef.current) {
        clearInterval(progressTimerRef.current);
        progressTimerRef.current = null;
      }
    } else if (statusData.status === 'completed') {
      setEstimatedTimeRemaining('Completed Successfully');
      setShowStopButton(false);
      setIsProgressAnimating(false);
    } else if (statusData.status === 'pending') {
      setEstimatedTimeRemaining('Waiting to start...');
      setShowStopButton(false);
      setIsProgressAnimating(false);
      // Reset timer progress for pending tests
      setTimerBasedProgress(0);
    } else if (statusData.status === 'running') {
      setShowStopButton(true);
      setIsProgressAnimating(true);
    }
  };

  // Auto-refresh for recent tests
  useEffect(() => {
    const token = getAuthToken();
    if (!token) return;

    // Refresh recent tests every 30 seconds
    const recentTestsInterval = setInterval(async () => {
      try {
        const testsWithDetails = await dashboardAPI.fetchTestsWithDetails();
        setRecentTests(testsWithDetails);
        setLastUpdated(new Date());
      } catch (error) {
        console.error('Error refreshing recent tests:', error);
      }
    }, 30000); // Every 30 seconds

    return () => {
      clearInterval(recentTestsInterval);
    };
  }, []);

  // Manual refresh function
  const handleManualRefresh = async () => {
    const token = getAuthToken();
    if (!token) return;
    
    setIsManualRefreshing(true);
    setErrorMessage('');
    try {
      // Refresh recent tests with complete details
      const testsWithDetails = await dashboardAPI.fetchTestsWithDetails();
      setRecentTests(testsWithDetails);
      
      // Refresh current test status if exists
      if (currentTestId) {
        const statusData = await dashboardAPI.getTestStatus(currentTestId);
        updateTestStatus(statusData);
      }
      
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Error manual refresh:', error);
      setErrorMessage('Failed to refresh data. Please try again.');
    } finally {
      setIsManualRefreshing(false);
    }
  };

  // Stop test function
  const handleStopTest = async () => {
    if (!currentTestId) return;
    
    try {
      setErrorMessage('');
      
      // Call backend to stop the evaluation
      console.log(`Stopping evaluation for test_id: ${currentTestId}`);
      const result = await dashboardAPI.stopEvaluation(currentTestId);
      console.log('Stop evaluation response:', result);
      
      // Show success message to user
      alert('Test cancellation has been requested. Please wait a few minutes for the evaluation to completely stop before starting a new test.');
      
      // Stop polling
      if (pollingInterval) {
        clearInterval(pollingInterval);
        setPollingInterval(null);
        setIsPollingActive(false);
      }
      
      // Stop progress timer
      if (progressTimerRef.current) {
        clearInterval(progressTimerRef.current);
        progressTimerRef.current = null;
      }
      
      // Stop connection status polling if behavioral test
      if (connectionStatusPolling) {
        clearInterval(connectionStatusPolling);
        setConnectionStatusPolling(null);
      }
      
      // Update status to show test was stopped
      setCurrentTestStatus(prev => prev ? { ...prev, status: 'failed', error_message: 'Test stopped by user' } : null);
      setShowStopButton(false);
      setEstimatedTimeRemaining('Test Stopped');
      setIsProgressAnimating(false);
      setTimerBasedProgress(0);
      setTestStartTime(null);
      setProgressHistory([]);
      
      // Clear current test ID and details after a short delay to allow UI update
      setTimeout(() => {
        setCurrentTestId(null);
        setCurrentTestDetails(null);
      }, 1000);
      
      // Refresh recent tests to show updated status
      const testsWithDetails = await dashboardAPI.fetchTestsWithDetails();
      setRecentTests(testsWithDetails);
      
    } catch (error: any) {
      console.error('Error stopping test:', error);
      setErrorMessage(error.message || 'Failed to stop test. Please try again.');
    }
  };

  // Toggle test details expansion
  const toggleTestDetails = async (testId: string) => {
    const token = getAuthToken();
    if (!token) return;

    if (expandedTestId === testId) {
      setExpandedTestId(null);
    } else {
      setExpandedTestId(testId);
      
      // Fetch test details if not already expanded
      try {
        const testDetails = await dashboardAPI.getTestDetails(testId);
        
        // Update the test in recentTests with ALL details including dates
        setRecentTests(prev => prev.map(test => 
          test._id === testId 
            ? { 
                ...test, 
                ...testDetails,
                // Ensure date fields are properly updated
                created_at: testDetails.created_at || test.created_at,
                updated_at: testDetails.updated_at || test.updated_at,
                started_at: testDetails.started_at || test.started_at,
                completed_at: testDetails.completed_at || test.completed_at,
                progress_messages: testDetails.progress_messages || test.progress_messages
              }
            : test
        ));
      } catch (error) {
        console.error('Error fetching test details:', error);
      }
    }
  };

  // Get status badge color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-400';
      case 'running': return 'text-blue-400';
      case 'failed': return 'text-red-400';
      case 'pending': return 'text-yellow-400';
      default: return 'text-gray-400';
    }
  };

  // Get status icon
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return faCheckCircle;
      case 'running': return faSpinner;
      case 'failed': return faTimes;
      case 'pending': return faHourglassHalf;
      default: return faCircle;
    }
  };

  // Get log level icon and color
  const getLogLevelIcon = (level: string = 'info') => {
    switch (level) {
      case 'warning': return { icon: faExclamationTriangle, color: 'text-yellow-400' };
      case 'error': return { icon: faTimes, color: 'text-red-400' };
      case 'success': return { icon: faCheckCircle, color: 'text-green-400' };
      default: return { icon: faInfoCircle, color: 'text-blue-400' };
    }
  };

  // Refresh indicator component
  const RefreshIndicator = () => (
    <div className="flex items-center text-xs text-gray-500 mt-1">
      {isPollingActive ? (
        <>
          <FontAwesomeIcon icon={faSpinner} spin className="mr-1 text-purple-400" />
          <span>Live updating</span>
        </>
      ) : lastUpdated ? (
        <span>Updated {formatRelativeTime(lastUpdated)}</span>
      ) : null}
    </div>
  );

  // Helper function to format relative time
  const formatRelativeTime = (date: Date) => {
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) return 'just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return `${Math.floor(diffInSeconds / 86400)}d ago`;
  };

  // Enhanced Circular Progress Component with realistic animations
  const CircularProgress = ({ progress, status }: { progress: number; status: string }) => {
    const radius = 45;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (progress / 100) * circumference;
    const isFailed = status === 'failed';
    const isCompleted = status === 'completed';
    const isRunning = status === 'running';
    const isPending = status === 'pending';

    return (
      <div className="relative w-28 h-28 sm:w-32 sm:h-32 md:w-36 md:h-36">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
          {/* Background circle with gradient */}
          <defs>
            <linearGradient id="bgGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#374151" />
              <stop offset="100%" stopColor="#1f2937" />
            </linearGradient>
            <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#8b5cf6" />
              <stop offset="50%" stopColor="#a855f7" />
              <stop offset="100%" stopColor="#c084fc" />
            </linearGradient>
            <linearGradient id="successGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#34d399" />
            </linearGradient>
            <linearGradient id="errorGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="100%" stopColor="#f87171" />
            </linearGradient>
          </defs>
          
          {/* Background circle */}
          <circle
            cx="50"
            cy="50"
            r={radius}
            stroke="url(#bgGradient)"
            strokeWidth="6"
            fill="transparent"
            opacity="0.3"
          />
          
          {/* Progress circle with enhanced styling */}
          <circle
            cx="50"
            cy="50"
            r={radius}
            stroke={isFailed ? "url(#errorGradient)" : isCompleted ? "url(#successGradient)" : "url(#progressGradient)"}
            strokeWidth="6"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className={`transition-all duration-1000 ease-out ${
              isRunning ? 'drop-shadow-lg' : ''
            }`}
            strokeLinecap="round"
            style={{
              filter: isRunning ? 'drop-shadow(0 0 8px rgba(139, 92, 246, 0.5))' : 'none'
            }}
          />
          
          {/* Animated progress trail for running tests */}
          {isRunning && progress > 0 && (
            <circle
              cx="50"
              cy="50"
              r={radius}
              stroke="url(#progressGradient)"
              strokeWidth="2"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={circumference - ((progress + 5) / 100) * circumference}
              className="opacity-30 animate-pulse"
              strokeLinecap="round"
            />
          )}
        </svg>
        
        {/* Animated rings for different states */}
        {isRunning && (
          <>
            <div className="absolute inset-2 rounded-full border border-purple-400/30 animate-ping" />
            <div className="absolute inset-4 rounded-full border border-purple-300/20 animate-ping animation-delay-200" />
          </>
        )}
        
        {isPending && (
          <div className="absolute inset-2 rounded-full border border-yellow-400/50 animate-pulse" />
        )}
        
        {/* Center content with enhanced styling */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="relative">
            <span className={`text-xl sm:text-2xl md:text-3xl font-bold transition-colors duration-500 ${
              isFailed ? 'text-red-400' : 
              isCompleted ? 'text-green-400' : 
              isRunning ? 'text-purple-300' :
              'text-gray-400'
            }`}>
              {progress}%
          </span>
            {isRunning && (
              <div className="absolute -top-1 -right-1 w-2 h-2 bg-purple-400 rounded-full animate-ping" />
            )}
        </div>
          <span className={`text-[10px] sm:text-xs font-medium mt-1 transition-colors duration-500 ${
            isFailed ? 'text-red-300' : 
            isCompleted ? 'text-green-300' : 
            isRunning ? 'text-purple-200' :
            'text-gray-400'
          }`}>
            {status === 'running' ? 'IN PROGRESS' :
             status === 'completed' ? 'COMPLETED' :
             status === 'failed' ? 'FAILED' :
             status === 'pending' ? 'PENDING' : 'PROCESSING'}
          </span>
      </div>
      </div>
    );
  };

  // Enhanced Progress Bar with realistic animations
  const AnimatedProgressBar = ({ progress, status }: { progress: number; status: string }) => {
    const isFailed = status === 'failed';
    const isCompleted = status === 'completed';
    const isRunning = status === 'running';
    
            return (
      <div className="relative w-full h-4 bg-gray-800/50 rounded-full overflow-hidden border border-gray-700/50">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-r from-gray-800 to-gray-700 rounded-full" />
        
        {/* Progress fill with enhanced styling */}
        <div 
          className={`h-full rounded-full transition-all duration-2000 ease-out relative overflow-hidden ${
            isFailed ? 'bg-gradient-to-r from-red-500 to-red-600' : 
            isCompleted ? 'bg-gradient-to-r from-green-500 to-green-600' : 
            'bg-gradient-to-r from-purple-500 via-purple-600 to-blue-500'
          }`}
          style={{ width: `${progress}%` }}
        >
          {/* Animated shimmer effect for running tests */}
          {isRunning && (
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
          )}
          
          {/* Glow effect for running tests */}
          {isRunning && (
            <div className="absolute inset-0 bg-gradient-to-r from-purple-400/30 to-blue-400/30 animate-pulse" />
          )}
              </div>
        
        
        {/* Animated dots for running state */}
        {isRunning && progress > 0 && (
          <div className="absolute top-1/2 transform -translate-y-1/2 right-2 flex space-x-1">
            <div className="w-1 h-1 bg-white/60 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
            <div className="w-1 h-1 bg-white/60 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
            <div className="w-1 h-1 bg-white/60 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
      )}
    </div>
  );
  };


  // Render test details when expanded
  const renderTestDetails = (test: RecentTest) => {
    if (expandedTestId !== test._id) return null;

    const progressMessages = formatProgressMessages(test.progress_messages || []);
    const customerFriendlyError = test.error_message ? formatErrorMessage(test.error_message) : '';
    
    return (
      <div className="mt-3 p-3 bg-gray-800/50 rounded-lg slide-in">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <h4 className="text-sm font-medium text-gray-300 mb-2">Test Information</h4>
            <div className="space-y-1 text-xs">
              <p><span className="text-gray-400">Test ID:</span> {test._id}</p>
              <p><span className="text-gray-400">Type:</span> {test.test_type}</p>
              <p><span className="text-gray-400">Created:</span> {formatDate(test.created_at)}</p>
            </div>
          </div>
          
          <div>
            <h4 className="text-sm font-medium text-gray-300 mb-2">Status Details</h4>
            <div className="space-y-1 text-xs">
              <p><span className="text-gray-400">Status:</span> <span className={getStatusColor(test.status)}>{test.status}</span></p>
              <p><span className="text-gray-400">Last Updated:</span> {formatDate(test.updated_at)}</p>
              {test.github_url && (
                <p>
                  <span className="text-gray-400">GitHub:</span> 
                  <a href={test.github_url} target="_blank" rel="noopener noreferrer" className="text-purple-400 hover:text-purple-300 ml-1">
                    View Repository <FontAwesomeIcon icon={faExternalLinkAlt} className="text-xs" />
                  </a>
                </p>
              )}
            </div>
          </div>
        </div>
        
        {/* Customer-friendly error message */}
        {customerFriendlyError && (
          <div className="mb-4 p-3 bg-red-900/20 rounded border border-red-800/50">
            <div className="flex items-start">
              <FontAwesomeIcon icon={faExclamationTriangle} className="text-red-400 mr-2 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <h4 className="text-sm font-medium text-red-300 mb-1">We encountered an issue</h4>
                <p className="text-xs text-red-200">{customerFriendlyError}</p>
                <div className="mt-2">
                  <Link href="/help">
                    <button className="cursor-pointer bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-xs font-medium transition flex items-center">
                      <FontAwesomeIcon icon={faCommentDots} className="mr-1 text-xs" />
                      Get Help
              </button>
                  </Link>
            </div>
              </div>
            </div>
          </div>
        )}
        
        {progressMessages.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-gray-300 mb-2">Progress Logs</h4>
            <div className="max-h-32 overflow-y-auto text-xs space-y-1">
              {progressMessages.map((log, index) => {
                const { icon, color } = getLogLevelIcon(log.level);
                return (
                  <div key={index} className="text-gray-400 font-mono flex items-start">
                    <FontAwesomeIcon icon={icon} className={`${color} mr-2 text-xs mt-0.5 flex-shrink-0`} />
                    <span className="text-gray-400 text-xs mr-2 flex-shrink-0">{formatTimestamp(log.timestamp)}</span>
                    <span className="flex-1 truncate">{log.message}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        
        {test.status === 'completed' && (
          <div className="mt-4 flex justify-end">
            <Link href={`/results/${test._id}`}>
              <button className="cursor-pointer bg-purple-600 hover:bg-purple-700 text-white px-3 py-1.5 rounded-lg text-xs font-medium transition flex items-center">
                <FontAwesomeIcon icon={faEye} className="mr-1 text-xs" />
                View Full Results
              </button>
            </Link>
          </div>
        )}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0f0f17] flex items-center justify-center">
        <div className="text-center">
          <FontAwesomeIcon icon={faSpinner} spin size="2x" className="text-purple-400 mb-4" />
          <p className="text-gray-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <AuthLayout user={user}>
      <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8 py-4 sm:py-6 lg:py-8 pt-16">
        {/* Error message display */}
        {errorMessage && (
          <div className="mb-4 p-3 bg-red-900/30 border border-red-700/50 rounded-lg">
            <div className="flex items-center">
              <FontAwesomeIcon icon={faExclamationTriangle} className="text-red-400 mr-2" />
              <p className="text-red-200 text-sm">{errorMessage}</p>
              <button 
                onClick={() => setErrorMessage('')} 
                className="ml-auto text-red-300 hover:text-red-100"
              >
                <FontAwesomeIcon icon={faTimes} />
              </button>
            </div>
          </div>
        )}

        {/* Connection Status Banner (for Behavioral Tests) */}
        {connectionStatus && (
          <div className={`mb-4 p-4 rounded-lg border ${
            connectionStatus.state === 'ready' ? 'bg-green-900/30 border-green-700/50' :
            connectionStatus.state === 'error' ? 'bg-red-900/30 border-red-700/50' :
            connectionStatus.state === 'processing' ? 'bg-blue-900/30 border-blue-700/50' :
            connectionStatus.state === 'connected' ? 'bg-purple-900/30 border-purple-700/50' :
            'bg-yellow-900/30 border-yellow-700/50'
          }`}>
            <div className="flex items-start justify-between">
              <div className="flex items-start flex-1">
                <FontAwesomeIcon 
                  icon={
                    connectionStatus.state === 'ready' ? faCheckCircle :
                    connectionStatus.state === 'error' ? faExclamationTriangle :
                    connectionStatus.state === 'processing' ? faSpinner :
                    faClock
                  }
                  className={`mr-3 mt-0.5 ${
                    connectionStatus.state === 'ready' ? 'text-green-400' :
                    connectionStatus.state === 'error' ? 'text-red-400' :
                    connectionStatus.state === 'processing' ? 'text-blue-400 animate-spin' :
                    'text-yellow-400'
                  }`}
                />
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-white mb-1">
                    Behavioral Analysis Connection Status
                  </h3>
                  <p className="text-sm text-gray-300">
                    {connectionStatus.message || getConnectionStatusMessage(connectionStatus.state)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-6 sm:mb-8">
          <div className="mb-3 sm:mb-0">
            <h1 className="text-xl sm:text-2xl font-bold text-white mb-1 sm:mb-2">Welcome back, {user.firstName}</h1>
            <p className="text-xs sm:text-sm text-gray-400">Here's what's happening with your security tests</p>
            <RefreshIndicator />
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={handleManualRefresh}
              disabled={isManualRefreshing}
              className="p-2 text-gray-400 hover:text-white transition-colors"
              title="Refresh dashboard"
            >
              <FontAwesomeIcon 
                icon={isManualRefreshing ? faSpinner : faRefresh} 
                spin={isManualRefreshing} 
                className={isManualRefreshing ? 'text-purple-400' : ''}
              />
            </button>
            <div className="relative group">
              <div className="w-6 h-6 flex items-center justify-center rounded-full bg-gray-800 border border-purple-500/30 cursor-pointer hover:bg-purple-900/20 transition-all">
                <FontAwesomeIcon icon={faQuestion} className="text-purple-400 text-xs" />
              </div>
              {/* Tooltip */}
              <div className="absolute z-50 left-0 md:left-auto md:right-0 top-full mt-2 hidden group-hover:block w-56 sm:w-64">
                <div className="bg-gray-800/90 backdrop-blur-sm border border-purple-500/20 rounded-lg m-2 p-3 shadow-xl shadow-purple-900/10">
                  <p className="text-xs text-gray-200">
                    <span className="text-purple-400 font-medium">Agent Registration:</span> Register your agent once and run multiple tests without re-uploading files.
                  </p>
                  <div className="absolute -top-1.5 left-3 md:left-auto md:right-3 transform -rotate-45 w-4 h-4 bg-gray-800 border-l border-t border-purple-500/20"></div>
                </div>
              </div>
            </div>
            <Link href="/register-agent" className="flex-1 sm:flex-none">
              <button className="cursor-pointer border border-purple-500 rounded-lg hover:bg-purple-700 text-white px-2 py-1.5 sm:px-4 sm:py-2.5 text-xs sm:text-sm font-medium transition flex items-center justify-center w-full">
                <FontAwesomeIcon icon={faRobot} className="mr-1 sm:mr-2 text-purple-200 text-xs sm:text-sm" />
                <span className="truncate">Register Agent</span>
              </button>
            </Link>
            <Link href="/test" className="flex-1 sm:flex-none">
              <button className="cursor-pointer bg-purple-600 hover:bg-purple-700 text-white px-2 py-1.5 sm:px-4 sm:py-2.5 rounded-lg text-xs sm:text-sm font-medium transition flex items-center justify-center w-full animate-pulse-slow">
                <FontAwesomeIcon icon={faBolt} className="mr-1 sm:mr-2 text-purple-200 text-xs sm:text-sm" />
                <span className="truncate">Run Test</span>
              </button>
            </Link>
          </div>
        </div>

        {/* Enhanced Current Test Status - Show for active tests (running/pending), completed tests, or quick tests with results button */}
        {(() => {
          const shouldShow = currentTestId && currentTestStatus && (
            currentTestStatus.status === 'running' || 
            currentTestStatus.status === 'pending' || 
            currentTestStatus.status === 'completed' ||
            (quickTestInfo && quickTestInfo.testId === currentTestId && showQuickResultsButton)
          );
          if (currentTestId && currentTestStatus) {
            console.log(`[UI] Test Status Section - shouldShow: ${shouldShow}, status: ${currentTestStatus.status}, showStopButton: ${showStopButton}`);
          }
          return shouldShow;
        })() && (
          <div className="glass-card rounded-xl p-4 sm:p-6 shadow-2xl mb-6 sm:mb-8 border border-purple-500/20">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center">
                <FontAwesomeIcon 
                  icon={currentTestStatus?.status === 'running' ? faSpinner : faHourglassHalf} 
                  className={`text-purple-400 mr-3 ${currentTestStatus?.status === 'running' ? 'animate-spin' : ''}`} 
                />
                Current Test Status
              </h2>
              <div className="flex items-center space-x-2">
                <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                  currentTestStatus?.status === 'running' ? 'bg-purple-500/20 text-purple-300' :
                  currentTestStatus?.status === 'completed' ? 'bg-green-500/20 text-green-300' :
                  currentTestStatus?.status === 'failed' ? 'bg-red-500/20 text-red-300' :
                  'bg-yellow-500/20 text-yellow-300'
                }`}>
                  {currentTestStatus?.status?.toUpperCase() || 'PENDING'}
                </div>
              </div>
            </div>

            <div className="flex flex-col lg:flex-row items-center lg:items-start">
              {/* Enhanced Circular Progress - Hide for behavioral tests when running */}
              {!isBehavioralTest || currentTestStatus?.status !== 'running' ? (
                <div className="mb-6 lg:mb-0 lg:mr-8 flex justify-center">
                  <CircularProgress 
                    progress={smoothProgress} 
                    status={currentTestStatus?.status || 'pending'} 
                  />
                </div>
              ) : (
                <div className="mb-6 lg:mb-0 lg:mr-8 flex justify-center">
                  <div className="w-32 h-32 flex items-center justify-center">
                    <FontAwesomeIcon 
                      icon={faSpinner} 
                      spin 
                      size="4x" 
                      className="text-purple-400" 
                    />
                  </div>
                </div>
              )}

              <div className="flex-1 w-full">
                {/* Test Info Header */}
                <div className="mb-6">
                  <div className="flex justify-between items-center mb-3">
                    <div className="flex items-center">
                      <FontAwesomeIcon icon={faShieldAlt} className="text-purple-400 mr-2 text-sm" />
                      <span className="text-sm font-medium text-gray-300">
                        Security Test #{currentTestId.substring(0, 8)}...
                        {isBehavioralTest && (
                          <span className="ml-2 text-xs text-purple-400">(Behavioral Analysis)</span>
                        )}
                      </span>
                    </div>
                    {!isBehavioralTest || currentTestStatus?.status !== 'running' ? (
                      <div className="text-right">
                        <div className="text-lg font-bold text-white">{smoothProgress}%</div>
                        <div className="text-xs text-gray-400">Complete</div>
                      </div>
                    ) : (
                      <div className="text-right">
                        <div className="text-lg font-bold text-white">Processing...</div>
                        <div className="text-xs text-gray-400">Behavioral Analysis</div>
                      </div>
                    )}
                  </div>
                  
                  {/* Enhanced Progress Bar - Hide for behavioral tests when running */}
                  {!isBehavioralTest || currentTestStatus?.status !== 'running' ? (
                    <AnimatedProgressBar 
                      progress={smoothProgress} 
                      status={currentTestStatus?.status || 'pending'} 
                    />
                  ) : (
                    <div className="w-full bg-gray-700 rounded-full h-2.5">
                      <div className="bg-purple-600 h-2.5 rounded-full animate-pulse" style={{ width: '100%' }}></div>
                    </div>
                  )}
                </div>

                {/* Status Details Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div className="bg-gray-800/50 rounded-lg p-3 border border-gray-700/50">
                    <div className="flex items-center mb-2">
                      <FontAwesomeIcon
                        icon={getStatusIcon(currentTestStatus?.status || 'pending')}
                        className={`${getStatusColor(currentTestStatus?.status || 'pending')} mr-2 text-sm ${currentTestStatus?.status === 'running' ? 'animate-spin' : ''}`}
                      />
                      <span className="text-sm font-medium text-gray-200">Status</span>
                    </div>
                    <p className="text-sm text-gray-300 capitalize">
                      {currentTestStatus?.status || 'Waiting to start'}
                    </p>
                  </div>

                  {currentTestStatus?.status === 'running' && estimatedTimeRemaining && (
                    <div className="bg-gray-800/50 rounded-lg p-3 border border-gray-700/50">
                      <div className="flex items-center mb-2">
                        <FontAwesomeIcon icon={faClock} className="text-purple-400 mr-2 text-sm" />
                        <span className="text-sm font-medium text-gray-200">Estimated Time</span>
                      </div>
                      <p className="text-sm text-gray-300">
                        {estimatedTimeRemaining}
                      </p>
                    </div>
                  )}
                </div>

                {/* Real Error Message with Enhanced Styling */}
                {currentTestStatus?.error_message && (
                  <div className="mb-6 p-4 bg-red-900/20 border border-red-700/50 rounded-lg">
                    <div className="flex items-start">
                      <FontAwesomeIcon icon={faExclamationCircle} className="text-red-400 mr-3 mt-0.5 flex-shrink-0" />
                      <div className="flex-1">
                        <h4 className="text-sm font-medium text-red-300 mb-2">Test Encountered an Issue</h4>
                        <p className="text-sm text-red-200 mb-3">
                          {formatErrorMessage(currentTestStatus.error_message)}
                        </p>
                        <Link href="/help">
                          <button className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition flex items-center">
                            <FontAwesomeIcon icon={faPaperPlane} className="mr-2 text-xs" />
                            Send Feedback
                          </button>
                        </Link>
                      </div>
                    </div>
                  </div>
                )}


                {/* Action Buttons */}
                <div className="mt-6 flex flex-col sm:flex-row gap-3">
                  {/* Show Results button for quick tests after 2 minutes */}
                  {quickTestInfo && showQuickResultsButton && (
                    <button 
                      onClick={handleShowQuickResults}
                      className="flex-1 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white px-6 py-3 rounded-lg text-sm font-medium transition-all duration-200 flex items-center justify-center shadow-lg hover:shadow-purple-500/25"
                    >
                      <FontAwesomeIcon icon={faEye} className="mr-2 text-sm" />
                      Show Results
                    </button>
                  )}
                  {/* View Results button for normal completed tests */}
                  {!quickTestInfo && currentTestStatus?.status === 'completed' && (
                    <Link href={`/results/${currentTestId}`} className="flex-1">
                      <button className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white px-6 py-3 rounded-lg text-sm font-medium transition-all duration-200 flex items-center justify-center shadow-lg hover:shadow-purple-500/25">
                        <FontAwesomeIcon icon={faEye} className="mr-2 text-sm" />
                        View Results
                      </button>
                    </Link>
                  )}
                  
                  {showStopButton && (
                    <button 
                      onClick={handleStopTest}
                      className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white px-6 py-3 rounded-lg text-sm font-medium transition-all duration-200 flex items-center justify-center shadow-lg hover:shadow-red-500/25"
                    >
                      <FontAwesomeIcon icon={faTimes} className="mr-2 text-sm" />
                      Stop Test
                    </button>
                  )}
                </div>

                {/* Enhanced Info Card */}
                <div className="mt-6 bg-gradient-to-r from-purple-900/20 to-blue-900/20 rounded-lg p-4 border border-purple-500/20">
                  <div className="flex items-start">
                    <FontAwesomeIcon icon={faInfoCircle} className="text-purple-400 mr-3 mt-0.5 text-sm" />
                    <div>
                      <h4 className="text-sm font-medium text-purple-200 mb-1">What's happening?</h4>
                      <p className="text-sm text-gray-300">
                        {isBehavioralTest && currentTestStatus?.status === 'running'
                          ? 'Processing behavioral analysis... This test analyzes agent behavior through OTEL traces. Progress will update when analysis is complete. This may take several minutes.'
                          : isBehavioralTest && currentTestStatus?.status === 'completed'
                            ? 'Behavioral analysis completed successfully! Results are now available for review.'
                            : currentTestStatus?.status === 'running'
                              ? 'Our AI is performing comprehensive security analysis on your agent. This includes vulnerability scanning, penetration testing, and compliance checks. The process typically takes 5-10 minutes.'
                              : currentTestStatus?.status === 'completed'
                                ? 'Security analysis completed successfully! Your agent has been thoroughly tested for vulnerabilities and security best practices.'
                                : currentTestStatus?.status === 'failed'
                                  ? 'The security test encountered an issue. This could be due to network problems, server overload, or configuration issues. Our team has been notified.'
                                  : 'Your test is queued and will begin shortly. You can monitor the progress in real-time here.'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Recent Tests Section */}
        <div id="test-history" className="glass-card rounded-lg sm:rounded-xl p-3 sm:p-6 shadow-lg">
          <div className="flex justify-between items-center mb-4 sm:mb-6">
            <h2 className="text-lg sm:text-xl font-bold text-white flex items-center">
              <FontAwesomeIcon icon={faHistory} className="text-purple-400 mr-2 sm:mr-3" />
              All Tests
            </h2>
          </div>

          {recentTests.length === 0 ? (
            <div className="text-center py-8">
              <FontAwesomeIcon icon={faHistory} className="text-gray-500 text-3xl mb-3" />
              <p className="text-gray-400">No tests found</p>
              <p className="text-gray-500 text-sm mt-1">Run your first test to see results here</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[600px] overflow-y-auto">
              {recentTests.map((test) => (
                <div key={test._id} className="bg-gray-800/50 rounded-lg hover:bg-gray-700/50 transition-colors">
                  <div className="flex items-center justify-between p-3">
                    <div className="flex items-center space-x-3">
                      <FontAwesomeIcon
                        icon={getStatusIcon(test.status)}
                        className={`${getStatusColor(test.status)} text-sm ${test.status === 'running' ? 'animate-spin' : ''}`}
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white truncate">
                          {test.test_type === 'github' ? 'GitHub Test' : 'Version Test'} - {test._id.substring(0, 8)}...
                        </p>
                        <p className="text-xs text-gray-400">
                          {formatDate(test.created_at)} • {test.status}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {test.status === 'completed' && (
                        <Link href={`/results/${test._id}`}>
                          <button className="cursor-pointer text-purple-400 hover:text-purple-300 text-xs font-medium transition flex items-center">
                            Results <FontAwesomeIcon icon={faExternalLinkAlt} className="ml-1 text-xs" />
                          </button>
                        </Link>
                      )}
                      <button 
                        onClick={() => toggleTestDetails(test._id)}
                        className="cursor-pointer text-gray-400 hover:text-white text-xs font-medium transition flex items-center"
                      >
                        Details
                        <FontAwesomeIcon 
                          icon={expandedTestId === test._id ? faChevronUp : faChevronDownSolid} 
                          className="ml-1 text-xs" 
                        />
                      </button>
                    </div>
                  </div>
                  
                  {/* Expanded Test Details */}
                  {renderTestDetails(test)}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <style jsx global>{`
        .gradient-bg {
          background: linear-gradient(135deg, #1e1b4b 0%, #0f172a 100%);
        }
        .glass-card {
          background: rgba(15, 23, 42, 0.8);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
        .animate-pulse-slow {
          animation: pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
        .fade-in {
          animation: fadeIn 0.5s ease-in;
        }
        .slide-in {
          animation: slideIn 0.4s ease-out;
        }
        .animation-delay-200 {
          animation-delay: 200ms;
        }
        .scrollbar-thin {
          scrollbar-width: thin;
        }
        .scrollbar-thumb-gray-600::-webkit-scrollbar-thumb {
          background-color: #4b5563;
          border-radius: 0.5rem;
        }
        .scrollbar-track-gray-800::-webkit-scrollbar-track {
          background-color: #1f2937;
        }
        .scrollbar-thin::-webkit-scrollbar {
          width: 6px;
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideIn {
          from { transform: translateY(-10px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        @keyframes glow {
          0%, 100% { box-shadow: 0 0 5px rgba(139, 92, 246, 0.3); }
          50% { box-shadow: 0 0 20px rgba(139, 92, 246, 0.6); }
        }
        .animate-shimmer {
          animation: shimmer 2s infinite;
        }
        .animate-glow {
          animation: glow 2s ease-in-out infinite;
        }
        .progress-ring {
          transition: stroke-dashoffset 0.5s ease-in-out;
        }
        .status-badge {
          transition: all 0.3s ease;
        }
        .status-badge:hover {
          transform: scale(1.05);
        }
      `}</style>
    </AuthLayout>
  );
}