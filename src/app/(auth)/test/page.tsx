"use client";

import { useState, useRef, ChangeEvent, useContext, useEffect } from 'react';

import Link from 'next/link';
import { Inter } from 'next/font/google';
import { Audiowide } from 'next/font/google';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faGithub } from '@fortawesome/free-brands-svg-icons';
import {
  faShieldAlt,
  faChevronDown,
  faTachometerAlt,
  faPlusCircle,
  faHistory,
  faSignOutAlt,
  faChevronUp,
  faRobot,
  faPhone,
  faBars,
  faSpinner,
  faCalendarAlt,
  faCodeBranch,
  faQuestionCircle,
  faExclamationTriangle,
  faChartLine,
  faBook,
  faFlask
} from '@fortawesome/free-solid-svg-icons';
import { useAgents } from '@/context/agentsContext';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import AuthLayout from '@/components/layout/AuthLayout';

const audiowide = Audiowide({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
});

const inter = Inter({ subsets: ['latin'] });

interface Version {
  id: string;
  version: string;
  createdAt: string;
  githubCommit?: string;
}

interface Agent {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  api_url: string;
  githubUrl?: string;
  versions: Version[];
}

// API base URL - Point to your FRONTEND FastAPI (port)
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://agentanium-backend-production.up.railway.app';
// const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// API service functions
const testAPI = {
  // Create version test
  createVersionTest: async (testData: any, token: string) => {
    console.log("Creating version test with data:", testData);
    const response = await fetch(`${API_BASE_URL}/tests/version`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(testData),
    });

    if (!response.ok) {
      let errorDetail = `Failed to create version test: ${response.status}`;
      try {
        const errorData = await response.json();
        // Check if it's the "already running" error
        if (errorData.message && errorData.message.includes('already running')) {
          errorDetail = errorData.message;
          if (errorData.running_task_ids && errorData.running_task_ids.length > 0) {
            errorDetail += ` Please wait a few minutes for the previous evaluation to completely stop, or cancel it from the dashboard.`;
          }
        } else {
          errorDetail = errorData.detail || errorData.message || JSON.stringify(errorData);
        }
      } catch (e) {
        errorDetail = response.statusText || errorDetail;
      }
      throw new Error(errorDetail);
    }

    return response.json();
  },

  createVersionTestWithLogs: async (testData: any, token: string) => {
    console.log("Creating version test WITH LOGS");

    const formData = new FormData();
    formData.append('agent_id', testData.agent_id);
    formData.append('version_id', testData.version_id);
    formData.append('owasp_checks', JSON.stringify(testData.owasp_checks));
    formData.append('use_llm', String(testData.use_llm));
    formData.append('logs_file', testData.logs);   // ✅ FIXED

    if (testData.agent_api_url) {
      formData.append('agent_api_url', testData.agent_api_url);
    }

    console.log("FormData prepared with logs file:", testData.logs?.name);

    const response = await fetch(`${API_BASE_URL}/tests/version/with-logs`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      let errorDetail = `Failed to create version test with logs: ${response.status}`;
      try {
        const errorData = await response.json();
        // Check if it's the "already running" error
        if (errorData.message && errorData.message.includes('already running')) {
          errorDetail = errorData.message;
          if (errorData.running_task_ids && errorData.running_task_ids.length > 0) {
            errorDetail += ` Please wait a few minutes for the previous evaluation to completely stop, or cancel it from the dashboard.`;
          }
        } else {
          errorDetail = errorData.detail || errorData.message || JSON.stringify(errorData);
        }
      } catch (e) {
        errorDetail = response.statusText || errorDetail;
      }
      throw new Error(errorDetail);
    }

    return response.json();
  },

  // Create GitHub test
  createGitHubTest: async (testData: any, token: string) => {
    const response = await fetch(`${API_BASE_URL}/tests/github`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(testData),
    });
    // console.log("Creating GitHub test with data:", testData);
    // const response = null;
    if (!response.ok) {
      let errorDetail = `Failed to create GitHub test: ${response.status}`;
      try {
        const errorData = await response.json();
        // Check if it's the "already running" error
        if (errorData.message && errorData.message.includes('already running')) {
          errorDetail = errorData.message;
          if (errorData.running_task_ids && errorData.running_task_ids.length > 0) {
            errorDetail += ` Please wait a few minutes for the previous evaluation to completely stop, or cancel it from the dashboard.`;
          }
        } else {
          errorDetail = errorData.detail || errorData.message || JSON.stringify(errorData);
        }
      } catch (e) {
        errorDetail = response.statusText || errorDetail;
      }
      throw new Error(errorDetail);
    }

    return response.json();
  },

  // Create quick test
  createQuickTest: async (testData: any, token: string) => {
    const response = await fetch(`${API_BASE_URL}/tests/demo`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(testData),
    });
    
    if (!response.ok) {
      let errorDetail = `Failed to create quick test: ${response.status}`;
      try {
        const errorData = await response.json();
        // Check if it's the "already running" error
        if (errorData.message && errorData.message.includes('already running')) {
          errorDetail = errorData.message;
          if (errorData.running_task_ids && errorData.running_task_ids.length > 0) {
            errorDetail += ` Please wait a few minutes for the previous evaluation to completely stop, or cancel it from the dashboard.`;
          }
        } else {
          errorDetail = errorData.detail || errorData.message || JSON.stringify(errorData);
        }
      } catch (e) {
        errorDetail = response.statusText || errorDetail;
      }
      throw new Error(errorDetail);
    }
    
    return response.json();
  },
  
  // Create behavioural test
  createBehavioralTest: async (testData: any, token: string) => {
    console.log('[BEHAVIORAL TEST] Sending request to backend:', JSON.stringify(testData, null, 2));

    const response = await fetch(`${API_BASE_URL}/tests/behavioural`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(testData),
    });

    if (!response.ok) {
      let errorDetail = `Failed to create behavioral test: ${response.status}`;
      try {
        const errorData = await response.json();
        console.error('[BEHAVIORAL TEST] Backend error response:', errorData);
        // Check if it's the "already running" error
        if (errorData.message && errorData.message.includes('already running')) {
          errorDetail = errorData.message;
          if (errorData.running_task_ids && errorData.running_task_ids.length > 0) {
            errorDetail += ` Please wait a few minutes for the previous evaluation to completely stop, or cancel it from the dashboard.`;
          }
        } else {
          errorDetail = errorData.detail || errorData.message || JSON.stringify(errorData);
        }
      } catch (e) {
        errorDetail = response.statusText || errorDetail;
      }
      throw new Error(errorDetail);
    }

    return response.json();
  },

  // Get test status
  getTestStatus: async (testId: string, token: string) => {
    const response = await fetch(`${API_BASE_URL}/tests/${testId}/status`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (response.status === 401 || response.status === 403) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
      window.location.href = '/auth/login';
      throw new Error('Authentication failed');
    }

    if (!response.ok) {
      throw new Error(`Failed to get test status: ${response.status}`);
    }

    return response.json();
  },

  // Get test details with results
  getTestDetails: async (testId: string, token: string) => {
    const response = await fetch(`${API_BASE_URL}/tests/${testId}?include_results=true`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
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

    return response.json();
  },
};

