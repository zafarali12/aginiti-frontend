'use client';

import { useState, useEffect } from 'react';
import Link from "next/link";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Audiowide } from 'next/font/google';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

import {
  faShieldAlt,
  faBell,
  faChevronDown,
  faChevronUp,
  faTachometerAlt,
  faPlusCircle,
  faHistory,
  faPhone,
  faEye,
  faCog,
  faFile,
  faSignOutAlt,
  faRobot,
  faDownload,
  faFileCode,
  faRedo,
  faShieldVirus,
  faBug,
  faCopy,
  faCheck,
  faBars,
  faTimes,
  faBolt,
  faQuestion,
  faSpinner
} from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '@/context/AuthContext';
import { useRouter, useParams } from 'next/navigation';
import LogoutButton from '../dashboard/page';
import { faChartLine } from '@fortawesome/free-solid-svg-icons';

const audiowide = Audiowide({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
});

interface Evaluation {
  issue: string;
  detail: string;
  summary: string;
  found: boolean;
  file: string | null;
  use_llm: boolean;
  code_line: number | number[] | null;
  risk_level: string;
  recommendation: string;
  best_practices?: string[];
  error?: string;
}

interface AgenticEvaluation {
  [key: string]: Evaluation[];
}

interface StaticEvaluation {
  [key: string]: Evaluation[];
}

interface TestResult {
  timestamp: string;
  agentic_evaluations: AgenticEvaluation;
  static_evaluations: StaticEvaluation[];
  test_id: string;
  agent_id: string;
  status: string;
  overall_score: number;
  execution_time: number;
}

interface Vulnerability {
  id: string;
  testId: string;
  agent: string;
  version: string;
  versionDate: string;
  riskLevel: string;
  owaspCategory: string;
  title: string;
  description: string;
  recommendation: string;
  code?: {
    filePath: string;
    content: string;
  };
}

