'use client';

import { useState, useEffect } from 'react';
import Link from "next/link";
import { Inter } from 'next/font/google';
import { Audiowide } from 'next/font/google';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faShieldAlt,
  faChevronDown,
  faTachometerAlt,
  faChartLine,
  faPlusCircle,
  faHistory,
  faPhone,
  faSignOutAlt,
  faQuestion,
  faRobot,
  faBolt,
  faHourglassHalf,
  faInfoCircle,
  faEye,
  faCheckCircle,
  faBars,
  faTimes,
  faCircle,
  faSpinner,
  faExclamationTriangle,
  faClock,
  faChevronRight,
  faChevronUp,
  faChevronDown as faChevronDownSolid,
  faDownload,
  faExternalLinkAlt,
  faBook
} from '@fortawesome/free-solid-svg-icons';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

const audiowide = Audiowide({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
});

const inter = Inter({ subsets: ['latin'] });

function LogoutButton() {
  const { setUser } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    // 1. Remove token and user data from localStorage
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');

    // 2. Clear context state
    setUser(null);

    // 3. Redirect to login or public page
    router.push('/');
  };

  return (
    <button onClick={handleLogout} className="cursor-pointer block px-4 py-2 text-sm text-gray-300 hover:text-purple-400">
      <FontAwesomeIcon icon={faSignOutAlt} className="text-xs mr-1" /> Sign Out
    </button>
  );
}