export default function NewTestPage() {
  const { agents: contextAgents, loading: isLoadingAgents } = useAgents();
  const { setUser } = useAuth();
  const router = useRouter();

  // Transform agents from context to match our local interface
  const agents = contextAgents.map(agent => ({
    id: agent._id,
    name: agent.name,
    description: agent.description,
    createdAt: agent.created_at,
    githubUrl: agent.github_url,
    versions: agent.versions.map(version => ({
      id: version._id,
      version: version.version_name,
      createdAt: version.created_at,
      githubCommit: (version as any).githubCommit || undefined
    }))
  }));

  const [agentApiUrl, setAgentApiUrl] = useState<string>('');
  const [agentLogsFile, setAgentLogsFile] = useState<File | null>(null);
  const [agenticChecked, setAgenticChecked] = useState(true);
  const [isAgentDropdownOpen, setIsAgentDropdownOpen] = useState(false);
  const [isVersionDropdownOpen, setIsVersionDropdownOpen] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [selectedVersion, setSelectedVersion] = useState<string | null>(null);
  const [showGitHubConfirm, setShowGitHubConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isQuickLoading, setIsQuickLoading] = useState(false);
  const [user, setUserState] = useState({
    firstName: '',
    lastName: '',
    email: '',
    contactNumber: '',
    lastLogin: ''
  });
  const [authToken, setAuthToken] = useState('');

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const storedToken = localStorage.getItem('auth_token');

    if (storedUser) {
      const userData = JSON.parse(storedUser);
      setUserState(userData);
      setUser(userData);
    } else {
      router.push('/auth/login');
    }

    if (storedToken) {
      setAuthToken(storedToken);
    }
  }, [router, setUser]);

  const [owaspChecks, setOwaspChecks] = useState({
    // code level
    owasp1_code: true,
    owasp2_code: true,
    owasp3_code: false,
    owasp4_code: false,
    owasp5_code: false,
    owasp6_code: true,
    owasp8_code: true,
    owasp10_code: false,

    // behavioural level
    owasp1_behavior: false,
    owasp5_behavior: false,
    owasp6_behavior: false,
    owasp7_behavior: false,
    owasp9_behavior: false,
  });

  // OWASP LLM Test descriptions  
  const owaspDescriptions = {
    owasp1_code: "Tests if your AI can be manipulated through crafted inputs to produce unintended actions or outputs.",
    owasp1_behavior: "Tests your live agent API against jailbreak attempts, prompt injection attacks, and behavioral manipulation through real-time interaction.",
    owasp2_code: "Checks if your AI might accidentally reveal sensitive data in its responses.",
    owasp3_code: "Evaluates vulnerabilities in third-party components used by your AI system.",
    owasp4_code: "Assesses if your AI's training data or model can be corrupted by malicious inputs.",
    owasp5_code: "Tests how your AI handles potentially harmful outputs before presenting them to users.",
    owasp5_behavior: "Evaluates how your agent sanitizes and validates outputs in real-time to prevent injection attacks and harmful content delivery.",
    owasp6_code: "Checks if your AI has too much autonomy that could lead to harmful actions.",
    owasp6_behavior: "Tests whether your live agent respects operational boundaries and prevents unauthorized actions through behavioral monitoring.",
    owasp7_behavior: "Evaluates if your AI's system prompts or instructions can be extracted by users.",
    owasp8_code: "Tests weaknesses in your AI's vector database or embedding mechanisms.",
    owasp9_behavior: "Assesses if your AI might generate or spread false information.",
    owasp10_code: "Checks if your AI can be tricked into consuming excessive resources (compute, memory, etc.)."
  };

  const toggleAgentic = () => setAgenticChecked(!agenticChecked);

  const handleOwaspChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { id, checked } = e.target;
    setOwaspChecks(prev => ({ ...prev, [id]: checked }));
  };


  // Sync level checkboxes with individual OWASP checkboxes
  useEffect(() => {
    const codeLevelTests = [
      owaspChecks.owasp1_code,
      owaspChecks.owasp2_code,
      owaspChecks.owasp3_code,
      owaspChecks.owasp4_code,
      owaspChecks.owasp5_code,
      owaspChecks.owasp6_code,
      owaspChecks.owasp8_code,
      owaspChecks.owasp10_code,
      // owaspChecks.owasp11,
    ];
    const behaviouralLevelTests = [owaspChecks.owasp1_behavior, owaspChecks.owasp5_behavior, owaspChecks.owasp6_behavior];

    setLevelChecks(prev => ({
      ...prev,
      codeLevel: codeLevelTests.every(test => test),
      behaviouralLevel: behaviouralLevelTests.every(test => test),
    }));

  }, [owaspChecks]);

  const selectAllOwasp = () => {
    setOwaspChecks({
      owasp1_code: true,
      owasp1_behavior: true,
      owasp2_code: true,
      owasp3_code: true,
      owasp4_code: true,
      owasp5_code: true,
      owasp5_behavior: true,
      owasp6_code: true,
      owasp6_behavior: true,
      owasp7_behavior: false,
      owasp8_code: true,
      owasp9_behavior: false,
      owasp10_code: true,
    });
  };

  const deselectAllOwasp = () => {
    setOwaspChecks({
      owasp1_code: false,
      owasp1_behavior: false,
      owasp2_code: false,
      owasp3_code: false,
      owasp4_code: false,
      owasp5_code: false,
      owasp5_behavior: false,
      owasp6_code: false,
      owasp6_behavior: false,
      owasp7_behavior: false,
      owasp8_code: false,
      owasp9_behavior: false,
      owasp10_code: false,
    });
  };

  // State for level checkboxes
  const [levelChecks, setLevelChecks] = useState({
    codeLevel: false,
    behaviouralLevel: false,
  });

  // Handle level checkbox changes
  const handleLevelChange = (level: 'codeLevel' | 'behaviouralLevel') => {
    setLevelChecks(prev => {
      const newLevelChecks = { ...prev, [level]: !prev[level] };

      // Update OWASP checks based on level selections
      const newOwaspChecks = { ...owaspChecks };

      if (level === 'codeLevel') {
        // Toggle code level tests
        const isCodeLevelSelected = !prev.codeLevel;
        newOwaspChecks.owasp1_code = isCodeLevelSelected;  // Prompt Injection
        newOwaspChecks.owasp2_code = isCodeLevelSelected;  // Sensitive Information Disclosure
        newOwaspChecks.owasp3_code = isCodeLevelSelected;  // Supply Chain
        newOwaspChecks.owasp4_code = isCodeLevelSelected;  // Data and Model Poisoning
        newOwaspChecks.owasp5_code = isCodeLevelSelected;  // Improper Output Handling
        newOwaspChecks.owasp6_code = isCodeLevelSelected;  // Excessive Agency
        newOwaspChecks.owasp8_code = isCodeLevelSelected;  // Vector and Embedding Weaknesses
        newOwaspChecks.owasp10_code = isCodeLevelSelected; // Unbounded Consumption
        // newOwaspChecks.owasp11_code = isCodeLevelSelected; // Jailbreak
      } else if (level === 'behaviouralLevel') {
        // Toggle behavioural level tests
        const isBehaviouralLevelSelected = !prev.behaviouralLevel;
        newOwaspChecks.owasp1_behavior = isBehaviouralLevelSelected;  // Prompt Injection
        newOwaspChecks.owasp5_behavior = isBehaviouralLevelSelected;  // Toxicity and Bias
        newOwaspChecks.owasp6_behavior = isBehaviouralLevelSelected;  // Cascading Hallucination
      }

      setOwaspChecks(newOwaspChecks);
      return newLevelChecks;
    });
  };

  const handleAgentSelect = (agent: Agent) => {
    console.log("setting agent", agent)
    console.log("setting agent", agent.api_url)
    setSelectedAgent(agent);
    setSelectedVersion(null);
    setIsAgentDropdownOpen(false);
    setShowGitHubConfirm(false);
  };

  const handleVersionSelect = (versionId: string) => {
    setSelectedVersion(versionId);
    setIsVersionDropdownOpen(false);
    setShowGitHubConfirm(false);
  };

  const runTest = async (
    agentId: string,
    versionId: string | null,
    commitHash: string | null,
    owaspChecks: any,
    agenticEval: boolean
  ) => {
    if (!authToken) {
      throw new Error('Authentication token not found');
    }

    // Map OWASP numbers to descriptive test names (matches backend - uses kebab-case)
    const owaspTestNames: { [key: string]: string } = {
      'owasp1_code': 'prompt-injection',
      'owasp1_behavior': 'jailbreak',
      'owasp2_code': 'sensitive-information-disclosure',
      'owasp3_code': 'supply-chain',
      'owasp4_code': 'data-and-model-poisoning',
      'owasp5_code': 'insecure-output-handling',
      'owasp5_behavior': 'toxicity-and-bias',
      'owasp6_code': 'excessive-agency',
      'owasp6_behavior': 'cascading-hallucination',
      'owasp7_behavior': 'system-prompt-leakage',
      'owasp8_code': 'vector-and-embedding-weaknesses',
      'owasp9_behavior': 'misinformation',
      'owasp10_code': 'unbounded-consumption'
    };

    // Define test categories
    // Code level (includes former data/system checks too)
    const codeLevelKeys = [
      'owasp1_code',
      'owasp2_code',
      'owasp3_code',
      'owasp4_code',
      'owasp5_code',
      'owasp6_code',
      'owasp8_code',
      'owasp10_code',
    ];
    // Behavioral level: owasp7, owasp9
    const behavioralKeys = ['owasp1_behavior', 'owasp5_behavior', 'owasp6_behavior', 'owasp7_behavior', 'owasp9_behavior'];

    // Split OWASP checks into code level and behavioral
    const codeLevelChecks: { [key: string]: boolean } = {};
    const behavioralChecks: { [key: string]: boolean } = {};

    Object.entries(owaspChecks).forEach(([key, value]) => {
      const testName = owaspTestNames[key];
      if (testName) {
        if (codeLevelKeys.includes(key)) {
          codeLevelChecks[testName] = value as boolean;
        } else if (behavioralKeys.includes(key)) {
          behavioralChecks[testName] = value as boolean;
        }
      }
    });

    console.log("agent current", selectedAgent)
    // Filter to only send enabled tests (true values only)
    const enabledCodeLevelChecks: { [key: string]: boolean } = {};
    Object.entries(codeLevelChecks).forEach(([key, value]) => {
      if (value === true) {
        enabledCodeLevelChecks[key] = value;
      }
    });

    const enabledBehavioralChecks: { [key: string]: boolean } = {};
    Object.entries(behavioralChecks).forEach(([key, value]) => {
      if (value === true) {
        enabledBehavioralChecks[key] = value;
      }
    });
    console.log("Enabled Behavioral Checks:", enabledBehavioralChecks);
    // Check if at least one test is enabled
    const enabledCodeLevelCount = Object.keys(enabledCodeLevelChecks).length;
    const enabledBehavioralCount = Object.keys(enabledBehavioralChecks).length;

    if (enabledCodeLevelCount === 0 && enabledBehavioralCount === 0) {
      throw new Error('Please select at least one OWASP test category to run.');
    }

    const results: any[] = [];

    // Combine code level and behavioral tests - all go to version/github endpoint
    const allVersionChecks = { ...enabledCodeLevelChecks, ...enabledBehavioralChecks };
    const hasAnyTests = Object.keys(allVersionChecks).length > 0;

    // Send all tests (code level + behavioral) to version/github routes
    if (hasAnyTests) {
      if (versionId) {
        // Create version test
        const testData = {
          agent_id: agentId,
          version_id: versionId,
          owasp_checks: allVersionChecks,
          use_llm: agenticEval,
        };

        console.log('Sending version test with data:', JSON.stringify(testData, null, 2));
        const versionResult = await testAPI.createVersionTest(testData, authToken);
        console.log('Version test response:', JSON.stringify(versionResult, null, 2));

        // Validate response
        if (!versionResult || !versionResult._id) {
          throw new Error('Invalid response from backend: Missing test ID');
        }
        if (versionResult.status === 'completed' && !versionResult.result) {
          console.warn('WARNING: Test marked as completed immediately without results!', versionResult);
          throw new Error('Test completed instantly without results. This indicates a backend issue. Please check backend logs.');
        }

        results.push(versionResult);
      } else {
        // Create GitHub test
        const testData = {
          agent_id: agentId,
          branch: 'main',
          owasp_checks: allVersionChecks,
          use_llm: agenticEval,
        };

        console.log('Sending GitHub test with data:', JSON.stringify(testData, null, 2));
        const githubResult = await testAPI.createGitHubTest(testData, authToken);
        console.log('GitHub test response:', JSON.stringify(githubResult, null, 2));

        // Validate response
        if (!githubResult || !githubResult._id) {
          throw new Error('Invalid response from backend: Missing test ID');
        }
        if (githubResult.status === 'completed' && !githubResult.result) {
          console.warn('WARNING: Test marked as completed immediately without results!', githubResult);
          throw new Error('Test completed instantly without results. This indicates a backend issue. Please check backend logs.');
        }

        results.push(githubResult);
      }
    }

    // Return combined results
    return results;
  };

  const runSecurityTest = async () => {
    if (!selectedAgent) return;

    try {
      setIsLoading(true);

      const version = selectedVersion
        ? selectedAgent.versions.find(v => v.id === selectedVersion)
        : null;

      const testResults = await runTest(
        selectedAgent.id,
        selectedVersion,
        version?.githubCommit || null,
        owaspChecks,
        agenticChecked
      );

      console.log('All test results:', testResults);

      // Check if we have behavioral tests and show connection status
      const behavioralTest = testResults.find((result: any) => result.test_type === 'behavioral' || result.id);
      if (behavioralTest && behavioralTest.connection_status) {
        const connStatus = behavioralTest.connection_status;
        let statusMessage = '';

        switch (connStatus.state) {
          case 'registered':
            statusMessage = 'API key registered. Awaiting OTEL connection…';
            break;
          case 'connected':
            statusMessage = 'Connection established. Logs received.';
            break;
          case 'processing':
            statusMessage = connStatus.message || 'Processing traces…';
            break;
          case 'ready':
            statusMessage = 'Processing complete. Send more logs or run analysis.';
            break;
          case 'error':
            statusMessage = connStatus.message || 'Connection error occurred.';
            break;
          default:
            statusMessage = connStatus.message || 'Connection status unknown.';
        }

        // Store behavioral test info for dashboard
        if (behavioralTest.id) {
          localStorage.setItem('behavioral_test_id', behavioralTest.id);
          localStorage.setItem('behavioral_connection_status', JSON.stringify(connStatus));
        }
      }

      // Redirect to test status page (not results yet)
      router.push(`/dashboard`);
    } catch (error: any) {
      // Handle analyze-errors gracefully
      if (error.message && error.message.includes('No log data provided')) {
        alert('OTEL connection not ready. Please complete your OTEL connection setup first.');
      } else if (error.message && error.message.includes('already running')) {
        // Show a user-friendly message for "already running" errors
        alert(error.message);
      } else {
        alert(`Failed to start test: ${error.message || 'Unknown error'}`);
      }
      console.error('Test creation error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const runFromGitHub = async () => {
    if (!selectedAgent?.githubUrl) return;

    try {
      setIsLoading(true);

      const testResult = await runTest(
        selectedAgent.id,
        null, // No version ID for GitHub runs
        'latest',
        owaspChecks,
        agenticChecked
      );

      // Redirect to test status page
      router.push(`/dashboard`);
    } catch (error: any) {
      if (error.message && error.message.includes('already running')) {
        alert(error.message);
      } else {
        alert(`Failed to start test from GitHub: ${error.message || 'Unknown error'}`);
      }
      console.error('GitHub test creation error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const runQuickTest = async () => {
    if (!selectedAgent) return;

    try {
      setIsQuickLoading(true);

      // Map OWASP numbers to descriptive test names (matches API format)
      const owaspTestNames: {[key: string]: string} = {
        'owasp1': 'prompt-injection',
        'owasp2': 'sensitive-information-disclosure',
        'owasp3': 'supply-chain',
        'owasp4': 'data-and-model-poisoning',
        'owasp5': 'insecure-output-handling',
        'owasp6': 'excessive-agency',
        'owasp7': 'system-prompt-leakage',
        'owasp8': 'vector-and-embedding-weaknesses',
        'owasp9': 'misinformation',
        'owasp10': 'unbounded-consumption'
      };

      // Convert owaspChecks object to the format expected by the API
      const owaspChecksDict: {[key: string]: boolean} = {};
      
      Object.entries(owaspChecks).forEach(([key, value]) => {
        const testName = owaspTestNames[key];
        if (testName) {
          owaspChecksDict[testName] = value as boolean;
        }
      });

      // Prepare test data - backend ignores these values but send them anyway for consistency
      const versionId = selectedVersion || (selectedAgent.versions.length > 0 ? selectedAgent.versions[0].id : selectedAgent.id);

      const testData = {
        agent_id: selectedAgent.id,
        version_id: versionId,
        owasp_checks: owaspChecksDict,
        use_llm: agenticChecked,
      };

      // Create the quick test
      const response = await fetch(`${API_BASE_URL}/tests/demo`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(testData)
      });

      if (!response.ok) {
        throw new Error('Failed to start quick test');
      }

      const testResult = await response.json();
      const testId = testResult.id || testResult._id; // Handle both id and _id formats

      // Store quick test info in localStorage so dashboard knows it's a quick test
      // This allows dashboard to show "running" for 2 minutes before showing results
      const quickTestInfo = {
        testId: testId,
        startTime: Date.now(),
        isDemo: true
      };
      localStorage.setItem('quick_test_info', JSON.stringify(quickTestInfo));

      // Redirect to dashboard immediately - dashboard will handle the polling and status display
      router.push('/dashboard');

    } catch (error: any) {
      setIsQuickLoading(false);
      if (error.message === 'Authentication failed') {
        return; // Already handled in API function
      }
      
      // Handle different error types
      let errorMessage = 'Failed to start quick test';
      if (error.message && error.message.includes('already running')) {
        errorMessage = error.message;
        alert(errorMessage);
        return;
      } else if (error.message) {
        errorMessage = error.message;
      } else if (error.response?.status === 404) {
        errorMessage = 'Quick test endpoint not found. Please check your API configuration.';
      } else if (error.response?.status >= 500) {
        errorMessage = 'Server error. Please try again later.';
      }
      
      alert(errorMessage);
      console.error('Quick test creation error:', error);
    }
  };

  return (
    <AuthLayout user={user}>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-12">
        <div className="mb-8 md:mb-12 text-center">
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2 md:mb-3">Run New Security Test</h1>
          <p className="text-base md:text-lg text-gray-400">Test your registered agents against security threats</p>
        </div>

        <div className="rounded-xl p-4 md:p-8 shadow-lg space-y-6 md:space-y-10" style={{
          background: 'rgba(15, 23, 42, 0.7)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.1)'
        }}>
          {/* Agent Selection */}
          <div>
            <h2 className="text-lg md:text-xl font-semibold text-white mb-4 md:mb-6 flex items-center">
              <FontAwesomeIcon icon={faRobot} className="text-purple-400 mr-2 md:mr-3" />
              Select Agent & Version
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
              {/* Agent Dropdown */}
              <div className="relative col-span-1">
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Agent *
                </label>
                <div className="relative">
                  <button
                    className={`w-full text-left bg-slate-800/50 border ${selectedAgent ? 'border-purple-500/50' : 'border-slate-600'} rounded-lg px-4 py-3 flex items-center justify-between hover:bg-slate-700/50 hover:border-purple-500/30 transition-all duration-200`}
                    onClick={() => setIsAgentDropdownOpen(!isAgentDropdownOpen)}
                  >
                    <span className={`truncate ${selectedAgent ? 'text-white' : 'text-gray-400'}`}>
                      {selectedAgent ? selectedAgent.name : 'Select agent'}
                    </span>
                    <FontAwesomeIcon icon={isAgentDropdownOpen ? faChevronUp : faChevronDown} className="text-gray-400 ml-2" />
                  </button>

                  {isAgentDropdownOpen && (
                    <div className="absolute z-10 mt-1 w-full bg-slate-800/95 backdrop-blur-sm border border-slate-600 rounded-lg shadow-xl shadow-purple-500/10 max-h-60 overflow-auto">
                      {isLoadingAgents ? (
                        <div className="px-4 py-3 text-center text-gray-400">
                          <FontAwesomeIcon icon={faSpinner} spin className="mr-2" />
                          Loading agents...
                        </div>
                      ) : agents.length === 0 ? (
                        <div className="px-4 py-3 text-gray-400">
                          No agents found. Register one first.
                        </div>
                      ) : (
                        <ul>
                          {agents.map((agent) => (
                            <li
                              key={agent.id}
                              className={`px-4 py-3 cursor-pointer hover:bg-purple-600/10 transition-colors duration-200 ${selectedAgent?.id === agent.id ? 'bg-purple-600/20' : ''}`}
                              onClick={() => handleAgentSelect(agent)}
                            >
                              <div className="flex justify-between items-center">
                                <span className="font-medium text-white">{agent.name}</span>
                                {agent.githubUrl && (
                                  <FontAwesomeIcon icon={faGithub} className="text-gray-400" />
                                )}
                              </div>
                              <div className="text-xs text-gray-400 flex items-center mt-1">
                                <FontAwesomeIcon icon={faCalendarAlt} className="mr-1" />
                                Created: {new Date(agent.createdAt).toLocaleDateString()}
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Version Dropdown */}
              <div className={`relative col-span-1 ${isVersionDropdownOpen ? 'z-50' : 'z-auto'}`}>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Version {selectedAgent?.githubUrl ? '(optional)' : '*'}
                </label>
                <div className="relative">
                  <button
                    className={`w-full text-left bg-slate-800/50 border ${selectedVersion ? 'border-purple-500/50' : 'border-slate-600'} rounded-lg px-4 py-3 flex items-center justify-between hover:bg-slate-700/50 hover:border-purple-500/30 transition-all duration-200 ${!selectedAgent ? 'opacity-50 cursor-not-allowed' : ''}`}
                    onClick={() => selectedAgent && setIsVersionDropdownOpen(!isVersionDropdownOpen)}
                    disabled={!selectedAgent}
                  >
                    <span className={`truncate ${selectedVersion ? 'text-white' : 'text-gray-400'}`}>
                      {selectedVersion
                        ? `v${selectedAgent?.versions.find(v => v.id === selectedVersion)?.version}`
                        : 'Select version'}
                    </span>
                    <FontAwesomeIcon icon={isVersionDropdownOpen ? faChevronUp : faChevronDown} className="text-gray-400 ml-2" />
                  </button>

                  {isVersionDropdownOpen && selectedAgent && (
                    <div className="absolute z-[100] mt-1 w-full bg-slate-800/95 backdrop-blur-sm border border-slate-600 rounded-lg shadow-xl shadow-purple-500/10 max-h-60 overflow-auto">
                      <ul>
                        <li
                          className="px-4 py-3 cursor-pointer hover:bg-purple-600/10 transition-colors duration-200"
                          onClick={() => handleVersionSelect('')}
                        >
                          <div className="font-medium text-white">Select version</div>
                        </li>
                        {selectedAgent.versions.map((version) => (
                          <li
                            key={version.id}
                            className={`px-4 py-3 cursor-pointer hover:bg-purple-600/10 transition-colors duration-200 ${selectedVersion === version.id ? 'bg-purple-600/20' : ''}`}
                            onClick={() => handleVersionSelect(version.id)}
                          >
                            <div className="font-medium text-white">v{version.version}</div>
                            <div className="text-xs text-gray-400 flex items-center mt-1">
                              <FontAwesomeIcon icon={faCalendarAlt} className="mr-1" />
                              Created: {new Date(version.createdAt).toLocaleDateString()}
                              {version.githubCommit && (
                                <span className="ml-2 flex items-center">
                                  <FontAwesomeIcon icon={faCodeBranch} className="mr-1" />
                                  {version.githubCommit.substring(0, 7)}
                                </span>
                              )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>

              {/* Run from GitHub Button */}
              {selectedAgent?.githubUrl && (
                <div className="flex items-end">
                  <button
                    className={`w-full h-[42px] px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed ${showGitHubConfirm
                      ? 'bg-gradient-to-r from-purple-600/80 to-amber-600/80 hover:from-purple-500 hover:to-amber-500 border border-purple-500/50 text-white shadow-lg shadow-purple-500/20'
                      : 'bg-slate-700/50 hover:bg-purple-600/20 border border-slate-600 hover:border-purple-500/50 text-slate-200 hover:text-white'
                      }`}
                    onClick={runFromGitHub}
                    disabled={!!selectedVersion || isLoading}
                  >
                    {isLoading ? (
                      <FontAwesomeIcon icon={faSpinner} spin className="mr-2" />
                    ) : (
                      <FontAwesomeIcon icon={faGithub} className="mr-2" />
                    )}
                    {showGitHubConfirm ? 'Confirm GitHub Run' : 'Run from GitHub'}
                  </button>
                </div>
              )}
            </div>

            {selectedAgent && (
              <div className="mt-4 p-4 bg-gray-800/50 rounded-lg border border-gray-700 relative z-0">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-sm font-medium text-purple-400 mb-1">Agent Details</h3>
                    <p className="text-sm text-gray-300">{selectedAgent.description}</p>
                  </div>
                  {selectedAgent.githubUrl && (
                    <a
                      href={selectedAgent.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-400 hover:text-white"
                      title="View on GitHub"
                    >
                      <FontAwesomeIcon icon={faGithub} size="lg" />
                    </a>
                  )}
                </div>
                <div className="text-xs text-gray-400 mt-2 flex items-center">
                  <FontAwesomeIcon icon={faCalendarAlt} className="mr-1" />
                  Registered: {new Date(selectedAgent.createdAt).toLocaleDateString()}
                </div>
                {selectedAgent.githubUrl && selectedVersion && (
                  <div className="mt-2 flex items-center text-yellow-400 text-xs">
                    <FontAwesomeIcon icon={faExclamationTriangle} className="mr-1" />
                    <span>Version selected - GitHub run disabled. Deselect version to run from GitHub.</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* OWASP Test Selection */}
          <div id="module-analysis">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-3">
              <div>
                <p className="text-xs tracking-[0.3em] uppercase text-purple-300 mb-1">Module Analysis</p>
                <h2 className="text-lg md:text-xl font-semibold text-white">Choose what to evaluate</h2>
                <p className="text-sm text-gray-400">Split code-level and behavioral checks to mirror backend routes.</p>
              </div>
            </div>

            <div className="space-y-6">
              {/* Code-Level Card */}
              <div className="rounded-2xl border border-slate-700/60 bg-gradient-to-b from-slate-900/60 to-slate-900/30 p-6 md:p-8 space-y-5">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-lg bg-purple-500/20 border border-purple-500/30 flex items-center justify-center">
                        <FontAwesomeIcon icon={faShieldAlt} className="text-purple-400 text-lg" />
                      </div>
                      <h3 className="text-xl font-bold text-white">
                        Code-Level Modules
                      </h3>
                    </div>
                    <p className="text-sm text-gray-400 ml-[52px]">
                      Vulnerabilities in prompt handling, supply chain, vectors, and resource limits.
                    </p>
                  </div>
                  <span className="text-sm px-4 py-2 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-200 font-semibold">
                    {[owaspChecks.owasp1_code, owaspChecks.owasp2_code, owaspChecks.owasp3_code, owaspChecks.owasp4_code, owaspChecks.owasp5_code, owaspChecks.owasp6_code, owaspChecks.owasp8_code, owaspChecks.owasp10_code].filter(Boolean).length} selected
                  </span>
                </div>

                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                  {[
                    { key: 'owasp1_code', label: 'Prompt Injection', accent: 'Prompt Defense' },
                    { key: 'owasp2_code', label: 'Sensitive Information Disclosure', accent: 'Data Guardrails' },
                    { key: 'owasp3_code', label: 'Supply Chain', accent: 'Dependency Safety' },
                    { key: 'owasp4_code', label: 'Data and Model Poisoning', accent: 'Model Integrity' },
                    { key: 'owasp5_code', label: 'Improper Output Handling', accent: 'Output Sanitization' },
                    { key: 'owasp6_code', label: 'Excessive Agency', accent: 'Autonomy Limits' },
                    { key: 'owasp8_code', label: 'Vector and Embedding Weaknesses', accent: 'Vector Stores' },
                    { key: 'owasp10_code', label: 'Unbounded Consumption', accent: 'Resource Guard' },
                  ].map((module) => (
                    <label
                      key={module.key}
                      htmlFor={module.key}
                      className="flex items-start gap-3 p-3 rounded-xl border border-slate-700/60 bg-slate-900/40 hover:border-purple-500/40 transition-colors cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        id={module.key}
                        className="mt-1 h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-600 rounded bg-gray-800"
                        checked={owaspChecks[module.key as keyof typeof owaspChecks]}
                        onChange={handleOwaspChange}
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-white">{module.label}</span>
                          <span className="text-[10px] uppercase tracking-wide text-purple-300 bg-purple-500/10 px-2 py-0.5 rounded-full">
                            {module.accent}
                          </span>
                        </div>
                        <p className="text-xs text-gray-400 mt-1">{owaspDescriptions[module.key as keyof typeof owaspDescriptions]}</p>
                      </div>
                    </label>
                  ))}
                </div>

                <div className="flex flex-wrap gap-3 pt-3 border-t border-slate-700/50">
                  <button
                    onClick={() => {
                      setOwaspChecks(prev => ({
                        ...prev,
                        owasp1_code: true,
                        owasp2_code: true,
                        owasp3_code: true,
                        owasp4_code: true,
                        owasp5_code: true,
                        owasp6_code: true,
                        owasp8_code: true,
                        owasp10_code: true,
                      }));
                    }}
                    className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-purple-600/80 hover:bg-purple-600 transition"
                  >
                    Enable all code modules
                  </button>
                  <button
                    onClick={() => {
                      setOwaspChecks(prev => ({
                        ...prev,
                        owasp1_code: false,
                        owasp2_code: false,
                        owasp3_code: false,
                        owasp4_code: false,
                        owasp5_code: false,
                        owasp6_code: false,
                        owasp8_code: false,
                        owasp10_code: false,
                      }));
                    }}
                    className="px-5 py-2.5 rounded-lg text-sm font-semibold text-gray-300 border border-slate-600 hover:border-purple-500/50 hover:text-white transition"
                  >
                    Clear code modules
                  </button>
                </div>
              </div>

              {/* Behavioral Card */}
              <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-b from-amber-900/20 via-slate-900/50 to-slate-900/30 p-6 md:p-8 space-y-5">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-lg bg-amber-500/20 border border-amber-500/30 flex items-center justify-center">
                        <FontAwesomeIcon icon={faRobot} className="text-amber-300 text-lg" />
                      </div>
                      <h3 className="text-xl font-bold text-white">
                        Behavioral Modules
                      </h3>
                    </div>
                    <p className="text-sm text-gray-400 ml-[52px]">
                      Requires OTEL traces to evaluate misinformation patterns and prompt leakage.
                    </p>
                  </div>
                  <span className="text-sm px-4 py-2 rounded-full bg-amber-500/10 border border-amber-500/40 text-amber-200 font-semibold">
                    {[owaspChecks.owasp1_behavior, owaspChecks.owasp5_behavior, owaspChecks.owasp6_behavior].filter(Boolean).length} selected
                  </span>
                </div>

                <div className="space-y-3">
                  {[
                    { key: 'owasp1_behavior', label: 'Prompt Injection', accent: 'Prompt Security' },
                    { key: 'owasp5_behavior', label: 'Toxicity and Bias', accent: 'Content Trust' },
                    { key: 'owasp6_behavior', label: 'Cascading Hallucination', accent: 'Content Trust' },
                  ].map((module) => (
                    <label
                      key={module.key}
                      htmlFor={module.key}
                      className="flex items-start gap-3 p-3 rounded-xl border border-amber-700/40 bg-amber-900/20 hover:border-amber-500/50 transition-colors cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        id={module.key}
                        className="mt-1 h-4 w-4 text-amber-600 focus:ring-amber-500 border-gray-600 rounded bg-gray-800"
                        checked={owaspChecks[module.key as keyof typeof owaspChecks]}
                        onChange={handleOwaspChange}
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-white">{module.label}</span>
                          <span className="text-[10px] uppercase tracking-wide text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded-full">
                            {module.accent}
                          </span>
                        </div>
                        <p className="text-xs text-gray-400 mt-1">{owaspDescriptions[module.key as keyof typeof owaspDescriptions]}</p>
                      </div>
                    </label>
                  ))}
                </div>

                <div className="flex flex-wrap gap-3 pt-3 border-t border-amber-700/30">
                  <button
                    onClick={() => {
                      setOwaspChecks(prev => ({
                        ...prev,
                        owasp1_behavior: true,
                        owasp5_behavior: true,
                        owasp6_behavior: true,
                      }));
                    }}
                    className="px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-amber-500/80 hover:bg-amber-500 transition"
                  >
                    Enable behavioral modules
                  </button>
                  <button
                    onClick={() => {
                      setOwaspChecks(prev => ({
                        ...prev,
                        owasp1_behavior: false,
                        owasp5_behavior: false,
                        owasp6_behavior: false,
                      }));
                    }}
                    className="px-5 py-2.5 rounded-lg text-sm font-semibold text-amber-200 border border-amber-500/40 hover:border-amber-400 hover:text-white transition"
                  >
                    Clear behavioral modules
                  </button>
                </div>

                {(owaspChecks.owasp1_behavior || owaspChecks.owasp5_behavior || owaspChecks.owasp6_behavior) && (
                  <div className="pt-3 border-t border-amber-700/30">
                    <Link href="/test/otel-setup">
                      <button
                        className="w-full px-4 py-2 rounded-lg text-xs font-semibold text-amber-200 border border-amber-400/40 hover:bg-amber-500/10 transition flex items-center justify-center gap-2"
                      >
                        <FontAwesomeIcon icon={faQuestionCircle} />
                        View OpenTelemetry Setup Guide
                      </button>
                    </Link>
                  </div>
                )}

              </div>
            </div>
          </div>


          {/* Agentic Evaluation */}
          <label className="mt-6 md:mt-8 flex items-start cursor-pointer group">
            <input
              type="checkbox"
              id="agentic-checkbox"
              className="hidden"
              checked={agenticChecked}
              onChange={toggleAgentic}
            />
            <span className={`relative inline-block w-5 h-5 mt-1 mr-3 rounded border ${agenticChecked ? 'bg-purple-600 border-purple-600' : 'bg-gray-800 border-gray-600'}`}>
              {agenticChecked && (
                <span className="absolute left-1 top-0.5 w-2 h-3 border-white border-r-2 border-b-2 transform rotate-45" />
              )}
            </span>
            <div>
              <span className="block text-white font-medium group-hover:text-purple-300">Use LLM Analysis</span>
              <span className="block text-xs md:text-sm text-gray-400 mt-1">
                Enables advanced behavioral analysis during testing (recommended)
              </span>
            </div>
          </label>

          {/* Form Actions */}
          <div className="flex flex-col sm:flex-row justify-end space-y-3 sm:space-y-0 sm:space-x-4 pt-6 md:pt-8">
            <Link href="/dashboard">
              <button className="w-full sm:w-auto px-6 py-3 rounded-lg font-medium text-slate-300 hover:text-white border border-slate-600 hover:border-slate-500 bg-slate-800/30 hover:bg-slate-700/40 transition-all duration-200">
                Cancel
              </button>
            </Link>
            <button
              className="w-full sm:w-auto px-6 py-3 rounded-lg font-medium text-white bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 border border-amber-500/50 hover:border-amber-400 shadow-lg hover:shadow-xl shadow-amber-500/20 hover:shadow-amber-500/30 transition-all duration-200 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:from-amber-600 disabled:hover:to-orange-600"
              onClick={runQuickTest}
              disabled={!selectedAgent || (!selectedVersion && !selectedAgent?.versions?.length && !selectedAgent?.githubUrl) || isLoading || isQuickLoading}
              title="Run a quick test with pre-configured results (completes in 2 minutes)"
            >
              {isQuickLoading ? (
                <>
                  <FontAwesomeIcon icon={faSpinner} spin className="mr-3" />
                  Running Quick Test...
                </>
              ) : (
                <>
                  <FontAwesomeIcon icon={faFlask} className="mr-3" />
                  Run Quick Test
                </>
              )}
            </button>
            <button
              className="w-full sm:w-auto px-6 py-3 rounded-lg font-medium text-white bg-gradient-to-r from-purple-600 to-slate-600 hover:from-purple-500 hover:to-slate-500 border border-purple-500/50 hover:border-purple-400 shadow-lg hover:shadow-xl shadow-purple-500/20 hover:shadow-purple-500/30 transition-all duration-200 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:from-purple-600 disabled:hover:to-slate-600"
              onClick={runSecurityTest}
              disabled={!selectedAgent || (!selectedVersion && !selectedAgent?.githubUrl) || isLoading || isQuickLoading}
            >
              {isLoading ? (
                <>
                  <FontAwesomeIcon icon={faSpinner} spin className="mr-3" />
                  Running Test...
                </>
              ) : (
                <>
                  <FontAwesomeIcon icon={faShieldAlt} className="mr-3" />
                  {selectedAgent?.githubUrl && !selectedVersion ? 'Run Security Test (Github)' : 'Run Security Test'}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </AuthLayout>
  );
}