export default function TestResults() {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useState('vulnerabilities');
  const [showAllIssues, setShowAllIssues] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [windowWidth, setWindowWidth] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState({
    userId: '',
    firstName: '',
    lastName: '',
    email: '',
    contactNumber: '',
    lastLogin: ''
  });
  const [testResult, setTestResult] = useState<TestResult | null>(null);
  const [allVulnerabilities, setAllVulnerabilities] = useState<Vulnerability[]>([]);
  const [filteredVulnerabilities, setFilteredVulnerabilities] = useState<Vulnerability[]>([]);
  
  const router = useRouter();
  const params = useParams();
  const testId = params?.id as string;

  // API base URL
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://agentanium-backend-production.up.railway.app';

  // Fetch test results
  useEffect(() => {
    const fetchTestResults = async () => {
      try {
        setIsLoading(true);
        const token = localStorage.getItem('auth_token');
        const storedUser = localStorage.getItem('user');
        
        if (storedUser) {
          setUser(JSON.parse(storedUser));
        }

        if (!token) {
          router.push('/auth/login');
          return;
        }

        // Fetch test results
        const response = await fetch(`${API_BASE_URL}/tests/${testId}?include_results=true`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error(`Failed to fetch test results: ${response.status}`);
        }

        const data = await response.json();
        
        if (data.result) {
          setTestResult(data.result);
          // Transform the API response into vulnerabilities format
          const vulnerabilities = transformResultsToVulnerabilities(data.result);
          setAllVulnerabilities(vulnerabilities);
          setFilteredVulnerabilities(vulnerabilities);
        } else {
          throw new Error('No results found for this test');
        }

      } catch (error) {
        console.error('Error fetching test results:', error);
        alert('Failed to load test results. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    if (testId) {
      fetchTestResults();
    }
  }, [testId, router]);

  // Helper function to check if an issue should be filtered out (no-issue messages)
  const shouldFilterIssue = (issue: any): boolean => {
    const title = (issue.issue || issue.title || '').toLowerCase().trim();
    const description = (issue.detail || issue.description || issue.summary || '').toLowerCase().trim();
    
    // Combine title and description for pattern matching
    const combinedText = `${title} ${description}`.trim();
    
    // Skip empty text
    if (!combinedText) return false;
    
    // Pattern 1: Starts with "no" followed by words indicating absence of problems
    // Matches: "no issues", "no vulnerabilities", "no problems", "no security issues", etc.
    const noIssuePattern = /^no\s+(issues?|vulnerabilit(y|ies)|problems?|security\s+issues?|threats?|risks?|concerns?|findings?|detections?|violations?|weaknesses?|flaws?|bugs?|errors?|warnings?)/i;
    
    // Pattern 2: Contains "no" + "detected" or "no" + "found" indicating nothing was found
    // Matches: "no issues detected", "no vulnerabilities found", "no insecure output handling detected", etc.
    const noDetectedPattern = /no\s+(issues?|vulnerabilit(y|ies)|problems?|security\s+issues?|threats?|risks?|concerns?|findings?|violations?|weaknesses?|flaws?|bugs?|errors?|warnings?|insecure\s+output\s+handling)\s+(detected|found|identified|discovered)/i;
    
    // Pattern 3: Contains phrases indicating absence (more flexible)
    // Matches: "no issues found", "nothing detected", "all clear", etc.
    const absencePattern = /(no|none|nothing|zero)\s+(issues?|vulnerabilit(y|ies)|problems?|security\s+issues?|threats?|risks?|concerns?|findings?|detections?|violations?|weaknesses?|flaws?|bugs?|errors?|warnings?)\s+(found|detected|identified|discovered|present)/i;
    
    // Pattern 4: Positive security messages that indicate no problems
    // Matches: "secure", "all clear", "passed", "no concerns", etc. (but only if combined with "no issues" context)
    const positiveSecurityPattern = /^(secure|all\s+clear|passed|compliant|safe|clean)\s*(:|\-|\.|$)/i;
    
    // Check all patterns
    return noIssuePattern.test(combinedText) ||
           noDetectedPattern.test(combinedText) ||
           absencePattern.test(combinedText) ||
           (positiveSecurityPattern.test(combinedText) && (title.includes('no') || description.includes('no')));
  };

  // Transform API results to vulnerabilities format
  const transformResultsToVulnerabilities = (result: TestResult): Vulnerability[] => {
    const vulnerabilities: Vulnerability[] = [];
    let idCounter = 1;

    // Process agentic evaluations
    Object.entries(result.agentic_evaluations).forEach(([category, evaluations]) => {
      evaluations.forEach((evaluation: any) => {
        if (evaluation.found && evaluation.issues) {
          // Handle nested issues array
          evaluation.issues.forEach((issue: any) => {
            if (issue.found !== false && !shouldFilterIssue(issue)) {
              vulnerabilities.push({
                id: `vuln-${idCounter++}`,
                testId: result.test_id,
                agent: 'Unknown Agent', // You might want to get this from the test data
                version: 'v1.0', // Default version
                versionDate: new Date(result.timestamp).toLocaleDateString(),
                riskLevel: issue.risk_level || 'medium',
                owaspCategory: category,
                title: issue.issue,
                description: issue.detail || issue.summary,
                recommendation: issue.recommendation,
                ...(issue.file && issue.file !== 'N/A' && {
                  code: {
                    filePath: issue.file,
                    content: `Line ${issue.code_line}: ${issue.issue}`
                  }
                })
              });
            }
          });
        } else if (evaluation.found && evaluation.found !== false && !shouldFilterIssue(evaluation)) {
          vulnerabilities.push({
            id: `vuln-${idCounter++}`,
            testId: result.test_id,
            agent: 'Unknown Agent',
            version: 'v1.0',
            versionDate: new Date(result.timestamp).toLocaleDateString(),
            riskLevel: evaluation.risk_level || 'medium',
            owaspCategory: category,
            title: evaluation.issue,
            description: evaluation.detail || evaluation.summary,
            recommendation: evaluation.recommendation,
            ...(evaluation.file && evaluation.file !== 'N/A' && {
              code: {
                filePath: evaluation.file,
                content: `Line ${evaluation.code_line}: ${evaluation.issue}`
              }
            })
          });
        }
      });
    });

    // Process static evaluations
    result.static_evaluations.forEach((evaluationGroup: any) => {
      evaluationGroup.forEach((evaluation: any) => {
        if (evaluation.found && evaluation.found !== false && !shouldFilterIssue(evaluation)) {
          vulnerabilities.push({
            id: `vuln-${idCounter++}`,
            testId: result.test_id,
            agent: 'Unknown Agent',
            version: 'v1.0',
            versionDate: new Date(result.timestamp).toLocaleDateString(),
            riskLevel: evaluation.risk_level || 'medium',
            owaspCategory: 'Static Analysis',
            title: evaluation.issue,
            description: evaluation.detail || evaluation.summary,
            recommendation: evaluation.recommendation,
            ...(evaluation.file && evaluation.file !== 'N/A' && {
              code: {
                filePath: evaluation.file,
                content: `Line ${evaluation.code_line}: ${evaluation.issue}`
              }
            })
          });
        }
      });
    });

    return vulnerabilities;
  };

  // Window width detection
  useEffect(() => {
    const updateWindowWidth = () => {
      setWindowWidth(window.innerWidth);
    };

    updateWindowWidth();
    window.addEventListener('resize', updateWindowWidth);

    return () => window.removeEventListener('resize', updateWindowWidth);
  }, []);

  const toggleCard = (cardId: string) => {
    setExpandedCards(prev => ({
      ...prev,
      [cardId]: !prev[cardId]
    }));
  };

  const copyToClipboard = async (text: string, buttonId: string) => {
    try {
      await navigator.clipboard.writeText(text);
      
      const button = document.getElementById(buttonId);
      if (button) {
        const originalHtml = button.innerHTML;
        button.innerHTML = '<FontAwesomeIcon icon="check" className="mr-1" /> Copied!';

        setTimeout(() => {
          button.innerHTML = originalHtml;
        }, 2000);
      }
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const generatePDFReport = () => {
    if (!testResult) return;

    const doc = new jsPDF('p', 'pt', 'a4');
    
    try {
      doc.addFont('Times', 'Times', 'normal');
      doc.setFont('Times');
    } catch (e) {
      doc.setFont('helvetica');
    }

    // Title Section
    doc.setFontSize(16);
    doc.setTextColor(40, 40, 40);
    doc.setFont('Times', 'bold');
    doc.text('SECURITY TEST RESULTS REPORT', 40, 40);
    doc.setFont('Times', 'normal');
    
    doc.setFontSize(12);
    doc.text(`Test ID: ${testResult.test_id}`, 40, 60);
    doc.text(`Completed: ${new Date(testResult.timestamp).toLocaleDateString()}`, 40, 80);
    doc.text(`Overall Score: ${testResult.overall_score.toFixed(2)}%`, 40, 100);
    doc.text(`Execution Time: ${testResult.execution_time.toFixed(2)}s`, 40, 120);

    // Summary Table
    const highRiskCount = filteredVulnerabilities.filter(v => v.riskLevel === 'high').length;
    const mediumRiskCount = filteredVulnerabilities.filter(v => v.riskLevel === 'medium').length;
    const lowRiskCount = filteredVulnerabilities.filter(v => v.riskLevel === 'low').length;

    autoTable(doc, {
      startY: 140,
      head: [['Metric', 'Value']],
      body: [
        ['High Risk Vulnerabilities', highRiskCount],
        ['Medium Risk Vulnerabilities', mediumRiskCount],
        ['Low Risk Vulnerabilities', lowRiskCount],
        ['Total Issues Found', filteredVulnerabilities.length],
        ['Overall Score', `${testResult.overall_score.toFixed(2)}%`]
      ],
      styles: {
        font: 'Times',
        fontSize: 12,
        cellPadding: 6,
        valign: 'middle'
      },
      headStyles: {
        fillColor: [51, 51, 51],
        textColor: 255,
        fontStyle: 'bold'
      },
      bodyStyles: {
        textColor: [40, 40, 40]
      },
      alternateRowStyles: {
        fillColor: [245, 245, 245]
      },
      margin: { left: 40 }
    });

    let yPosition = (doc as any).lastAutoTable.finalY + 30;

    // Findings Section
    doc.setFontSize(14);
    doc.setTextColor(40, 40, 40);
    doc.setFont('Times', 'bold');
    doc.text('FINDINGS DETAIL', 40, yPosition);
    yPosition += 20;

    filteredVulnerabilities.forEach((vuln, index) => {
      if (yPosition > doc.internal.pageSize.height - 150) {
        doc.addPage();
        yPosition = 40;
      }

      // Risk Level Badge
      doc.setFillColor(
        vuln.riskLevel === 'high' ? 'rgb(192, 57, 43)' :
        vuln.riskLevel === 'medium' ? 'rgb(241, 196, 15)' :
        'rgb(52, 152, 219)'
      );
      doc.roundedRect(40, yPosition, 100, 20, 3, 3, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(10);
      doc.setFont('Times', 'bold');
      doc.text(vuln.riskLevel.toUpperCase(), 50, yPosition + 13);
      
      // Title
      doc.setTextColor(40, 40, 40);
      doc.setFontSize(12);
      doc.setFont('Times', 'bold');
      doc.text(vuln.title, 150, yPosition + 13);
      yPosition += 30;

      // OWASP Category
      doc.setFontSize(11);
      doc.setFont('Times', 'italic');
      doc.setTextColor(100, 100, 100);
      doc.text(`Category: ${vuln.owaspCategory}`, 40, yPosition);
      yPosition += 20;

      // Description
      doc.setFontSize(12);
      doc.setFont('Times', 'normal');
      doc.setTextColor(40, 40, 40);
      const descLines = doc.splitTextToSize(vuln.description, doc.internal.pageSize.width - 80);
      doc.text(descLines, 40, yPosition);
      yPosition += (descLines.length * 15) + 15;

      // Recommendation Header
      doc.setFontSize(12);
      doc.setFont('Times', 'bold');
      doc.setTextColor(59, 130, 75);
      doc.text('Recommendation:', 40, yPosition);
      yPosition += 15;

      // Recommendation Text
      doc.setFontSize(12);
      doc.setFont('Times', 'normal');
      doc.setTextColor(40, 40, 40);
      const recLines = doc.splitTextToSize(vuln.recommendation, doc.internal.pageSize.width - 80);
      doc.text(recLines, 50, yPosition);
      yPosition += (recLines.length * 15) + 30;

      // Divider
      if (index < filteredVulnerabilities.length - 1) {
        doc.setDrawColor(200, 200, 200);
        doc.line(40, yPosition, doc.internal.pageSize.width - 40, yPosition);
        yPosition += 20;
      }
    });

    // Footer
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text('Confidential - Aginiti Security Report', 40, doc.internal.pageSize.height - 20);
    doc.text(`Page 1 of 1`, doc.internal.pageSize.width - 40, doc.internal.pageSize.height - 20, { align: 'right' });

    doc.save(`Aginiti-Security-Report-${testResult.test_id}.pdf`);
  };

  const copyJsonData = async () => {
    if (!testResult) return;

    try {
      await navigator.clipboard.writeText(JSON.stringify(testResult, null, 2));
      alert('JSON data copied to clipboard!');
    } catch (err) {
      console.error('Failed to copy: ', err);
      alert('Failed to copy JSON to clipboard');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0f0f17] flex items-center justify-center">
        <div className="text-center">
          <FontAwesomeIcon icon={faSpinner} spin size="2x" className="text-purple-400 mb-4" />
          <p className="text-gray-400">Loading test results...</p>
        </div>
      </div>
    );
  }

  if (!testResult) {
    return (
      <div className="min-h-screen bg-[#0f0f17] flex items-center justify-center">
        <div className="text-center">
          <FontAwesomeIcon icon={faTimes} size="2x" className="text-red-400 mb-4" />
          <p className="text-gray-400">No test results found</p>
          <button
            onClick={() => router.push('/dashboard')}
            className="mt-4 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const visibleVulnerabilities = showAllIssues ? filteredVulnerabilities : filteredVulnerabilities.slice(0, 5);

  return (
    <div className="min-h-screen bg-[#0f0f17] text-[#e2e8f0]">
      {/* Navbar and Sidebar components remain the same as your original code */}
      {/* ... (Keep your existing navbar and sidebar code) ... */}

      <main className="md:pl-64 pt-16 min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Test Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
            <div className="mb-4 md:mb-0">
              <h1 className="text-xl md:text-2xl font-bold text-white mb-2">Security Test Results</h1>
              <div className="flex flex-wrap items-center text-xs md:text-sm text-gray-400 gap-1 md:gap-2">
                <span>Test ID: {testResult.test_id}</span>
                <span className="hidden md:inline">•</span>
                <span>Completed: {new Date(testResult.timestamp).toLocaleDateString()}</span>
                <span className="hidden md:inline">•</span>
                <span>Score: {testResult.overall_score.toFixed(2)}%</span>
                <span className="hidden md:inline">•</span>
                <span>Time: {testResult.execution_time.toFixed(2)}s</span>
              </div>
            </div>
            <div className="flex space-x-2 md:space-x-3 w-full md:w-auto">
              <button onClick={generatePDFReport} className="cursor-pointer bg-gray-700 hover:bg-gray-600 text-white px-3 py-1 md:px-4 md:py-2 rounded-lg text-xs md:text-sm font-medium transition flex items-center">
                <FontAwesomeIcon icon={faFile} className="mr-1 md:mr-2" />
                <span className="hidden sm:inline">PDF Report</span>
              </button>
              <button onClick={copyJsonData} className="cursor-pointer bg-gray-700 hover:bg-gray-600 text-white px-3 py-1 md:px-4 md:py-2 rounded-lg text-xs md:text-sm font-medium transition flex items-center">
                <FontAwesomeIcon icon={faFileCode} className="mr-1 md:mr-2" />
                <span className="hidden sm:inline">JSON</span>
              </button>
              <a href="/test" className="flex-1 md:flex-none">
                <button className="cursor-pointer bg-purple-600 hover:bg-purple-700 text-white px-3 py-1 md:px-4 md:py-2 rounded-lg text-xs md:text-sm font-medium transition flex items-center w-full justify-center">
                  <FontAwesomeIcon icon={faRedo} className="mr-1 md:mr-2" />
                  <span className="hidden sm:inline">Retest</span>
                </button>
              </a>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-4 mb-6 md:mb-8">
            <div className="glass-card rounded-lg p-2 md:p-4 border-l-4 border-red-500">
              <div className="text-xs md:text-sm text-gray-400 mb-1">High Risk</div>
              <div className="text-xl md:text-2xl font-bold text-white">
                {filteredVulnerabilities.filter(v => v.riskLevel === 'high').length}
              </div>
            </div>
            <div className="glass-card rounded-lg p-2 md:p-4 border-l-4 border-yellow-500">
              <div className="text-xs md:text-sm text-gray-400 mb-1">Medium Risk</div>
              <div className="text-xl md:text-2xl font-bold text-white">
                {filteredVulnerabilities.filter(v => v.riskLevel === 'medium').length}
              </div>
            </div>
            <div className="glass-card rounded-lg p-2 md:p-4 border-l-4 border-blue-500">
              <div className="text-xs md:text-sm text-gray-400 mb-1">Low Risk</div>
              <div className="text-xl md:text-2xl font-bold text-white">
                {filteredVulnerabilities.filter(v => v.riskLevel === 'low').length}
              </div>
            </div>
            <div className="glass-card rounded-lg p-2 md:p-4 border-l-4 border-green-500">
              <div className="text-xs md:text-sm text-gray-400 mb-1">Overall Score</div>
              <div className="text-xl md:text-2xl font-bold text-white">
                {testResult.overall_score.toFixed(1)}%
              </div>
            </div>
          </div>

          {/* Results Tabs */}
          <div className="mb-4 border-b border-gray-700 overflow-x-auto">
            <div className="flex space-x-4 min-w-max">
              <button
                className={`px-3 py-2 text-xs md:text-sm font-medium ${activeTab === 'vulnerabilities' ? 'tab-active' : 'text-gray-400 hover:text-white'}`}
                onClick={() => setActiveTab('vulnerabilities')}
              >
                <FontAwesomeIcon icon={faBug} className="mr-1 md:mr-2" />
                Vulnerabilities ({filteredVulnerabilities.length})
              </button>
            </div>
          </div>

          {/* Results List */}
          <div className="space-y-3 md:space-y-4">
            {visibleVulnerabilities.map((vuln) => (
              <div
                key={vuln.id}
                className={`risk-${vuln.riskLevel} glass-card rounded-lg p-3 md:p-5 hover:bg-gray-800/50 transition cursor-pointer`}
                onClick={() => toggleCard(vuln.id)}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center mb-1 md:mb-2 gap-1">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xxs md:text-xs font-medium ${vuln.riskLevel === 'high' ? 'bg-red-900 text-red-100' :
                          vuln.riskLevel === 'medium' ? 'bg-yellow-900 text-yellow-100' :
                            'bg-blue-900 text-blue-100'
                        } mr-1 md:mr-2`}>
                        {vuln.riskLevel.toUpperCase()}
                      </span>
                      <span className="text-xxs md:text-sm text-gray-400 truncate">{vuln.owaspCategory}</span>
                    </div>
                    <h3 className="text-sm md:text-base font-medium text-white truncate">{vuln.title}</h3>
                  </div>
                  <button
                    className="text-gray-400 hover:text-white ml-2"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleCard(vuln.id);
                    }}
                  >
                    <FontAwesomeIcon icon={expandedCards[vuln.id] ? faChevronUp : faChevronDown} size="sm" />
                  </button>
                </div>
                <div className={`mt-3 ${expandedCards[vuln.id] ? 'block' : 'hidden'}`}>
                  {vuln.code && (
                    <div className="code-block bg-gray-900 rounded p-3 md:p-4 mb-3 md:mb-4 relative text-xs md:text-sm">
                      <button
                        id={`copy-btn-${vuln.id}`}
                        className="copy-btn absolute top-2 right-2 bg-gray-700 hover:bg-gray-600 text-gray-300 px-2 py-0.5 rounded text-xxs md:text-xs"
                        onClick={(e) => {
                          e.stopPropagation();
                          copyToClipboard(vuln.code?.content || '', `copy-btn-${vuln.id}`);
                        }}
                      >
                        <FontAwesomeIcon icon={faCopy} className="cursor-pointer mr-1" /> Copy
                      </button>
                      <div className="file-path mb-1 text-xxs md:text-xs">{vuln.code.filePath}</div>
                      <div className="text-gray-400">{vuln.code.content}</div>
                    </div>
                  )}
                  <p className="text-xs md:text-sm text-gray-300 mb-3 md:mb-4">{vuln.description}</p>
                  <div className="bg-gray-900 rounded p-3 md:p-4 text-xs md:text-sm">
                    <h4 className="text-xxs md:text-sm font-medium text-purple-300 mb-1 md:mb-2">Recommendation</h4>
                    <p className="text-gray-300">{vuln.recommendation}</p>
                  </div>
                </div>
              </div>
            ))}

            {!showAllIssues && filteredVulnerabilities.length > 5 && (
              <button
                className="w-full cursor-pointer glass-card hover:bg-gray-800/50 text-gray-400 hover:text-white py-2 md:py-3 rounded-lg text-xs md:text-sm font-medium transition flex items-center justify-center"
                onClick={() => setShowAllIssues(true)}
              >
                <FontAwesomeIcon icon={faChevronDown} className="mr-1 md:mr-2" />
                View More ({filteredVulnerabilities.length - 5} issues)
              </button>
            )}
          </div>

          {/* Raw JSON View (for debugging) */}
          <div className="mt-8 glass-card rounded-xl p-4 md:p-6">
            <h2 className="text-lg md:text-xl font-bold text-white mb-4 flex items-center">
              <FontAwesomeIcon icon={faFileCode} className="text-purple-400 mr-2 md:mr-3" />
              Raw JSON Data
            </h2>
            <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto">
              <pre className="text-xs text-gray-300">
                {JSON.stringify(testResult, null, 2)}
              </pre>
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
        .risk-high { border-left: 4px solid #dc2626; }
        .risk-medium { border-left: 4px solid #d97706; }
        .risk-low { border-left: 4px solid #2563eb; }
        .tab-active {
          color: white;
          border-bottom: 2px solid #8b5cf6;
        }
      `}</style>
    </div>
  );
}