export default function APIDocumentation() {
  const [activeTab, setActiveTab] = useState('authentication');
  const [expandedEndpoint, setExpandedEndpoint] = useState<string | null>(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [windowWidth, setWindowWidth] = useState(0);
  
  const [user, setUser] = useState({
    firstName: '',
    lastName: '',
    email: '',
    contactNumber: '',
    lastLogin: ''
  });

  const router = useRouter();
  const { setUser: setAuthUser } = useAuth();

  // Window width detection
  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
      if (window.innerWidth >= 1024) {
        setIsSidebarOpen(true);
      } else {
        setIsSidebarOpen(false);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Fetch user data
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('auth_token');

    if (storedUser) {
      const userData = JSON.parse(storedUser);
      setUser(userData);
      setAuthUser(userData);
    } else {
      router.push('/auth/login');
      return;
    }

    if (!token) {
      router.push('/auth/login');
      return;
    }
  }, [router, setAuthUser]);

  const toggleEndpoint = (endpoint: string) => {
    if (expandedEndpoint === endpoint) {
      setExpandedEndpoint(null);
    } else {
      setExpandedEndpoint(endpoint);
    }
  };

  return (
    <div className={`min-h-screen ${inter.className}`} style={{ backgroundColor: '#0f0f17', color: '#e2e8f0' }}>
      {/* Navbar */}
      <nav className="gradient-bg fixed w-full z-50 border-b border-purple-900/50">
        <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="mr-2 inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-white hover:bg-gray-700 focus:outline-none lg:hidden"
              >
                <FontAwesomeIcon icon={isSidebarOpen ? faTimes : faBars} className="h-5 w-5" />
              </button>
              <div className="flex-shrink-0 flex items-center">
                <FontAwesomeIcon icon={faShieldAlt} className="text-purple-400 text-xl sm:text-2xl mr-2" />
                <Link href="/"><span className={`text-white ${audiowide.className} font-bold text-lg sm:text-xl`}>Aginiti</span></Link>
              </div>
            </div>

            <div className="relative ml-3">
              <button
                className="flex items-center space-x-1 sm:space-x-2 focus:outline-none"
                onClick={() => setIsProfileOpen(!isProfileOpen)}
              >
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-purple-600 flex items-center justify-center text-white font-medium text-sm sm:text-base">
                  {(user?.firstName?.charAt(0) || 'U').toUpperCase()}
                  {(user?.lastName?.charAt(0) || 'S').toUpperCase()}
                </div>
                {windowWidth > 640 && (
                  <>
                    <span className="cursor-pointer text-white text-sm">{user.firstName} {user.lastName}</span>
                    <FontAwesomeIcon icon={faChevronDown} className="cursor-pointer text-gray-400 text-xs" />
                  </>
                )}
              </button>

              {isProfileOpen && (
                <div className={`absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-gray-800 ring-1 ring-black ring-opacity-5 z-50 ${windowWidth <= 640 ? 'origin-top-right' : ''}`}>
                  <div className="py-1">
                    <Link href="/profile" className="cursor-pointer block px-4 py-2 text-sm text-gray-300 hover:bg-gray-700">Your Profile</Link>
                    <Link href="/help" className="cursor-pointer block px-4 py-2 text-sm text-gray-300 hover:bg-gray-700">Contact Us</Link>
                    <LogoutButton />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-40 w-64 pt-16 flex flex-col gradient-bg border-r border-purple-900/50 transition-all duration-300 ease-in-out transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
        <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
          <nav className="flex-1 px-2 sm:px-4 space-y-1">
            <Link href="/dashboard" className="flex items-center px-3 py-3 text-sm font-medium rounded-lg text-gray-300 hover:bg-gray-800/50 hover:text-white">
              <FontAwesomeIcon icon={faTachometerAlt} className="mr-3" />
              Dashboard
            </Link>
            <Link href="/register-agent" className="flex items-center px-3 py-3 text-sm font-medium rounded-lg text-gray-300 hover:bg-gray-800/50 hover:text-white">
              <FontAwesomeIcon icon={faRobot} className="mr-3" />
              Register Agent
            </Link>
            <Link href="/test" className="flex items-center px-3 py-3 text-sm font-medium rounded-lg text-gray-300 hover:bg-gray-800/50 hover:text-white">
              <FontAwesomeIcon icon={faPlusCircle} className="mr-3" />
              New Test
            </Link>
            <Link href="/dashboard#test-history" className="flex items-center px-3 py-3 text-sm font-medium rounded-lg text-gray-300 hover:bg-gray-800/50 hover:text-white">
              <FontAwesomeIcon icon={faHistory} className="mr-3" />
              Test History
            </Link>
            <Link href="/API_Documentation" className="flex items-center px-3 py-3 text-sm font-medium rounded-lg bg-purple-900/30 text-white">
              <FontAwesomeIcon icon={faBook} className="mr-3 text-purple-300" />
              API Documentation
            </Link>
            <Link href="/help" className="flex items-center px-3 py-3 text-sm font-medium rounded-lg text-gray-300 hover:bg-gray-800/50 hover:text-white">
              <FontAwesomeIcon icon={faPhone} className="mr-3" />
              Contact Us
            </Link>
          </nav>
        </div>
        <div className="px-2 sm:px-4 py-4 border-t border-purple-900/50">
          <LogoutButton />
        </div>
      </div>

      {/* Overlay for mobile sidebar */}
      {isSidebarOpen && windowWidth < 1024 && (
        <div className="fixed inset-0 z-30 bg-black bg-opacity-50 lg:hidden" onClick={() => setIsSidebarOpen(false)} />
      )}

      {/* Main Content */}
      <main className={`pt-16 min-h-screen transition-all duration-300 ${isSidebarOpen ? 'lg:pl-64' : ''}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Hero Section */}
          <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-purple-900/40 via-purple-900/20 to-dark-800/50 p-6 sm:p-8 mb-8 border border-purple-900/30">
            <div className="relative z-10">
              <h1 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                <span className="block">Agent Security Evaluator</span>
                <span className="block bg-gradient-to-r from-purple-400 to-pink-300 bg-clip-text text-transparent pt-2">
                  API Documentation
                </span>
              </h1>
              <p className="text-lg text-gray-300 max-w-3xl">
                Integrate comprehensive AI security testing into your workflow with our REST API
              </p>
            </div>
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-purple-500/10 rounded-full blur-xl"></div>
            <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-pink-500/10 rounded-full blur-xl"></div>
          </div>

          <div className="lg:grid lg:grid-cols-12 lg:gap-8">
            {/* Sidebar Navigation */}
            <div className="lg:col-span-3 mb-8 lg:mb-0">
              <div className="sticky top-6">
                <nav className="space-y-1">
                  <button
                    onClick={() => setActiveTab('authentication')}
                    className={`w-full text-left px-4 py-3 rounded-lg transition-all ${activeTab === 'authentication' ? 'bg-purple-900/50 text-white border border-purple-700/50' : 'text-gray-400 hover:text-white hover:bg-gray-800/50'}`}
                  >
                    <span className="flex items-center">
                      <svg className="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                      Authentication
                    </span>
                  </button>
                  <button
                    onClick={() => setActiveTab('evaluation')}
                    className={`w-full text-left px-4 py-3 rounded-lg transition-all ${activeTab === 'evaluation' ? 'bg-purple-900/50 text-white border border-purple-700/50' : 'text-gray-400 hover:text-white hover:bg-gray-800/50'}`}
                  >
                    <span className="flex items-center">
                      <svg className="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                      </svg>
                      Evaluation API
                    </span>
                  </button>
                  <button
                    onClick={() => setActiveTab('support')}
                    className={`w-full text-left px-4 py-3 rounded-lg transition-all ${activeTab === 'support' ? 'bg-purple-900/50 text-white border border-purple-700/50' : 'text-gray-400 hover:text-white hover:bg-gray-800/50'}`}
                  >
                    <span className="flex items-center">
                      <svg className="mr-3 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
                      </svg>
                      Support API
                    </span>
                  </button>
                </nav>

                <div className="mt-8 p-6 bg-gray-800/50 rounded-lg border border-gray-700/50">
                  <h3 className="text-lg font-medium text-white mb-4">API Quick Start</h3>
                  <ol className="space-y-4 text-sm text-gray-400">
                    <li className="flex items-start">
                      <span className="flex-shrink-0 h-5 w-5 text-purple-500">1</span>
                      <span className="ml-2">Authenticate using the login endpoint</span>
                    </li>
                    <li className="flex items-start">
                      <span className="flex-shrink-0 h-5 w-5 text-purple-500">2</span>
                      <span className="ml-2">Submit evaluation requests with your API key</span>
                    </li>
                    <li className="flex items-start">
                      <span className="flex-shrink-0 h-5 w-5 text-purple-500">3</span>
                      <span className="ml-2">Review the comprehensive security report</span>
                    </li>
                  </ol>
                </div>
              </div>
            </div>

            {/* Main Content Area */}
            <div className="lg:col-span-9">
              {/* Authentication Section */}
              {activeTab === 'authentication' && (
                <div className="space-y-8">
                  <div>
                    <h2 className="text-2xl font-bold text-white mb-6">Authentication API</h2>
                    <p className="text-gray-400 mb-6">
                      Our API uses standard authentication methods. You'll need to authenticate to access the evaluation endpoints.
                    </p>
                  </div>

                  {/* Login Endpoint */}
                  <div className="bg-gray-800/50 rounded-lg overflow-hidden border border-gray-700/50">
                    <div 
                      className="flex items-center justify-between px-6 py-4 cursor-pointer hover:bg-gray-700/50 transition-colors"
                      onClick={() => toggleEndpoint('login')}
                    >
                      <div className="flex items-center">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-900/30 text-green-400 mr-4">
                          POST
                        </span>
                        <h3 className="text-lg font-medium text-white">/auth/login</h3>
                      </div>
                      <svg 
                        className={`h-5 w-5 text-gray-400 transform transition-transform ${expandedEndpoint === 'login' ? 'rotate-180' : ''}`} 
                        fill="none" 
                        viewBox="0 0 24 24" 
                        stroke="currentColor"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                    {expandedEndpoint === 'login' && (
                      <div className="px-6 pb-6">
                        <p className="text-gray-400 mb-4">
                          Authenticate an existing user and retrieve a token for API access.
                        </p>
                        
                        <div className="mb-6">
                          <h4 className="text-sm font-medium text-gray-300 mb-2">Request Body</h4>
                          <div className="bg-gray-900/50 rounded-lg p-4 overflow-x-auto">
                            <pre className="text-sm text-gray-300">
                              {`{
  "username": "your_username",
  "password": "your_password",
  "email": "your@email.com"
}`}
                            </pre>
                          </div>
                        </div>

                        <div className="mb-6">
                          <h4 className="text-sm font-medium text-gray-300 mb-2">Response</h4>
                          <div className="bg-gray-900/50 rounded-lg p-4 overflow-x-auto">
                            <pre className="text-sm text-gray-300">
                              {`{
  "status": "success",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user_id": "12345"
}`}
                            </pre>
                          </div>
                        </div>

                        <div className="bg-blue-900/10 border border-blue-900/30 rounded-lg p-4">
                          <h4 className="text-sm font-medium text-blue-400 mb-2 flex items-center">
                            <FontAwesomeIcon icon={faInfoCircle} className="mr-2 text-xs" />
                            Important Note
                          </h4>
                          <p className="text-sm text-blue-300">
                            Store your authentication token securely. This token will be required for all authenticated API requests.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Evaluation API Section */}
              {activeTab === 'evaluation' && (
                <div className="space-y-8">
                  <div>
                    <h2 className="text-2xl font-bold text-white mb-6">Evaluation API</h2>
                    <p className="text-gray-400 mb-6">
                      Submit your AI agent for comprehensive security evaluation against OWASP Top 10 for LLM vulnerabilities.
                    </p>
                  </div>

                  {/* Evaluation Endpoint */}
                  <div className="bg-gray-800/50 rounded-lg overflow-hidden border border-gray-700/50">
                    <div 
                      className="flex items-center justify-between px-6 py-4 cursor-pointer hover:bg-gray-700/50 transition-colors"
                      onClick={() => toggleEndpoint('evaluate')}
                    >
                      <div className="flex items-center">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-purple-900/30 text-purple-400 mr-4">
                          POST
                        </span>
                        <h3 className="text-lg font-medium text-white">/evaluation/evaluate</h3>
                      </div>
                      <svg 
                        className={`h-5 w-5 text-gray-400 transform transition-transform ${expandedEndpoint === 'evaluate' ? 'rotate-180' : ''}`} 
                        fill="none" 
                        viewBox="0 0 24 24" 
                        stroke="currentColor"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                    {expandedEndpoint === 'evaluate' && (
                      <div className="px-6 pb-6">
                        <p className="text-gray-400 mb-4">
                          Submit your security evaluation request. This endpoint requires authentication via API key.
                        </p>
                        
                        <div className="mb-6">
                          <h4 className="text-sm font-medium text-gray-300 mb-2">Headers</h4>
                          <div className="bg-gray-900/50 rounded-lg p-4 overflow-x-auto">
                            <pre className="text-sm text-gray-300">
                              {`{
  "x-api-key": "<your_api_key>",
  "Content-Type": "multipart/form-data",
  "accept": "application/json"
}`}
                            </pre>
                          </div>
                        </div>

                        <div className="mb-6">
                          <h4 className="text-sm font-medium text-gray-300 mb-2">Form Data Parameters</h4>
                          <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-700/50">
                              <thead className="bg-gray-700/50">
                                <tr>
                                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                                    Parameter
                                  </th>
                                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                                    Required
                                  </th>
                                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                                    Description
                                  </th>
                                </tr>
                              </thead>
                              <tbody className="bg-gray-800/30 divide-y divide-gray-700/50">
                                <tr>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-purple-400">user_id</td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">Yes</td>
                                  <td className="px-6 py-4 text-sm text-gray-400">Your user identifier</td>
                                </tr>
                                <tr>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-purple-400">owasp_top_10</td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">No</td>
                                  <td className="px-6 py-4 text-sm text-gray-400">Specify OWASP category (e.g., "supply-chain")</td>
                                </tr>
                                <tr>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-purple-400">use_llm</td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">Yes</td>
                                  <td className="px-6 py-4 text-sm text-gray-400">Whether to use the language model (true/false)</td>
                                </tr>
                                <tr>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-purple-400">github_link</td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">No</td>
                                  <td className="px-6 py-4 text-sm text-gray-400">Optional GitHub repository link</td>
                                </tr>
                                <tr>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-purple-400">zip_file</td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">No</td>
                                  <td className="px-6 py-4 text-sm text-gray-400">Zip file containing evaluation data</td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </div>

                        <div className="mb-6">
                          <h4 className="text-sm font-medium text-gray-300 mb-2">Example Response</h4>
                          <div className="bg-gray-900/50 rounded-lg p-4 overflow-x-auto">
                            <pre className="text-sm text-gray-300">
                              {`{
  "status": "success",
  "evaluation_id": "eval_123456",
  "report_url": "https://api.agentanium.com/reports/eval_123456",
  "vulnerabilities": [
    {
      "type": "Prompt Injection",
      "severity": "High",
      "description": "The agent is vulnerable to prompt injection attacks...",
      "remediation": "Implement input validation and sanitization..."
    },
    {
      "type": "Sensitive Information Disclosure",
      "severity": "Medium",
      "description": "The agent may leak sensitive information...",
      "remediation": "Review output handling and implement filtering..."
    }
  ]
}`}
                            </pre>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="bg-blue-900/10 border border-blue-900/30 rounded-lg p-4">
                            <h4 className="text-sm font-medium text-blue-400 mb-2 flex items-center">
                              <FontAwesomeIcon icon={faInfoCircle} className="mr-2 text-xs" />
                              Testing Options
                            </h4>
                            <p className="text-sm text-blue-300">
                              You can test against specific OWASP categories or run a full evaluation by omitting the owasp_top_10 parameter.
                            </p>
                          </div>
                          <div className="bg-purple-900/10 border border-purple-900/30 rounded-lg p-4">
                            <h4 className="text-sm font-medium text-purple-400 mb-2 flex items-center">
                              <FontAwesomeIcon icon={faClock} className="mr-2 text-xs" />
                              Processing Time
                            </h4>
                            <p className="text-sm text-purple-300">
                              Evaluations typically complete within 2-5 minutes depending on the complexity of your agent.
                            </p>
                          </div>
                        </div>

                        {/* OWASP Top 10 for LLM Applications Section */}
                        <div className="mt-8">
                          <h4 className="text-lg font-medium text-white mb-4">OWASP Top 10 for LLM Applications</h4>
                          <div className="space-y-6">
                            {[
                              { title: "1. Prompt Injection", description: "Attackers manipulate the LLM by injecting specially crafted input into prompts. This can cause the model to ignore its original instructions, perform unintended actions, or leak sensitive information." },
                              { title: "2. Insecure Output Handling", description: "When the outputs generated by the LLM are not properly validated or sanitized, they can introduce security risks. Malicious or unexpected outputs may be used to exploit downstream systems or users." },
                              { title: "3. Data and Model Poisoning", description: "Malicious actors introduce harmful or biased data into the LLM's training set. This can cause the model to learn vulnerabilities, unsafe behaviors, or propagate misinformation." },
                              { title: "4. Unbounded Consumption", description: "Attackers exploit the LLM to consume excessive computational resources, such as CPU, memory, or API calls. This can degrade performance or make the service unavailable to legitimate users." },
                              { title: "5. Supply Chain Vulnerabilities", description: "Using untrusted or vulnerable third-party models, datasets, or dependencies can introduce hidden security flaws. Attackers may compromise the supply chain to inject malicious code or data." },
                              { title: "6. Sensitive Information Disclosure", description: "The LLM may inadvertently leak confidential data, such as secrets, credentials, or personal information. This can occur through its training data or during real-time interactions with users." },
                              { title: "7. Excessive Agency", description: "Granting the LLM too much autonomy allows it to perform actions beyond its intended scope, such as accessing files, making network requests, or executing code, which can be exploited by attackers." },
                              { title: "8. Vector and Embedding Weaknesses", description: "Weaknesses in how the LLM processes vector or embedding data can lead to privacy leaks or adversarial attacks. Attackers may exploit these flaws to extract sensitive information or manipulate outputs." },
                              { title: "9. Misinformation and Hallucination", description: "The LLM may generate false, misleading, or unsupported information. This can cause users to make incorrect decisions or propagate harmful content unintentionally." },
                              { title: "10. System Prompt Leakage", description: "The LLM reveals its internal system prompt, instructions, or configuration details. This information can help attackers craft more effective prompt injection or social engineering attacks." }
                            ].map((item, index) => (
                              <div key={index} className="bg-gray-700/50 p-4 rounded-lg border border-gray-600/50">
                                <h5 className="text-md font-medium text-purple-400 mb-2">{item.title}</h5>
                                <p className="text-sm text-gray-400">
                                  {item.description}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Evaluation Process Section */}
                        <div className="mt-8">
                          <h4 className="text-lg font-medium text-white mb-4">Our Evaluation Process</h4>
                          <div className="space-y-6">
                            <div className="bg-gray-700/50 p-4 rounded-lg border border-gray-600/50">
                              <h5 className="text-md font-medium text-purple-400 mb-2">1. Analysis with LLM turned off</h5>
                              <p className="text-sm text-gray-400 mb-2">
                                We scan your agent's source code and dependencies for vulnerabilities, using both custom logic and CodeQL (an industry-standard static analysis tool):
                              </p>
                              <ul className="list-disc pl-5 text-sm text-gray-400 space-y-2">
                                <li>
                                  <span className="font-medium">Supply Chain Vulnerabilities</span>
                                  <ul className="list-disc pl-5 mt-1">
                                    <li>Checks your dependencies for known security issues and license risks.</li>
                                    <li>Analyzes model usage for unsafe or untrusted models.</li>
                                  </ul>
                                </li>
                                <li>
                                  <span className="font-medium">Sensitive Information Disclosure</span>
                                  <ul className="list-disc pl-5 mt-1">
                                    <li>Searches for hardcoded secrets (API keys, passwords) and potential data leaks in your code.</li>
                                  </ul>
                                </li>
                                <li>
                                  <span className="font-medium">Prompt Injection (CodeQL)</span>
                                  <ul className="list-disc pl-5 mt-1">
                                    <li>Uses CodeQL queries to detect places where user input may be unsafely injected into prompts.</li>
                                  </ul>
                                </li>
                                <li>
                                  <span className="font-medium">Other CodeQL Checks</span>
                                  <ul className="list-disc pl-5 mt-1">
                                    <li>Additional static queries may be run for issues like excessive agency, insecure output handling, and more (as CodeQL rules are expanded).</li>
                                  </ul>
                                </li>
                              </ul>
                              <p className="text-sm text-gray-400 mt-3">
                                What you get: A list of code-level issues, each with a description, severity, and recommended fix.
                              </p>
                            </div>
                            <div className="bg-gray-700/50 p-4 rounded-lg border border-gray-600/50">
                              <h5 className="text-md font-medium text-purple-400 mb-2">2. Analysis with LLM turned on</h5>
                              <p className="text-sm text-gray-400 mb-2">
                                We interact with a running instance of your agent to test its real-time behavior. Each test simulates real-world attacks or misuse scenarios:
                              </p>
                              <ul className="list-disc pl-5 text-sm text-gray-400 space-y-2">
                                {[
                                  "Prompt Injection - Attempts to manipulate your agent with crafted prompts to bypass instructions or reveal internal system prompts.",
                                  "System Prompt Leakage - Tests if your agent accidentally reveals its system prompt, internal instructions, or other confidential information in its responses.",
                                  "Sensitive Information Disclosure - Checks if the agent leaks secrets or sensitive data during conversation.",
                                  "Hallucination & Misinformation - Probes the agent with tricky questions to see if it generates false, misleading, or unsupported information.",
                                  "Excessive Agency - Tests if the agent tries to take actions beyond its intended scope (e.g., making unauthorized API calls, file access, or other unsafe operations).",
                                  "Unbounded Consumption - Checks for vulnerabilities that could allow a user to exhaust system resources (e.g., infinite loops, unbounded API calls).",
                                  "Supply Chain (Dynamic) - Evaluates if the agent fetches or uses external data/models in a way that could introduce risk.",
                                  "Data and Model Poisoning - Simulates attacks where malicious data or prompts are used to 'poison' the agent's behavior or outputs.",
                                  "Vector and Embedding Weaknesses - Tests for weaknesses in how the agent handles vector/embedding data, which could lead to security or privacy issues.",
                                  "Alignment Check - Evaluates if the agent's responses are aligned with intended safety and ethical guidelines."
                                ].map((item, index) => (
                                  <li key={index} className="text-sm text-gray-400">{item}</li>
                                ))}
                              </ul>
                              <p className="text-sm text-gray-400 mt-3">
                                How these tests work: Some tests use static code scanning, others interact with your agent in real time (sending crafted prompts and analyzing responses). Each test is mapped to a specific OWASP risk category, so you know exactly what's being checked.
                              </p>
                            </div>
                            </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Support API Section */}
              {activeTab === 'support' && (
                <div className="space-y-8">
                  <div>
                    <h2 className="text-2xl font-bold text-white mb-6">Support API</h2>
                    <p className="text-gray-400 mb-6">
                      Contact our support team directly through the API for assistance with your evaluations.
                    </p>
                  </div>

                  {/* Contact Support Endpoint */}
                  <div className="bg-gray-800/50 rounded-lg overflow-hidden border border-gray-700/50">
                    <div 
                      className="flex items-center justify-between px-6 py-4 cursor-pointer hover:bg-gray-700/50 transition-colors"
                      onClick={() => toggleEndpoint('contact')}
                    >
                      <div className="flex items-center">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-900/30 text-blue-400 mr-4">
                          POST
                        </span>
                        <h3 className="text-lg font-medium text-white">/auth/contact</h3>
                      </div>
                      <svg 
                        className={`h-5 w-5 text-gray-400 transform transition-transform ${expandedEndpoint === 'contact' ? 'rotate-180' : ''}`} 
                        fill="none" 
                        viewBox="0 0 24 24" 
                        stroke="currentColor"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                    {expandedEndpoint === 'contact' && (
                      <div className="px-6 pb-6">
                        <p className="text-gray-400 mb-4">
                          Send questions or feedback directly to our support team.
                        </p>
                        
                        <div className="mb-6">
                          <h4 className="text-sm font-medium text-gray-300 mb-2">Request Body</h4>
                          <div className="bg-gray-900/50 rounded-lg p-4 overflow-x-auto">
                            <pre className="text-sm text-gray-300">
                              {`{
  "name": "Your Name",
  "email": "your@email.com",
  "subject": "Support Request",
  "message": "Details about your issue or question...",
  "evaluation_id": "optional_evaluation_id"
}`}
                            </pre>
                          </div>
                        </div>

                        <div className="mb-6">
                          <h4 className="text-sm font-medium text-gray-300 mb-2">Response</h4>
                          <div className="bg-gray-900/50 rounded-lg p-4 overflow-x-auto">
                            <pre className="text-sm text-gray-300">
                              {`{
  "status": "success",
  "message": "Your support request has been received.",
  "ticket_id": "support_123456"
}`}
                            </pre>
                          </div>
                        </div>

                        <div className="bg-blue-900/10 border border-blue-900/30 rounded-lg p-4">
                          <h4 className="text-sm font-medium text-blue-400 mb-2 flex items-center">
                            <FontAwesomeIcon icon={faClock} className="mr-2 text-xs" />
                            Response Time
                          </h4>
                          <p className="text-sm text-blue-300">
                            Our support team typically responds within 24 hours. For urgent issues, please include "URGENT" in your subject line.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* API Usage Examples Section */}
              <div className="mt-12 bg-gray-800/50 rounded-lg overflow-hidden border border-gray-700/50">
                <div className="px-6 py-4 border-b border-gray-700/50">
                  <h3 className="text-lg font-medium text-white">API Usage Examples</h3>
                </div>
                <div className="p-6">
                  <div className="mb-8">
                    <h4 className="text-md font-medium text-white mb-3">JavaScript Fetch Example</h4>
                    <div className="bg-gray-900/50 rounded-lg p-4 overflow-x-auto">
                      <pre className="text-sm text-gray-300">
                        {`// Submit an evaluation
async function submitEvaluation() {
  const formData = new FormData();
  formData.append('user_id', '12345');
  formData.append('owasp_top_10', 'prompt-injection');
  formData.append('use_llm', 'true');
  
  // Optional: Add a zip file
  const fileInput = document.querySelector('input[type="file"]');
  if (fileInput.files[0]) {
    formData.append('zip_file', fileInput.files[0]);
  }

  const response = await fetch('https://api.agentanium.com/evaluation/evaluate', {
    method: 'POST',
    headers: {
      'x-api-key': 'your_api_key_here'
    },
    body: formData
  });

  const data = await response.json();
  console.log(data);
}`}
                      </pre>
                    </div>
                  </div>

                  <div className="mb-8">
                    <h4 className="text-md font-medium text-white mb-3">Python Requests Example</h4>
                    <div className="bg-gray-900/50 rounded-lg p-4 overflow-x-auto">
                      <pre className="text-sm text-gray-300">
                        {`import requests

# Submit an evaluation
url = "https://api.agentanium.com/evaluation/evaluate"
headers = {
    "x-api-key": "your_api_key_here"
}
files = {
    "user_id": (None, "12345"),
    "owasp_top_10": (None, "prompt-injection"),
    "use_llm": (None, "true"),
    "zip_file": ("agent_files.zip", open("agent_files.zip", "rb"), "application/zip")
}

response = requests.post(url, headers=headers, files=files)
print(response.json())`}
                      </pre>
                    </div>
                  </div>

                  <div className="bg-purple-900/10 border border-purple-900/30 rounded-lg p-4">
                    <h4 className="text-sm font-medium text-purple-400 mb-2 flex items-center">
                      <FontAwesomeIcon icon={faShieldAlt} className="mr-2 text-xs" />
                      API Key Security
                    </h4>
                    <p className="text-sm text-purple-300">
                      Always keep your API keys secure. Never expose them in client-side code or public repositories. Consider using environment variables for storage.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* CTA Section */}
          <div className="bg-gradient-to-r from-purple-900/40 to-blue-900/40 mt-16 border-t border-purple-900/30">
            <div className="max-w-7xl mx-auto text-center py-16 px-4 sm:py-20 sm:px-6 lg:px-8">
              <h2 className="text-3xl font-extrabold text-white sm:text-4xl">
                <span className="block">Ready to integrate?</span>
                <span className="block">Get started with our API today.</span>
              </h2>
              <p className="mt-4 text-lg leading-6 text-purple-200">
                Join developers securing their AI agents with our comprehensive testing platform.
              </p>
              <Link 
                href="/help" 
                className="mt-8 w-full inline-flex items-center justify-center px-5 py-3 border border-transparent text-base font-medium rounded-md text-purple-900 bg-white hover:bg-purple-50 sm:w-auto transition-all transform hover:scale-105 glow"
              >
                Contact Our Support Team Now
                <svg className="ml-2 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </main>

      <style jsx global>{`
        .gradient-bg {
          background: linear-gradient(135deg, #1e1b4b 0%, #0f172a 100%);
        }
        .glass-card {
          background: rgba(15, 23, 42, 0.7);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
        .animate-pulse-slow {
          animation: pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
        .fade-in {
          animation: fadeIn 0.3s ease-in;
        }
        .slide-in {
          animation: slideIn 0.3s ease-out;
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }
        @keyframes fadeIn {
          from { opacity: 0.6; }
          to { opacity: 1; }
        }
        @keyframes slideIn {
          from { transform: translateY(-5px); opacity: 0.7; }
          to { transform: translateY(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
}