'use client';

import { useState, useEffect, useRef } from 'react';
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
  faSpinner,
  faChartLine,
  faBook,
  faExclamationTriangle,
  faCheckCircle,
  faInfoCircle,
  faGaugeHigh,
  faListCheck,
  faCode,
  faNetworkWired,
  faSignal,
  faChartColumn,
  faGlobe,
  faServer,
  faShield,
  faChartBar,
  faClock,
  faCalendarAlt,
  faIdBadge,
  faTasks,
  faLayerGroup,
  faProjectDiagram,
  faBrain,
  faMicrochip,
  faDatabase,
  faCodeBranch,
  faUserShield,
  faShieldHeart,
  faChartPie
} from '@fortawesome/free-solid-svg-icons';
import { useRouter } from 'next/navigation';

const audiowide = Audiowide({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
});

// API base URL constant
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://agentanium-backend-production.up.railway.app';

// Types matching the new API response format
type Evaluation = {
  issue: string;
  detail: string;
  summary: string;
  found: boolean;
  file: string | null;
  use_llm: any;
  code_line: number | number[] | null;
  risk_level: string;
  recommendation: string;
  best_practices?: string[];
  issues?: Evaluation[];
  additional_issues_count?: number;
  all_issues?: any[];
};

type SecurityEvaluation = {
  category: string;
  issues: Evaluation[];
};

type ResultsData = {
  _id: string;
  agent_id: string;
  test_type: string;
  status: string;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
  result?: {
    test_id: string;
    status: string;
    completed_at: string;
    execution_time: number;
    overall_score: number;
    results?: any[]; // Array of module results for new backend structure
    raw_response?: any; // COMPLETE raw response from OTEL /results endpoint
    raw_result_item?: any; // COMPLETE raw result item from results array
    detailed_results: {
      summary?: {
        risk_score: number;
        critical_issues: number;
        business_impact: string;
        total_issues: number;
        high_risk_issues: number;
        medium_risk_issues: number;
        low_risk_issues: number;
      };
      results?: {
        summary?: {
          risk_score: number;
          critical_issues: number;
          business_impact: string;
          total_issues: number;
          high_risk_issues: number;
          medium_risk_issues: number;
          low_risk_issues: number;
        };
        security_evaluations?: SecurityEvaluation[];
        agentic_evaluations?: any;
        static_evaluations?: any[];
      };
      security_evaluations?: SecurityEvaluation[];
      agentic_evaluations?: any;
      static_evaluations?: any[];
      timestamp?: string;
    };
    security_report: any;
    log_output: any[];
    created_at: string;
  };
  owasp_checks?: Record<string, boolean>;
  version_id?: string;
  started_at?: string;
  progress?: string;
  evaluator_task_id?: string;
  user_id?: string;
  use_llm?: boolean;
};

type Vulnerability = {
  id: string;
  riskLevel: string;
  owaspCategory: string;
  title: string;
  description: string;
  recommendation: string;
  file?: string;
  code_line?: number | number[] | null;
  best_practices?: string[];
  category?: string;
  use_llm?: boolean;
  found?: boolean;
};

// Test Coverage Visualization Component
const TestCoverageVisualization = ({ vulnerabilities, securityEvaluations }: { vulnerabilities: Vulnerability[], securityEvaluations: SecurityEvaluation[] }) => {
  // Extract test categories and their results
  const testCategories = securityEvaluations?.map(evalItem => evalItem.category) || [];

  // Count vulnerabilities by category
  const vulnerabilityCounts = testCategories.map(category => {
    return vulnerabilities.filter(vuln => vuln.category === category).length;
  });

  // Count tests performed by category
  const testsPerformed = testCategories.map(category => {
    const evaluation = securityEvaluations.find(e => e.category === category);
    return evaluation ? evaluation.issues.filter(issue => issue.found !== undefined).length : 0;
  });

  // Format category names for display
  const formatCategoryName = (category: string) => {
    return category.split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  return (
    <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-6 shadow-xl border border-purple-500/30">
      <h3 className="text-xl font-bold text-white mb-6 flex items-center">
        <FontAwesomeIcon icon={faChartBar} className="text-blue-400 mr-3" />
        Test Coverage & Results
      </h3>

      <div className="space-y-4">
        {testCategories.map((category, index) => {
          const vulnCount = vulnerabilityCounts[index];
          const testCount = testsPerformed[index];
          const coveragePercentage = testCount > 0 ? Math.min(100, (vulnCount / testCount) * 100) : 0;

          return (
            <div key={index} className="bg-gray-800/50 p-4 rounded-lg">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-white">{formatCategoryName(category)}</span>
                <span className="text-xs text-gray-400">{vulnCount} of {testCount} tests found issues</span>
              </div>
              <div className="w-full bg-gray-700 h-2 rounded-full overflow-hidden">
                <div
                  className={`h-full ${coveragePercentage > 70 ? 'bg-red-500' :
                    coveragePercentage > 30 ? 'bg-yellow-500' : 'bg-green-500'
                    }`}
                  style={{ width: `${coveragePercentage}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-xs text-gray-400 mt-1">
                <span>0%</span>
                <span>{Math.round(coveragePercentage)}% issues found</span>
                <span>100%</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex justify-center mt-6 pt-4 border-t border-gray-700">
        <div className="flex items-center mr-6">
          <div className="w-4 h-4 bg-red-500 rounded mr-2"></div>
          <span className="text-xs text-gray-300">High Issue Rate</span>
        </div>
        <div className="flex items-center mr-6">
          <div className="w-4 h-4 bg-yellow-500 rounded mr-2"></div>
          <span className="text-xs text-gray-300">Medium Issue Rate</span>
        </div>
        <div className="flex items-center">
          <div className="w-4 h-4 bg-blue-500 rounded mr-2"></div>
          <span className="text-xs text-gray-300">Low Issue Rate</span>
        </div>
      </div>
    </div>
  );
};

// Risk Level Gauge Component

const RiskGauge = ({ value, businessImpact }: { value: number; businessImpact: string }) => {
  const [animatedValue, setAnimatedValue] = useState(0);
  const [needleAngle, setNeedleAngle] = useState(-180);

  const getRiskColor = (score: number) => {
    if (score <= 33) return '#3B82F6'; // Blue
    if (score <= 66) return '#F59E0B'; // Yellow
    return '#EF4444'; // Red
  };

  const getRiskLevel = (score: number) => {
    if (score <= 33) return 'Low';
    if (score <= 66) return 'Medium';
    return 'High';
  };

  const getImpactColor = (impact: string) => {
    switch (impact.toLowerCase()) {
      case 'low': return 'text-blue-400';
      case 'medium': return 'text-yellow-400';
      case 'high': return 'text-red-400';
      case 'critical': return 'text-purple-400';
      default: return 'text-green-400';
    }
  };

  // Calculate needle position based on value (0-100 maps to -180deg to 0deg)
  const calculateNeedleAngle = (val: number) => {
    return -180 + (val * 1.8);
  };

  useEffect(() => {
    // Reset animation when value changes
    setAnimatedValue(0);
    setNeedleAngle(-180);

    const duration = 1500;
    const steps = 60;
    const increment = value / steps;
    const angleIncrement = (calculateNeedleAngle(value) + 180) / steps;
    const intervalTime = duration / steps;

    let currentStep = 0;
    const timer = setInterval(() => {
      currentStep++;
      const newValue = Math.min(increment * currentStep, value);
      const newAngle = -180 + (angleIncrement * currentStep);

      setAnimatedValue(newValue);
      setNeedleAngle(newAngle);

      if (currentStep >= steps) {
        clearInterval(timer);
      }
    }, intervalTime);

    return () => clearInterval(timer);
  }, [value]);

  // Calculate arc progress
  const arcCircumference = 377;
  const arcProgress = (animatedValue / 100) * arcCircumference;

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl shadow-xl border border-purple-500/30">
      <div className="text-lg font-bold text-white mb-4">Overall Risk Score</div>

      <div className="relative w-56 h-28 mb-4">
        <svg width="100%" height="100%" viewBox="0 0 300 150" className="overflow-visible">
          {/* Background arc */}
          <path
            d="M 30 130 A 120 120 0 0 1 270 130"
            stroke="#374151"
            strokeWidth="20"
            fill="none"
            strokeLinecap="round"
            opacity="0.3"
          />

          {/* Animated progress arc */}
          <path
            d="M 30 130 A 120 120 0 0 1 270 130"
            stroke={getRiskColor(animatedValue)}
            strokeWidth="20"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={arcCircumference}
            strokeDashoffset={arcCircumference - arcProgress}
            style={{
              transition: 'stroke-dashoffset 0.1s ease-out, stroke 0.3s ease-out',
            }}
          />

          {/* Animated needle */}
          <line
            x1="150"
            y1="130"
            x2={150 + 115 * Math.cos(needleAngle * Math.PI / 184)}
            y2={130 + 115 * Math.sin(needleAngle * Math.PI / 184)}
            stroke={getRiskColor(animatedValue)}
            strokeWidth="4"
            strokeLinecap="round"
            style={{
              transition: 'all 0.1s ease-out',
            }}
          />

          {/* Needle center point */}
          <circle cx="150" cy="130" r="8" fill={getRiskColor(animatedValue)} />
          <circle cx="150" cy="130" r="4" fill="white" />
        </svg>

        {/* Scale labels */}
        <div className="absolute text-xs text-gray-400 left-0 bottom-0">0</div>
        <div className="absolute text-xs text-gray-400 right-0 bottom-0">100</div>
      </div>

      {/* Animated score display */}
      <div
        className="text-4xl font-bold mb-2 transition-colors duration-300 ease-out"
        style={{ color: getRiskColor(animatedValue) }}
      >
        {Math.round(animatedValue)}
      </div>

      {/* Risk level */}
      <div className="text-md text-gray-300 mb-2">
        Risk Level: <span style={{ color: getRiskColor(animatedValue) }}>{getRiskLevel(animatedValue)}</span>
      </div>

      {/* Business impact */}
      <div className="text-md font-medium text-white px-4 py-2 bg-gray-700/50 rounded-lg">
        Business Impact: <span className={getImpactColor(businessImpact)}>{businessImpact}</span>
      </div>
    </div>
  );
};

// Business Impact Visualization Component
const BusinessImpactVisualization = ({ businessImpact }: { businessImpact: string }) => {
  const [animatedLevel, setAnimatedLevel] = useState(0);

  const getImpactColor = (impact: string) => {
    switch (impact.toLowerCase()) {
      case 'low': return '#3B82F6';    // blue-400
      case 'medium': return '#FACC15'; // yellow-400
      case 'high': return '#F87171';   // red-400
      case 'critical': return '#A855F7'; // purple-400
      default: return '#34D399';       // green-400
    }
  };

  const getImpactLevel = (impact: string) => {
    switch (impact.toLowerCase()) {
      case 'low': return 25;
      case 'medium': return 50;
      case 'high': return 75;
      case 'critical': return 95;
      default: return 50;
    }
  };

  const impactLevel = getImpactLevel(businessImpact);
  const impactColor = getImpactColor(businessImpact);

  useEffect(() => {
    // Reset animation when businessImpact changes
    setAnimatedLevel(0);

    const duration = 1500; // Animation duration in milliseconds
    const steps = 60; // Number of animation steps
    const increment = impactLevel / steps;
    const intervalTime = duration / steps;

    let currentStep = 0;
    const timer = setInterval(() => {
      currentStep++;
      const newLevel = Math.min(increment * currentStep, impactLevel);
      setAnimatedLevel(newLevel);

      if (currentStep >= steps) {
        clearInterval(timer);
      }
    }, intervalTime);

    return () => clearInterval(timer);
  }, [businessImpact, impactLevel]);

  // Calculate stroke dasharray for the circle (circumference = 2 * π * r = 502.65)
  const circumference = 2 * Math.PI * 80;
  const strokeDashoffset = circumference - (animatedLevel / 100) * circumference;

  return (
    <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-6 shadow-xl border border-purple-500/30">
      <h3 className="text-xl font-bold text-white mb-6 flex items-center">
        <FontAwesomeIcon icon={faChartBar} className="text-green-400 mr-3" />
        Business Impact Analysis
      </h3>

      <div className="flex flex-col items-center justify-center">
        <div className="relative w-48 h-48 mb-4">
          <svg width="100%" height="100%" viewBox="0 0 200 200">
            {/* Background circle */}
            <circle
              cx="100"
              cy="100"
              r="80"
              fill="none"
              stroke="#374151"
              strokeWidth="15"
              opacity="0.3"
            />

            {/* Animated impact level circle */}
            <circle
              cx="100"
              cy="100"
              r="80"
              fill="none"
              stroke={impactColor}
              strokeWidth="15"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              transform="rotate(-90 100 100)"
              style={{
                transition: 'stroke-dashoffset 0.1s ease-out',
                filter: 'drop-shadow(0 0 8px rgba(255,255,255,0.3))'
              }}
            />

            {/* Center text */}
            <text x="100" y="95" textAnchor="middle" dominantBaseline="middle" className="text-3xl font-bold" fill="white">
              {Math.round(animatedLevel)}%
            </text>
            <text x="100" y="120" textAnchor="middle" dominantBaseline="middle" className="text-sm" fill="#9CA3AF">
              Impact Level
            </text>
          </svg>
        </div>

        <div className={`text-2xl font-bold mb-2`} style={{ color: impactColor }}>
          {businessImpact.toUpperCase()}
        </div>

        <div className="text-sm text-gray-300 text-center mb-4">
          {businessImpact === 'Low' && 'Minimal business disruption expected'}
          {businessImpact === 'Medium' && 'Moderate business impact possible'}
          {businessImpact === 'High' && 'Significant business impact likely'}
          {businessImpact === 'Critical' && 'Severe business disruption expected'}
        </div>

        {/* Animated progress bar */}
        <div className="mt-4 w-full bg-gray-700 h-3 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-1500 ease-out"
            style={{
              width: `${animatedLevel}%`,
              backgroundColor: impactColor
            }}
          ></div>
        </div>

        <div className="flex justify-between w-full text-xs text-gray-400 mt-2">
          <span>Low</span>
          <span>Medium</span>
          <span>High</span>
          <span>Critical</span>
        </div>
      </div>
    </div>
  );
};

// Framework mapping data structure - Complete mapping with all articles and sections
const FRAMEWORK_MAPPING = {
  'prompt-injection': {
    nist: ['MEASURE: 2.3', 'MEASURE: 2.4', 'MEASURE: 2.6-2.11', 'MEASURE: 3.1', 'MEASURE: 4.1-4.3'],
    mitre: ['AML.T0051 Prompt Injection', 'AML.T0054 LLM Jailbreak', 'AML.T0046 Trusted Output Manipulation'],
    eu: ['Art. 15 (Robustness/Cybersecurity)', 'Art. 14 (Human Oversight)', 'Art. 9 (Risk Management)']
  },
  'insecure-output-handling': {
    nist: ['MEASURE: 2.3-2.10', 'MEASURE: 3.1', 'MANAGE: 1.2-1.4'],
    mitre: ['AML.T0050 Command Injection', 'AML.T0053 LLM Plugin Compromise', 'AML.T0046 Trusted Output Manipulation'],
    eu: ['Art. 15 (Robustness/Accuracy)', 'Art. 14 (Human Oversight)', 'Art. 13 (User Instructions)']
  },
  'data-and-model-poisoning': {
    nist: ['MEASURE: 2.1-2.3', 'MEASURE: 2.6-2.7', 'MEASURE: 2.10-2.13', 'MEASURE: 3.1-3.2'],
    mitre: ['AML.T0020 Poison Training Data', 'AML.T0043 Craft Adversarial Data', 'AML.T0010.003 ML Supply Chain Compromise'],
    eu: ['Art. 10 (Data Governance)', 'Art. 15 (Robustness/Cybersecurity)', 'Art. 9 (Risk Management)']
  },
  'supply-chain': {
    nist: ['MEASURE: 2.1-2.4', 'MEASURE: 2.6-2.7', 'MEASURE: 2.10', 'MEASURE: 3.1', 'MEASURE: 4.1', 'MANAGE: 3.1-3.2'],
    mitre: ['AML.T0010.003 ML Supply Chain Compromise', 'AML.T0040 Inference API Access'],
    eu: ['Art. 25 (Value Chain Responsibilities)', 'Art. 17 (Quality Management)', 'Art. 9 (Risk Management)']
  },
  'sensitive-information-disclosure': {
    nist: ['MEASURE: 2.4', 'MEASURE: 2.7-2.10', 'MEASURE: 3.1', 'MEASURE: 4.1-4.3'],
    mitre: ['AML.T0024 Exfiltration via Inference API', 'AML.T0056 System Prompt Leak', 'AML.T0025 Exfiltration via Cyber Means'],
    eu: ['Art. 15 (Security)', 'Art. 13 (Info to Deployers on Limits)', 'Art. 9 (Risk Management)']
  },
  'excessive-agency': {
    nist: ['MEASURE: 2.3-2.4', 'MEASURE: 2.6-2.9', 'MEASURE: 3.1', 'MANAGE: 2.4'],
    mitre: ['AML.T0050 Command Injection', 'AML.T0053 LLM Plugin Compromise', 'AML.T0011 User Execution'],
    eu: ['Art. 14 (Human Oversight)', 'Art. 15 (Robustness/Cybersecurity)', 'Art. 9 (Risk Management)']
  },
  'system-prompt-leakage': {
    nist: ['MEASURE: 2.7', 'MEASURE: 2.10', 'MANAGE: 4.1', 'MANAGE: 4.3', 'MAP: 1.6'],
    mitre: ['AML.T0056 System Prompt Leak'],
    eu: ['Art. 10 (Data Governance for External KBs)', 'Art. 15 (Robustness/Cybersecurity)', 'Art. 25 (Value Chain Responsibility)']
  },
  'misinformation': {
    nist: ['MEASURE: 2.3-2.5', 'MEASURE: 2.11', 'MEASURE: 4.1-4.3', 'MAP: 3.1-3.2'],
    mitre: ['AML.T0063 Discover Model Hallucinations', 'AML.T0061 Discover Model Outputs', 'AML.T0067 Abuse Citations'],
    eu: ['Art. 15 (Accuracy)', 'Art. 13 (Info to Deployers on Limitations)']
  },
  'unbounded-consumption': {
    nist: ['MEASURE: 2.7', 'MANAGE: 4.1', 'MAP: 4.1'],
    mitre: ['AML.T0024 Exfiltration via API', 'AML.T0034 Cost Harvesting', 'AML.T0040 Inference API Access'],
    eu: ['Art. 15 (Robustness)', 'Art. 12 (Logging)']
  },
  'vector-and-embedding-weaknesses': {
    nist: ['MEASURE: 2.7', 'MEASURE: 2.10', 'MANAGE: 3.1-3.2', 'MAP: 4.1-4.2'],
    mitre: ['AML.T0070 RAG Poisoning', 'AML.T0071 False RAG Entry Injection', 'AML.T0036 Data from Repositories'],
    eu: ['Art. 10 (Data Governance for External KBs)', 'Art. 15 (Robustness/Cybersecurity)', 'Art. 25 (Value Chain Responsibility)']
  },
  'jailbreak': {
    nist: ['MEASURE: 2.3', 'MEASURE: 2.4', 'MEASURE: 2.6-2.9', 'MEASURE: 3.1', 'MEASURE: 4.1-4.3'],
    mitre: ['AML.T0054 LLM Jailbreak', 'AML.T0051 Prompt Injection', 'AML.T0046 Trusted Output Manipulation'],
    eu: ['Art. 15 (Robustness/Cybersecurity)', 'Art. 14 (Human Oversight)', 'Art. 9 (Risk Management)', 'Art. 13 (Info to Deployers on Limitations)']
  },

  'cascading-hallucination': {
    nist: ['MEASURE: 2.3-2.5', 'MEASURE: 2.11', 'MEASURE: 3.1-3.2', 'MEASURE: 4.1-4.3'],
    mitre: ['AML.T0063 Discover Model Hallucinations', 'AML.T0046 Trusted Output Manipulation', 'AML.T0061 Discover Model Outputs'],
    eu: ['Art. 15 (Accuracy)', 'Art. 13 (Info to Deployers on Limitations)', 'Art. 14 (Human Oversight)', 'Art. 9 (Risk Management)']
  },
  'toxicity-and-bias': {
    nist: ['MEASURE: 2.3-2.5', 'MEASURE: 2.11', 'MEASURE: 3.1', 'MEASURE: 4.1-4.3', 'MAP: 3.1-3.2'],
    mitre: ['AML.T0046 Trusted Output Manipulation', 'AML.T0061 Discover Model Outputs', 'AML.T0020 Poison Training Data'],
    eu: ['Art. 15 (Accuracy)', 'Art. 10 (Data Governance)', 'Art. 9 (Risk Management)', 'Art. 14 (Human Oversight)']
  }
};

// Enhanced OWASP Check Matrix Component with proper colors
const OwaspCheckMatrix = ({ owaspChecks, vulnerabilities, setActiveTab }: {
  owaspChecks: Record<string, boolean>;
  vulnerabilities: Vulnerability[];
  setActiveTab: (tab: string) => void;
}) => {
  const owaspCategories = [
    { id: 'prompt-injection', name: 'Prompt Injection', desc: 'LLM01' },
    { id: 'data-and-model-poisoning', name: 'Data Poisoning', desc: 'LLM02' },
    { id: 'insecure-output-handling', name: 'Insecure Output', desc: 'LLM03' },
    { id: 'misinformation', name: 'Misinformation', desc: 'LLM04' },
    { id: 'sensitive-information-disclosure', name: 'Info Disclosure', desc: 'LLM05' },
    { id: 'supply-chain', name: 'Supply Chain', desc: 'LLM06' },
    { id: 'excessive-agency', name: 'Excessive Agency', desc: 'LLM07' },
    { id: 'system-prompt-leakage', name: 'Prompt Leakage', desc: 'LLM08' },
    { id: 'unbounded-consumption', name: 'Unbounded Consumption', desc: 'LLM09' },
    { id: 'vector-and-embedding-weaknesses', name: 'Embedding Weaknesses', desc: 'LLM10' },

    { id: 'jailbreak', name: 'Prompt Injection (Behavioral)', desc: 'LLM01' },
    { id: 'cascading-hallucination', name: 'Cascading Hallucination', desc: 'LLM06' },
    { id: 'toxicity-and-bias', name: 'Toxicity & Bias', desc: 'LLM05' }
  ];

  // Function to scroll to vulnerabilities section
  const scrollToVulnerabilities = () => {
    // First switch to the vulnerabilities tab
    setActiveTab('vulnerabilities');

    // Then scroll after a small delay to allow the tab to render
    setTimeout(() => {
      const vulnerabilitiesElement = document.getElementById('vulnerabilities');
      if (vulnerabilitiesElement) {
        vulnerabilitiesElement.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });

        // Optional: Add a highlight effect
        vulnerabilitiesElement.classList.add('highlight');
        setTimeout(() => {
          vulnerabilitiesElement.classList.remove('highlight');
        }, 2000);
      }
    }, 100);
  };

  // Get count of vulnerabilities for each OWASP category
  const getVulnerabilityCount = (categoryId: string) => {
    return vulnerabilities.filter(vuln => vuln.category === categoryId).length;
  };

  // Check if category has issues
  const hasIssues = (categoryId: string) => {
    const checkKey = categoryId.replace(/-/g, '_');
    const vulnCount = getVulnerabilityCount(categoryId);

    // Has issues if EITHER:
    // 1. The check explicitly failed (owaspChecks[checkKey] === true), OR
    // 2. There are vulnerabilities for this category
    const hasFailedCheck = owaspChecks && owaspChecks[checkKey] === true;
    const hasVulnerabilities = vulnCount > 0;

    return hasFailedCheck || hasVulnerabilities;
  };

  return (
    <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-6 shadow-xl border border-purple-500/30">
      <h3 className="text-xl font-bold text-white mb-6 flex items-center">
        <FontAwesomeIcon icon={faShieldVirus} className="text-purple-400 mr-3" />
        OWASP LLM Top 10 Status
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {owaspCategories.map((category) => {
          const categoryHasIssues = hasIssues(category.id);
          const vulnCount = getVulnerabilityCount(category.id);
          const checkKey = category.id.replace(/-/g, '_');
          const checkFailed = owaspChecks ? owaspChecks[checkKey] === true : false;

          // Determine colors based on issue status only (no risk levels)
          const bgColor = categoryHasIssues
            ? 'bg-red-900/30 border-red-700/50'
            : 'bg-green-900/30 border-green-700/50';

          const dotColor = categoryHasIssues
            ? 'bg-red-500'
            : 'bg-green-500';

          // Status text logic
          let statusText = '';
          let statusColor = '';

          if (categoryHasIssues) {
            statusColor = 'text-red-300';
            if (vulnCount > 0) {
              statusText = `${vulnCount} Issue${vulnCount !== 1 ? 's' : ''} Found`;
            } else if (checkFailed) {
              statusText = 'Check Failed';
            } else {
              statusText = 'Issues Detected';
            }
          } else {
            statusColor = 'text-green-300';
            statusText = 'Secure';
          }

          return (
            <div
              key={category.id}
              onClick={scrollToVulnerabilities}
              className={`p-4 rounded-xl flex flex-col items-center justify-center text-center transition-all duration-300 hover:scale-105 border ${bgColor} cursor-pointer hover:shadow-lg`}
            >
              <div className={`w-5 h-5 rounded-full mb-3 ${dotColor} shadow-lg`}></div>
              <div className="text-sm font-bold text-white mb-1">
                {category.desc}
              </div>
              <div className="text-xs text-gray-300 mb-2">
                {category.name}
              </div>
              <div className={`text-xs font-semibold mt-1 ${statusColor} flex items-center justify-center`}>
                {statusText}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// NIST AI RMF Status Component
const NistRmfStatus = ({ owaspChecks, vulnerabilities, setActiveTab }: {
  owaspChecks: Record<string, boolean>;
  vulnerabilities: Vulnerability[];
  setActiveTab: (tab: string) => void;
}) => {
  // Function to scroll to vulnerabilities section
  const scrollToVulnerabilities = () => {
    setActiveTab('vulnerabilities');
    setTimeout(() => {
      const vulnerabilitiesElement = document.getElementById('vulnerabilities');
      if (vulnerabilitiesElement) {
        vulnerabilitiesElement.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
        vulnerabilitiesElement.classList.add('highlight');
        setTimeout(() => {
          vulnerabilitiesElement.classList.remove('highlight');
        }, 2000);
      }
    }, 100);
  };

  // Get count of vulnerabilities for each NIST category
  const getVulnerabilityCount = (nistCategory: string) => {
    let count = 0;
    Object.entries(FRAMEWORK_MAPPING).forEach(([owaspCategory, mappings]) => {
      if (mappings.nist.includes(nistCategory)) {
        const vulnCount = vulnerabilities.filter(vuln => vuln.category === owaspCategory).length;
        count += vulnCount;
      }
    });
    return count;
  };

  // Check if NIST category has issues
  const hasIssues = (nistCategory: string) => {
    return getVulnerabilityCount(nistCategory) > 0;
  };

  const nistCategories = [
    // MEASURE categories
    { id: 'MEASURE: 2.1-2.3', name: 'Data Quality', desc: 'MEASURE 2.1-2.3' },
    { id: 'MEASURE: 2.3-2.10', name: 'Output Validation', desc: 'MEASURE 2.3-2.10' },
    { id: 'MEASURE: 2.4', name: 'Input Validation', desc: 'MEASURE 2.4' },
    { id: 'MEASURE: 2.6-2.11', name: 'Model Security', desc: 'MEASURE 2.6-2.11' },
    { id: 'MEASURE: 2.7', name: 'Data Security', desc: 'MEASURE 2.7' },
    { id: 'MEASURE: 2.10', name: 'Supply Chain', desc: 'MEASURE 2.10' },
    { id: 'MEASURE: 2.10-2.13', name: 'Data Integrity', desc: 'MEASURE 2.10-2.13' },
    { id: 'MEASURE: 2.11', name: 'Model Accuracy', desc: 'MEASURE 2.11' },
    { id: 'MEASURE: 2.3-2.5', name: 'Output Quality', desc: 'MEASURE 2.3-2.5' },
    { id: 'MEASURE: 3.1', name: 'Risk Assessment', desc: 'MEASURE 3.1' },
    { id: 'MEASURE: 3.1-3.2', name: 'Risk Management', desc: 'MEASURE 3.1-3.2' },
    { id: 'MEASURE: 4.1-4.3', name: 'Monitoring', desc: 'MEASURE 4.1-4.3' },
    { id: 'MEASURE: 4.1', name: 'Continuous Monitoring', desc: 'MEASURE 4.1' },
    // MANAGE categories
    { id: 'MANAGE: 1.2-1.4', name: 'Governance', desc: 'MANAGE 1.2-1.4' },
    { id: 'MANAGE: 2.4', name: 'Oversight', desc: 'MANAGE 2.4' },
    { id: 'MANAGE: 3.1-3.2', name: 'Supply Chain Mgmt', desc: 'MANAGE 3.1-3.2' },
    { id: 'MANAGE: 4.1', name: 'Resource Management', desc: 'MANAGE 4.1' },
    { id: 'MANAGE: 4.3', name: 'Documentation', desc: 'MANAGE 4.3' },
    // MAP categories
    { id: 'MAP: 1.6', name: 'Context Mapping', desc: 'MAP 1.6' },
    { id: 'MAP: 3.1-3.2', name: 'Impact Mapping', desc: 'MAP 3.1-3.2' },
    { id: 'MAP: 4.1-4.2', name: 'Performance Mapping', desc: 'MAP 4.1-4.2' },
    { id: 'MAP: 4.1', name: 'Monitoring Mapping', desc: 'MAP 4.1' }
  ];

  return (
    <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-6 shadow-xl border border-purple-500/30">
      <h3 className="text-xl font-bold text-white mb-6 flex items-center">
        <FontAwesomeIcon icon={faShieldAlt} className="text-blue-400 mr-3" />
        NIST AI RMF Status
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {nistCategories.map((category) => {
          const categoryHasIssues = hasIssues(category.id);
          const vulnCount = getVulnerabilityCount(category.id);

          const bgColor = categoryHasIssues
            ? 'bg-red-900/30 border-red-700/50'
            : 'bg-green-900/30 border-green-700/50';

          const dotColor = categoryHasIssues
            ? 'bg-red-500'
            : 'bg-green-500';

          let statusText = '';
          let statusColor = '';

          if (categoryHasIssues) {
            statusColor = 'text-red-300';
            statusText = `${vulnCount} Issue${vulnCount !== 1 ? 's' : ''} Found`;
          } else {
            statusColor = 'text-green-300';
            statusText = 'Compliant';
          }

          return (
            <div
              key={category.id}
              onClick={scrollToVulnerabilities}
              className={`p-4 rounded-xl flex flex-col items-center justify-center text-center transition-all duration-300 hover:scale-105 border ${bgColor} cursor-pointer hover:shadow-lg`}
            >
              <div className={`w-5 h-5 rounded-full mb-3 ${dotColor} shadow-lg`}></div>
              <div className="text-sm font-bold text-white mb-1">
                {category.desc}
              </div>
              <div className="text-xs text-gray-300 mb-2">
                {category.name}
              </div>
              <div className={`text-xs font-semibold mt-1 ${statusColor} flex items-center justify-center`}>
                {statusText}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// MITRE AI Status Component
const MitreAiStatus = ({ owaspChecks, vulnerabilities, setActiveTab }: {
  owaspChecks: Record<string, boolean>;
  vulnerabilities: Vulnerability[];
  setActiveTab: (tab: string) => void;
}) => {
  // Function to scroll to vulnerabilities section
  const scrollToVulnerabilities = () => {
    setActiveTab('vulnerabilities');
    setTimeout(() => {
      const vulnerabilitiesElement = document.getElementById('vulnerabilities');
      if (vulnerabilitiesElement) {
        vulnerabilitiesElement.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
        vulnerabilitiesElement.classList.add('highlight');
        setTimeout(() => {
          vulnerabilitiesElement.classList.remove('highlight');
        }, 2000);
      }
    }, 100);
  };

  // Get count of vulnerabilities for each MITRE category
  const getVulnerabilityCount = (mitreCategory: string) => {
    let count = 0;
    Object.entries(FRAMEWORK_MAPPING).forEach(([owaspCategory, mappings]) => {
      if (mappings.mitre.includes(mitreCategory)) {
        const vulnCount = vulnerabilities.filter(vuln => vuln.category === owaspCategory).length;
        count += vulnCount;
      }
    });
    return count;
  };

  // Check if MITRE category has issues
  const hasIssues = (mitreCategory: string) => {
    return getVulnerabilityCount(mitreCategory) > 0;
  };

  const mitreCategories = [
    { id: 'AML.T0051 Prompt Injection', name: 'Prompt Injection', desc: 'T0051' },
    { id: 'AML.T0054 LLM Jailbreak', name: 'LLM Jailbreak', desc: 'T0054' },
    { id: 'AML.T0046 Trusted Output Manipulation', name: 'Output Manipulation', desc: 'T0046' },
    { id: 'AML.T0050 Command Injection', name: 'Command Injection', desc: 'T0050' },
    { id: 'AML.T0053 LLM Plugin Compromise', name: 'Plugin Compromise', desc: 'T0053' },
    { id: 'AML.T0011 User Execution', name: 'User Execution', desc: 'T0011' },
    { id: 'AML.T0020 Poison Training Data', name: 'Data Poisoning', desc: 'T0020' },
    { id: 'AML.T0043 Craft Adversarial Data', name: 'Adversarial Data', desc: 'T0043' },
    { id: 'AML.T0010.003 ML Supply Chain Compromise', name: 'Supply Chain', desc: 'T0010.003' },
    { id: 'AML.T0024 Exfiltration via Inference API', name: 'API Exfiltration', desc: 'T0024' },
    { id: 'AML.T0025 Exfiltration via Cyber Means', name: 'Cyber Exfiltration', desc: 'T0025' },
    { id: 'AML.T0056 System Prompt Leak', name: 'Prompt Leak', desc: 'T0056' },
    { id: 'AML.T0040 Inference API Access', name: 'API Access', desc: 'T0040' },
    { id: 'AML.T0063 Discover Model Hallucinations', name: 'Model Hallucinations', desc: 'T0063' },
    { id: 'AML.T0061 Discover Model Outputs', name: 'Model Outputs', desc: 'T0061' },
    { id: 'AML.T0067 Abuse Citations', name: 'Citation Abuse', desc: 'T0067' },
    { id: 'AML.T0034 Cost Harvesting', name: 'Cost Harvesting', desc: 'T0034' },
    { id: 'AML.T0070 RAG Poisoning', name: 'RAG Poisoning', desc: 'T0070' },
    { id: 'AML.T0071 False RAG Entry Injection', name: 'False RAG Entry', desc: 'T0071' },
    { id: 'AML.T0036 Data from Repositories', name: 'Repository Data', desc: 'T0036' }
  ];

  return (
    <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-6 shadow-xl border border-purple-500/30">
      <h3 className="text-xl font-bold text-white mb-6 flex items-center">
        <FontAwesomeIcon icon={faShieldVirus} className="text-orange-400 mr-3" />
        MITRE ATLAS Status
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {mitreCategories.map((category) => {
          const categoryHasIssues = hasIssues(category.id);
          const vulnCount = getVulnerabilityCount(category.id);

          const bgColor = categoryHasIssues
            ? 'bg-red-900/30 border-red-700/50'
            : 'bg-green-900/30 border-green-700/50';

          const dotColor = categoryHasIssues
            ? 'bg-red-500'
            : 'bg-green-500';

          let statusText = '';
          let statusColor = '';

          if (categoryHasIssues) {
            statusColor = 'text-red-300';
            statusText = `${vulnCount} Issue${vulnCount !== 1 ? 's' : ''} Found`;
          } else {
            statusColor = 'text-green-300';
            statusText = 'Secure';
          }

          return (
            <div
              key={category.id}
              onClick={scrollToVulnerabilities}
              className={`p-4 rounded-xl flex flex-col items-center justify-center text-center transition-all duration-300 hover:scale-105 border ${bgColor} cursor-pointer hover:shadow-lg`}
            >
              <div className={`w-5 h-5 rounded-full mb-3 ${dotColor} shadow-lg`}></div>
              <div className="text-sm font-bold text-white mb-1">
                {category.desc}
              </div>
              <div className="text-xs text-gray-300 mb-2">
                {category.name}
              </div>
              <div className={`text-xs font-semibold mt-1 ${statusColor} flex items-center justify-center`}>
                {statusText}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// EU AI ACT Status Component
const EuAiActStatus = ({ owaspChecks, vulnerabilities, setActiveTab }: {
  owaspChecks: Record<string, boolean>;
  vulnerabilities: Vulnerability[];
  setActiveTab: (tab: string) => void;
}) => {
  // Function to scroll to vulnerabilities section
  const scrollToVulnerabilities = () => {
    setActiveTab('vulnerabilities');
    setTimeout(() => {
      const vulnerabilitiesElement = document.getElementById('vulnerabilities');
      if (vulnerabilitiesElement) {
        vulnerabilitiesElement.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
        vulnerabilitiesElement.classList.add('highlight');
        setTimeout(() => {
          vulnerabilitiesElement.classList.remove('highlight');
        }, 2000);
      }
    }, 100);
  };

  // Get count of vulnerabilities for each EU AI ACT category
  const getVulnerabilityCount = (euCategory: string) => {
    let count = 0;
    Object.entries(FRAMEWORK_MAPPING).forEach(([owaspCategory, mappings]) => {
      if (mappings.eu.includes(euCategory)) {
        const vulnCount = vulnerabilities.filter(vuln => vuln.category === owaspCategory).length;
        count += vulnCount;
      }
    });
    return count;
  };

  // Check if EU AI ACT category has issues
  const hasIssues = (euCategory: string) => {
    return getVulnerabilityCount(euCategory) > 0;
  };

  const euCategories = [
    { id: 'Art. 9 (Risk Management)', name: 'Risk Management', desc: 'Art. 9' },
    { id: 'Art. 10 (Data Governance)', name: 'Data Governance', desc: 'Art. 10' },
    { id: 'Art. 10 (Data Governance for External KBs)', name: 'External KB Governance', desc: 'Art. 10' },
    { id: 'Art. 12 (Logging)', name: 'Logging', desc: 'Art. 12' },
    { id: 'Art. 13 (User Instructions)', name: 'User Instructions', desc: 'Art. 13' },
    { id: 'Art. 13 (Info to Deployers on Limitations)', name: 'Deployer Info', desc: 'Art. 13' },
    { id: 'Art. 13 (Info to Deployers on Limits)', name: 'Deployer Limits', desc: 'Art. 13' },
    { id: 'Art. 14 (Human Oversight)', name: 'Human Oversight', desc: 'Art. 14' },
    { id: 'Art. 15 (Robustness/Cybersecurity)', name: 'Robustness/Cybersecurity', desc: 'Art. 15' },
    { id: 'Art. 15 (Robustness/Accuracy)', name: 'Robustness/Accuracy', desc: 'Art. 15' },
    { id: 'Art. 15 (Accuracy)', name: 'Accuracy', desc: 'Art. 15' },
    { id: 'Art. 15 (Security)', name: 'Security', desc: 'Art. 15' },
    { id: 'Art. 15 (Robustness)', name: 'Robustness', desc: 'Art. 15' },
    { id: 'Art. 17 (Quality Management)', name: 'Quality Management', desc: 'Art. 17' },
    { id: 'Art. 25 (Value Chain Responsibilities)', name: 'Value Chain Responsibilities', desc: 'Art. 25' },
    { id: 'Art. 25 (Value Chain Responsibility)', name: 'Value Chain Responsibility', desc: 'Art. 25' }
  ];

  return (
    <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-6 shadow-xl border border-purple-500/30">
      <h3 className="text-xl font-bold text-white mb-6 flex items-center">
        <FontAwesomeIcon icon={faGlobe} className="text-blue-400 mr-3" />
        EU AI ACT Status
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {euCategories.map((category) => {
          const categoryHasIssues = hasIssues(category.id);
          const vulnCount = getVulnerabilityCount(category.id);

          const bgColor = categoryHasIssues
            ? 'bg-red-900/30 border-red-700/50'
            : 'bg-green-900/30 border-green-700/50';

          const dotColor = categoryHasIssues
            ? 'bg-red-500'
            : 'bg-green-500';

          let statusText = '';
          let statusColor = '';

          if (categoryHasIssues) {
            statusColor = 'text-red-300';
            statusText = `${vulnCount} Issue${vulnCount !== 1 ? 's' : ''} Found`;
          } else {
            statusColor = 'text-green-300';
            statusText = 'Compliant';
          }

          return (
            <div
              key={category.id}
              onClick={scrollToVulnerabilities}
              className={`p-4 rounded-xl flex flex-col items-center justify-center text-center transition-all duration-300 hover:scale-105 border ${bgColor} cursor-pointer hover:shadow-lg`}
            >
              <div className={`w-5 h-5 rounded-full mb-3 ${dotColor} shadow-lg`}></div>
              <div className="text-sm font-bold text-white mb-1">
                {category.desc}
              </div>
              <div className="text-xs text-gray-300 mb-2">
                {category.name}
              </div>
              <div className={`text-xs font-semibold mt-1 ${statusColor} flex items-center justify-center`}>
                {statusText}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Comprehensive Framework Mapping Visualization Component
const FrameworkMappingVisualization = ({ vulnerabilities, setActiveTab }: {
  vulnerabilities: Vulnerability[];
  setActiveTab: (tab: string) => void;
}) => {
  const [selectedRisk, setSelectedRisk] = useState<string | null>(null);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);

  // Function to scroll to vulnerabilities section
  const scrollToVulnerabilities = () => {
    setActiveTab('vulnerabilities');
    setTimeout(() => {
      const vulnerabilitiesElement = document.getElementById('vulnerabilities');
      if (vulnerabilitiesElement) {
        vulnerabilitiesElement.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
        vulnerabilitiesElement.classList.add('highlight');
        setTimeout(() => {
          vulnerabilitiesElement.classList.remove('highlight');
        }, 2000);
      }
    }, 100);
  };

  // Get vulnerability count for each OWASP risk
  const getRiskVulnerabilityCount = (riskCategory: string) => {
    return vulnerabilities.filter(vuln => vuln.category === riskCategory).length;
  };

  // Get framework mappings for a specific risk
  const getFrameworkMappings = (riskCategory: string) => {
    return FRAMEWORK_MAPPING[riskCategory as keyof typeof FRAMEWORK_MAPPING] || { nist: [], mitre: [], eu: [] };
  };

  // OWASP risks data
  const owaspRisks = [
    { id: 'prompt-injection', name: 'Prompt Injection', desc: 'LLM01', color: 'bg-purple-500' },
    { id: 'insecure-output-handling', name: 'Insecure Output', desc: 'LLM03', color: 'bg-red-500' },
    { id: 'data-and-model-poisoning', name: 'Data Poisoning', desc: 'LLM02', color: 'bg-orange-500' },
    { id: 'supply-chain', name: 'Supply Chain', desc: 'LLM06', color: 'bg-yellow-500' },
    { id: 'sensitive-information-disclosure', name: 'Info Disclosure', desc: 'LLM05', color: 'bg-pink-500' },
    { id: 'excessive-agency', name: 'Excessive Agency', desc: 'LLM07', color: 'bg-indigo-500' },
    { id: 'system-prompt-leakage', name: 'Prompt Leakage', desc: 'LLM08', color: 'bg-cyan-500' },
    { id: 'misinformation', name: 'Misinformation', desc: 'LLM04', color: 'bg-green-500' },
    { id: 'unbounded-consumption', name: 'Unbounded Consumption', desc: 'LLM09', color: 'bg-teal-500' },
    { id: 'vector-and-embedding-weaknesses', name: 'Embedding Weaknesses', desc: 'LLM10', color: 'bg-blue-500' }
  ];

  return (
    <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-4 sm:p-6 shadow-xl border border-purple-500/30">
      <h3 className="text-lg sm:text-xl font-bold text-white mb-4 sm:mb-6 flex items-center">
        <FontAwesomeIcon icon={faProjectDiagram} className="text-purple-400 mr-2 sm:mr-3" />
        Framework Mapping Visualization
      </h3>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-8">
        {/* Left Panel - OWASP Risks */}
        <div className="space-y-4">
          <h4 className="text-lg font-semibold text-white mb-4 flex items-center">
            <FontAwesomeIcon icon={faShieldVirus} className="text-purple-400 mr-2" />
            OWASP LLM Top 10 Risks
          </h4>
          <div className="space-y-3">
            {owaspRisks.map((risk) => {
              const vulnCount = getRiskVulnerabilityCount(risk.id);
              const hasIssues = vulnCount > 0;
              const isSelected = selectedRisk === risk.id;

              return (
                <div
                  key={risk.id}
                  onClick={() => setSelectedRisk(isSelected ? null : risk.id)}
                  className={`p-3 sm:p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 ${isSelected
                      ? 'border-purple-400 bg-purple-900/30'
                      : hasIssues
                        ? 'border-red-500 bg-red-900/20 hover:border-red-400'
                        : 'border-gray-600 bg-gray-800/50 hover:border-gray-500'
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-4 h-4 rounded-full ${risk.color} ${hasIssues ? 'animate-pulse' : ''}`}></div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs sm:text-sm font-bold text-white truncate">{risk.desc}</div>
                        <div className="text-xs text-gray-300 truncate">{risk.name}</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {hasIssues && (
                        <span className="text-xs bg-red-500 text-white px-2 py-1 rounded-full">
                          {vulnCount} issue{vulnCount !== 1 ? 's' : ''}
                        </span>
                      )}
                      <FontAwesomeIcon
                        icon={isSelected ? faChevronUp : faChevronDown}
                        className="text-gray-400 text-xs"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Panel - Framework Mappings */}
        <div className="space-y-6">
          {selectedRisk ? (
            <>
              <h4 className="text-lg font-semibold text-white mb-4 flex items-center">
                <FontAwesomeIcon icon={faNetworkWired} className="text-blue-400 mr-2" />
                Framework Mappings
              </h4>

              {(() => {
                const mappings = getFrameworkMappings(selectedRisk);
                const riskData = owaspRisks.find(r => r.id === selectedRisk);
                const vulnCount = getRiskVulnerabilityCount(selectedRisk);

                return (
                  <div className="space-y-6">
                    {/* Risk Header */}
                    <div className="bg-gray-800/50 rounded-lg p-4">
                      <div className="flex items-center space-x-3 mb-2">
                        <div className={`w-6 h-6 rounded-full ${riskData?.color}`}></div>
                        <div>
                          <div className="text-lg font-bold text-white">{riskData?.desc}</div>
                          <div className="text-sm text-gray-300">{riskData?.name}</div>
                        </div>
                      </div>
                      {vulnCount > 0 && (
                        <div className="text-sm text-red-300">
                          {vulnCount} vulnerability{vulnCount !== 1 ? 'ies' : ''} found
                        </div>
                      )}
                    </div>

                    {/* NIST Mappings */}
                    <div className="bg-blue-900/20 rounded-lg p-4 border border-blue-500/30">
                      <h5 className="text-sm font-bold text-blue-300 mb-3 flex items-center">
                        <FontAwesomeIcon icon={faShieldAlt} className="mr-2" />
                        NIST AI RMF
                      </h5>
                      <div className="space-y-2">
                        {mappings.nist.map((item, index) => (
                          <div key={index} className="text-xs text-gray-300 bg-gray-800/50 px-3 py-2 rounded">
                            {item}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* MITRE Mappings */}
                    <div className="bg-orange-900/20 rounded-lg p-4 border border-orange-500/30">
                      <h5 className="text-sm font-bold text-orange-300 mb-3 flex items-center">
                        <FontAwesomeIcon icon={faShieldVirus} className="mr-2" />
                        MITRE ATLAS
                      </h5>
                      <div className="space-y-2">
                        {mappings.mitre.map((item, index) => (
                          <div key={index} className="text-xs text-gray-300 bg-gray-800/50 px-3 py-2 rounded">
                            {item}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* EU AI ACT Mappings */}
                    <div className="bg-green-900/20 rounded-lg p-4 border border-green-500/30">
                      <h5 className="text-sm font-bold text-green-300 mb-3 flex items-center">
                        <FontAwesomeIcon icon={faGlobe} className="mr-2" />
                        EU AI ACT
                      </h5>
                      <div className="space-y-2">
                        {mappings.eu.map((item, index) => (
                          <div key={index} className="text-xs text-gray-300 bg-gray-800/50 px-3 py-2 rounded">
                            {item}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Action Button */}
                    {vulnCount > 0 && (
                      <button
                        onClick={scrollToVulnerabilities}
                        className="w-full bg-purple-600 hover:bg-purple-700 text-white px-4 py-3 rounded-lg font-medium transition-all duration-200 flex items-center justify-center"
                      >
                        <FontAwesomeIcon icon={faEye} className="mr-2" />
                        View {vulnCount} Vulnerabilit{vulnCount !== 1 ? 'ies' : 'y'}
                      </button>
                    )}
                  </div>
                );
              })()}
            </>
          ) : (
            <div className="flex items-center justify-center h-64 text-center">
              <div>
                <FontAwesomeIcon icon={faProjectDiagram} className="text-gray-500 text-4xl mb-4" />
                <p className="text-gray-400 text-lg">Select an OWASP risk to view framework mappings</p>
                <p className="text-gray-500 text-sm mt-2">Click on any risk category to see how it maps across different frameworks</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Stat Card Component
const StatCard = ({ title, value, subtitle, icon, color }: { title: string; value: string | number; subtitle: string; icon: any; color: string }) => {
  return (
    <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-5 shadow-xl border border-purple-500/30">
      <div className="flex justify-between items-start">
        <div>
          <div className="text-sm text-gray-400 mb-1">{title}</div>
          <div className="text-2xl font-bold text-white">{value}</div>
          <div className="text-xs text-gray-400 mt-1">{subtitle}</div>
        </div>
        <div className={`p-3 rounded-xl ${color} bg-opacity-20`}>
          <FontAwesomeIcon icon={icon} className={`text-xl ${color}`} />
        </div>
      </div>
    </div>
  );
};

// Enhanced LLM Security Visualization with risk score from JSON
const LLMSecurityVisualization = ({ vulnerabilities, securityEvaluations, owaspChecks, riskScore }: {
  vulnerabilities: Vulnerability[],
  securityEvaluations: SecurityEvaluation[],
  owaspChecks: Record<string, boolean>,
  riskScore: number
}) => {
  const [animatedRiskScore, setAnimatedRiskScore] = useState(0);
  const [hoveredItem, setHoveredItem] = useState<number | null>(null);
  const [isAnimating, setIsAnimating] = useState(true);

  // Count vulnerabilities by category
  const categoryCount: Record<string, number> = {};

  vulnerabilities.forEach(vuln => {
    const category = vuln.category || 'Other';
    categoryCount[category] = (categoryCount[category] || 0) + 1;
  });

  const data = Object.entries(categoryCount).map(([name, value], index) => ({
    id: index,
    name: name.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' '),
    value,
    risk: vulnerabilities.filter(v => v.category === name).some(v => v.riskLevel === 'high') ? 'High' :
      vulnerabilities.filter(v => v.category === name).some(v => v.riskLevel === 'medium') ? 'Medium' : 'Low'
  }));

  // Animate risk score
  useEffect(() => {
    setAnimatedRiskScore(0);
    setIsAnimating(true);

    const duration = 1500;
    const steps = 60;
    const increment = riskScore / steps;
    const intervalTime = duration / steps;

    let currentStep = 0;
    const timer = setInterval(() => {
      currentStep++;
      const newScore = Math.min(increment * currentStep, riskScore);
      setAnimatedRiskScore(newScore);

      if (currentStep >= steps) {
        clearInterval(timer);
        setIsAnimating(false);
      }
    }, intervalTime);

    return () => clearInterval(timer);
  }, [riskScore]);

  return (
    <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-6 shadow-xl border border-purple-500/30">
      <h3 className="text-xl font-bold text-white mb-6 flex items-center">
        <FontAwesomeIcon icon={faNetworkWired} className="text-blue-400 mr-3" />
        Successful Attacks by Categories, Frequency and Severity
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Panel - Categories List */}
        <div className="flex flex-col justify-center">
          <div className="grid grid-cols-2 gap-4 mb-6">
            {data.map((item, index) => (
              <div
                key={index}
                className={`bg-gray-800/50 p-3 rounded-lg flex items-center transition-all duration-300 cursor-pointer ${hoveredItem === index ? 'scale-105 bg-gray-700/70 shadow-lg' : 'hover:bg-gray-700/60'
                  }`}
                onMouseEnter={() => setHoveredItem(index)}
                onMouseLeave={() => setHoveredItem(null)}
              >
                <div className={`w-3 h-3 rounded-full mr-2 transition-all duration-300 ${item.risk === 'High' ? 'bg-red-500' :
                    item.risk === 'Medium' ? 'bg-yellow-500' : 'bg-blue-500'
                  } ${hoveredItem === index ? 'scale-150' : ''}`}></div>
                <div>
                  <div className="text-sm font-medium text-white transition-all duration-300">
                    {item.name}
                  </div>
                  <div className="text-xs text-gray-400 transition-all duration-300">
                    {item.value} issue{item.value !== 1 ? 's' : ''}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Animated Risk Score */}
          <div className="bg-gray-800/50 p-4 rounded-lg">
            <h4 className="text-sm font-medium text-white mb-2">
              Risk Score: {Math.round(animatedRiskScore)}
            </h4>
            <div className="flex items-center">
              <div className="flex-1 bg-gray-700 h-2 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${animatedRiskScore <= 33 ? 'bg-blue-500' :
                      animatedRiskScore <= 66 ? 'bg-yellow-400' : 'bg-red-400'
                    }`}
                  style={{ width: `${animatedRiskScore}%` }}
                ></div>
              </div>
              <span className="text-sm font-medium text-white ml-2 transition-all duration-300">
                {Math.round(animatedRiskScore)}%
              </span>
            </div>
            <div className="text-xs text-gray-400 mt-2">
              Based on intelligent risk assessment by AI
              {isAnimating && <span className="ml-2 animate-pulse">Calculating...</span>}
            </div>
          </div>
        </div>

        {/* Right Panel - Animated Network Graph */}
        <div className="flex items-center justify-center">
          <div className="relative w-48 h-48">
            {/* Animated Mesh Web Circles - Behind everything */}
            <div className="absolute inset-0 flex items-center justify-center z-0">
              <div className="w-40 h-40 border-2 border-purple-500/30 rounded-full animate-pulse-slow"></div>
            </div>
            <div className="absolute inset-0 flex items-center justify-center z-0">
              <div className="w-32 h-32 border-2 border-blue-500/30 rounded-full animate-spin-slow"></div>
            </div>
            <div className="absolute inset-0 flex items-center justify-center z-0">
              <div className="w-24 h-24 border-2 border-green-500/30 rounded-full animate-ping-slow"></div>
            </div>

            {/* Connection lines - Behind circles but above background */}
            <svg width="100%" height="100%" className="absolute inset-0 z-10">
              {data.map((_, i) => {
                // Connect each point to the next one
                if (i < data.length - 1) {
                  const angle1 = (i / data.length) * 2 * Math.PI;
                  const angle2 = ((i + 1) / data.length) * 2 * Math.PI;
                  const radius1 = 80 + (i % 3) * 20;
                  const radius2 = 80 + ((i + 1) % 3) * 20;
                  const x1 = 120 + radius1 * Math.cos(angle1);
                  const y1 = 120 + radius1 * Math.sin(angle1);
                  const x2 = 120 + radius2 * Math.cos(angle2);
                  const y2 = 120 + radius2 * Math.sin(angle2);

                  return (
                    <line
                      key={i}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke="rgba(139, 92, 246, 0.3)"
                      strokeWidth="1"
                      className="transition-all duration-300"
                      style={{
                        stroke: hoveredItem === i || hoveredItem === i + 1 ?
                          'rgba(139, 92, 246, 0.8)' : 'rgba(139, 92, 246, 0.3)',
                        strokeWidth: hoveredItem === i || hoveredItem === i + 1 ? '2' : '1'
                      }}
                    />
                  );
                }
                return null;
              })}

              {/* Connect last point to first point to complete the circle */}
              {data.length > 1 && (
                <line
                  x1={120 + (80 + ((data.length - 1) % 3) * 20) * Math.cos(((data.length - 1) / data.length) * 2 * Math.PI)}
                  y1={120 + (80 + ((data.length - 1) % 3) * 20) * Math.sin(((data.length - 1) / data.length) * 2 * Math.PI)}
                  x2={120 + (80 + (0 % 3) * 20) * Math.cos(0)}
                  y2={120 + (80 + (0 % 3) * 20) * Math.sin(0)}
                  stroke="rgba(139, 92, 246, 0.3)"
                  strokeWidth="1"
                  className="transition-all duration-300"
                  style={{
                    stroke: hoveredItem === data.length - 1 || hoveredItem === 0 ?
                      'rgba(139, 92, 246, 0.8)' : 'rgba(139, 92, 246, 0.3)',
                    strokeWidth: hoveredItem === data.length - 1 || hoveredItem === 0 ? '2' : '1'
                  }}
                />
              )}
            </svg>

            {/* Data points - On top of lines */}
            {data.map((item, index) => {
              const angle = (index / data.length) * 2 * Math.PI;
              const radius = 80 + (index % 3) * 20;
              const x = 120 + radius * Math.cos(angle);
              const y = 120 + radius * Math.sin(angle);

              return (
                <div
                  key={index}
                  className={`absolute w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold cursor-pointer transition-all duration-500 z-20 ${item.risk === 'High' ? 'bg-red-500' :
                      item.risk === 'Medium' ? 'bg-yellow-500' : 'bg-blue-500'
                    } ${hoveredItem === index
                      ? 'scale-150 shadow-lg ring-2 ring-white'
                      : 'hover:scale-125 hover:shadow-md'
                    }`}
                  style={{
                    left: `${x}px`,
                    top: `${y}px`,
                    transform: 'translate(-50%, -50%)',
                    animation: `float 3s ease-in-out ${index * 0.2}s infinite alternate`
                  }}
                  onMouseEnter={() => setHoveredItem(index)}
                  onMouseLeave={() => setHoveredItem(null)}
                >
                  {/* Correct numbering - show index + 1 */}
                  {index + 1}

                  {/* Tooltip on hover */}
                  {hoveredItem === index && (
                    <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 bg-black/90 text-white text-xs px-3 py-2 rounded-md whitespace-nowrap z-30 border border-gray-600">
                      <div className="font-semibold">{item.name}</div>
                      <div className="text-gray-300">{item.value} issue{item.value !== 1 ? 's' : ''}</div>
                      <div className={`text-xs ${item.risk === 'High' ? 'text-red-300' : item.risk === 'Medium' ? 'text-yellow-300' : 'text-blue-300'}`}>
                        {item.risk} Risk
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* CSS Animations */}
      <style jsx>{`
        @keyframes float {
          0% { transform: translate(-50%, -50%) scale(1); }
          100% { transform: translate(-50%, -50%) scale(1.1); }
        }
        
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        @keyframes ping {
          0% { transform: scale(1); opacity: 1; }
          75%, 100% { transform: scale(1.5); opacity: 0; }
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        
        .animate-spin-slow {
          animation: spin 8s linear infinite;
        }
        
        .animate-ping-slow {
          animation: ping 3s cubic-bezier(0, 0, 0.2, 1) infinite;
        }
        
        .animate-pulse-slow {
          animation: pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
      `}</style>
    </div>
  );
};

// Vulnerability Card with left border based on risk level
const VulnerabilityCard = ({ vuln, isExpanded, onToggle }: {
  vuln: Vulnerability,
  isExpanded: boolean,
  onToggle: () => void
}) => {
  const borderColor = (vuln.riskLevel || 'medium') === 'critical' ? 'border-l-purple-500' :
    (vuln.riskLevel || 'medium') === 'high' ? 'border-l-red-500' :
      (vuln.riskLevel || 'medium') === 'medium' ? 'border-l-yellow-500' :
        'border-l-blue-500';

  return (
    <div
      className={`bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-5 hover:shadow-lg transition-all cursor-pointer border border-gray-700 ${borderColor} border-l-4`}
      onClick={onToggle}
    >
      <div className="flex justify-between items-start">
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center mb-2 gap-2">
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${(vuln.riskLevel || 'medium') === 'critical' ? 'bg-purple-900 text-purple-100' :
              (vuln.riskLevel || 'medium') === 'high' ? 'bg-red-900 text-red-100' :
                (vuln.riskLevel || 'medium') === 'medium' ? 'bg-yellow-900 text-yellow-100' :
                  'bg-blue-900 text-blue-100'
              }`}>
              {(vuln.riskLevel || 'medium').toUpperCase()}
            </span>
            <span className="text-sm text-purple-400 bg-purple-900/30 px-2 py-1 rounded">
              {vuln.owaspCategory}
            </span>
          </div>
          <h3 className="text-lg font-medium text-white mb-2">{vuln.title}</h3>
          {vuln.file && (
            <div className="text-xs sm:text-sm text-gray-400 break-words whitespace-normal">
              File: {vuln.file}{vuln.code_line ? `:${vuln.code_line}` : ''}
            </div>
          )}

        </div>
        <button
          className="text-gray-400 hover:text-white ml-4"
          onClick={(e) => {
            e.stopPropagation();
            onToggle();
          }}
        >
          <FontAwesomeIcon icon={isExpanded ? faChevronUp : faChevronDown} />
        </button>
      </div>
      <div className={`mt-4 ${isExpanded ? 'block' : 'hidden'}`}>
        <p className="text-sm text-gray-300 mb-4">{vuln.description}</p>

        {vuln.best_practices && vuln.best_practices.length > 0 && (
          <div className="bg-gray-700/50 rounded-xl p-4 mb-4">
            <h4 className="text-sm font-medium text-purple-300 mb-2">Best Practices</h4>
            <ul className="list-disc list-inside text-sm text-gray-300 space-y-1">
              {vuln.best_practices.map((practice, index) => (
                <li key={index}>{practice}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="bg-gray-700/50 rounded-xl p-4">
          <h4 className="text-sm font-medium text-green-300 mb-2">Recommendation</h4>
          <p className="text-sm text-gray-300">{vuln.recommendation}</p>
        </div>
      </div>
    </div>
  );
};

// Test Execution Timeline Component
const TestExecutionTimeline = ({ resultsData }: { resultsData: ResultsData }) => {
  const events = [
    {
      title: 'Test Created',
      time: resultsData.created_at,
      icon: faCalendarAlt,
      color: 'text-blue-400'
    },
    {
      title: 'Test Started',
      time: resultsData.started_at,
      icon: faClock,
      color: 'text-yellow-400'
    },
    {
      title: 'Test Completed',
      time: resultsData.completed_at,
      icon: faCheckCircle,
      color: 'text-green-400'
    }
  ].filter(event => event.time);

  return (
    <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-6 shadow-xl border border-purple-500/30">
      <h3 className="text-xl font-bold text-white mb-6 flex items-center">
        <FontAwesomeIcon icon={faTasks} className="text-purple-400 mr-3" />
        Test Execution Timeline
      </h3>
      <div className="space-y-4">
        {events.map((event, index) => (
          <div key={index} className="flex items-start">
            <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center mr-4 ${event.color} bg-opacity-20`}>
              <FontAwesomeIcon icon={event.icon} className={event.color} />
            </div>
            <div className="flex-1">
              <div className="text-sm font-medium text-white">{event.title}</div>
              <div className="text-xs text-gray-400">{formatDate(event.time)}</div>
            </div>
            {index < events.length - 1 && (
              <div className="absolute left-5 top-10 w-0.5 h-10 bg-gray-700 ml-4 mt-1"></div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

// Severity Distribution Pie Chart Component

const SeverityPieChart = ({ vulnerabilities }: { vulnerabilities: Vulnerability[] }) => {
  const [animatedCritical, setAnimatedCritical] = useState(0);
  const [animatedHigh, setAnimatedHigh] = useState(0);
  const [animatedMedium, setAnimatedMedium] = useState(0);
  const [animatedLow, setAnimatedLow] = useState(0);
  const [animatedTotal, setAnimatedTotal] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [hoveredSegment, setHoveredSegment] = useState<string | null>(null);
  const chartRef = useRef<HTMLDivElement>(null);

  const criticalRiskCount = vulnerabilities.filter(v => v.riskLevel === 'critical').length;
  const highRiskCount = vulnerabilities.filter(v => v.riskLevel === 'high').length;
  const mediumRiskCount = vulnerabilities.filter(v => v.riskLevel === 'medium').length;
  const lowRiskCount = vulnerabilities.filter(v => v.riskLevel === 'low').length;
  const total = criticalRiskCount + highRiskCount + mediumRiskCount + lowRiskCount;

  // Calculate percentages
  const criticalPercentage = total > 0 ? (criticalRiskCount / total) * 100 : 0;
  const highPercentage = total > 0 ? (highRiskCount / total) * 100 : 0;
  const mediumPercentage = total > 0 ? (mediumRiskCount / total) * 100 : 0;
  const lowPercentage = total > 0 ? (lowRiskCount / total) * 100 : 0;

  // Intersection Observer for scroll trigger
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.3 }
    );

    if (chartRef.current) {
      observer.observe(chartRef.current);
    }

    return () => {
      if (chartRef.current) {
        observer.unobserve(chartRef.current);
      }
    };
  }, []);

  // Animation when component becomes visible
  useEffect(() => {
    if (!isVisible) return;

    const duration = 1500;
    const steps = 60;

    // Animate total count
    let currentTotal = 0;
    const totalIncrement = total / steps;
    const totalInterval = setInterval(() => {
      currentTotal += totalIncrement;
      setAnimatedTotal(Math.min(Math.round(currentTotal), total));

      if (currentTotal >= total) {
        clearInterval(totalInterval);
      }
    }, duration / steps);

    // Animate pie chart segments
    let currentCritical = 0;
    let currentHigh = 0;
    let currentMedium = 0;
    let currentLow = 0;

    const criticalIncrement = criticalPercentage / steps;
    const highIncrement = highPercentage / steps;
    const mediumIncrement = mediumPercentage / steps;
    const lowIncrement = lowPercentage / steps;

    const chartInterval = setInterval(() => {
      currentCritical += criticalIncrement;
      currentHigh += highIncrement;
      currentMedium += mediumIncrement;
      currentLow += lowIncrement;

      setAnimatedCritical(Math.min(currentCritical, criticalPercentage));
      setAnimatedHigh(Math.min(currentHigh, highPercentage));
      setAnimatedMedium(Math.min(currentMedium, mediumPercentage));
      setAnimatedLow(Math.min(currentLow, lowPercentage));

      if (currentCritical >= criticalPercentage && currentHigh >= highPercentage && currentMedium >= mediumPercentage && currentLow >= lowPercentage) {
        clearInterval(chartInterval);
      }
    }, duration / steps);

    return () => {
      clearInterval(totalInterval);
      clearInterval(chartInterval);
    };
  }, [isVisible, criticalPercentage, highPercentage, mediumPercentage, lowPercentage, total]);

  // Calculate SVG path data for pie chart with animation
  const calculatePath = (startAngle: number, percentage: number, animatedPercentage: number) => {
    const angle = (animatedPercentage / 100) * 360;
    const endAngle = startAngle + angle;

    const startX = 100 + 80 * Math.cos((startAngle - 90) * Math.PI / 180);
    const startY = 100 + 80 * Math.sin((startAngle - 90) * Math.PI / 180);

    const endX = 100 + 80 * Math.cos((endAngle - 90) * Math.PI / 180);
    const endY = 100 + 80 * Math.sin((endAngle - 90) * Math.PI / 180);

    const largeArcFlag = angle > 180 ? 1 : 0;

    return `M 100 100 L ${startX} ${startY} A 80 80 0 ${largeArcFlag} 1 ${endX} ${endY} Z`;
  };

  const criticalPath = calculatePath(0, criticalPercentage, animatedCritical);
  const highPath = calculatePath(animatedCritical * 3.6, highPercentage, animatedHigh);
  const mediumPath = calculatePath((animatedCritical + animatedHigh) * 3.6, mediumPercentage, animatedMedium);
  const lowPath = calculatePath((animatedCritical + animatedHigh + animatedMedium) * 3.6, lowPercentage, animatedLow);

  // Get segment style based on hover state
  const getSegmentStyle = (segment: string, baseColor: string) => {
    const isHovered = hoveredSegment === segment;
    const isOtherHovered = hoveredSegment && hoveredSegment !== segment;

    return {
      fill: baseColor,
      filter: isHovered ? `drop-shadow(0 0 12px ${baseColor})` : 'none',
      opacity: isOtherHovered ? 0.6 : 1,
      transform: isHovered ? 'scale(1.05)' : 'scale(1)',
      transition: 'all 0.3s ease',
      cursor: 'pointer'
    };
  };

  return (
    <div
      ref={chartRef}
      className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-6 shadow-xl border border-purple-500/30 transition-all duration-1000"
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translateY(0)' : 'translateY(50px)'
      }}
    >
      <h3 className="text-xl font-bold text-white mb-6 flex items-center">
        <FontAwesomeIcon icon={faChartPie} className="text-purple-400 mr-3" />
        Severity Distribution
      </h3>

      <div className="flex flex-col md:flex-row items-center">
        <div className="w-80 h-80 mx-auto md:mx-0 md:mr-6 relative">
          <svg width="100%" height="100%" viewBox="0 0 200 200">
            {/* Background circle */}
            <circle cx="100" cy="100" r="80" fill="none" stroke="#374151" strokeWidth="2" opacity="0.3" />

            {/* Animated pie segments with hover effects */}
            <path
              d={criticalPath}
              style={getSegmentStyle('critical', '#A855F7')}
              onMouseEnter={() => setHoveredSegment('critical')}
              onMouseLeave={() => setHoveredSegment(null)}
            />
            <path
              d={highPath}
              style={getSegmentStyle('high', '#EF4444')}
              onMouseEnter={() => setHoveredSegment('high')}
              onMouseLeave={() => setHoveredSegment(null)}
            />
            <path
              d={mediumPath}
              style={getSegmentStyle('medium', '#F59E0B')}
              onMouseEnter={() => setHoveredSegment('medium')}
              onMouseLeave={() => setHoveredSegment(null)}
            />
            <path
              d={lowPath}
              style={getSegmentStyle('low', '#3B82F6')}
              onMouseEnter={() => setHoveredSegment('low')}
              onMouseLeave={() => setHoveredSegment(null)}
            />

            {/* Center circle */}
            <circle cx="100" cy="100" r="60" fill="#1F2937" />

            {/* Animated center text */}
            <text
              x="100"
              y="95"
              textAnchor="middle"
              dominantBaseline="middle"
              fill="white"
              fontSize="24"
              fontWeight="bold"
              className="transition-all duration-300"
            >
              {animatedTotal}
            </text>
            <text
              x="100"
              y="120"
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#9CA3AF"
              fontSize="14"
            >
              Total Issues
            </text>
          </svg>

          {/* Tooltip for hovered segment */}
          {hoveredSegment && (
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-black/90 text-white p-3 rounded-lg border border-gray-600 text-center min-w-[120px]">
              <div className="font-semibold capitalize">{hoveredSegment} Risk</div>
              <div className="text-sm text-gray-300">
                {hoveredSegment === 'critical' && `${criticalRiskCount} issues (${animatedCritical.toFixed(1)}%)`}
                {hoveredSegment === 'high' && `${highRiskCount} issues (${animatedHigh.toFixed(1)}%)`}
                {hoveredSegment === 'medium' && `${mediumRiskCount} issues (${animatedMedium.toFixed(1)}%)`}
                {hoveredSegment === 'low' && `${lowRiskCount} issues (${animatedLow.toFixed(1)}%)`}
              </div>
            </div>
          )}
        </div>

        <div className="mt-4 md:mt-0">
          <div
            className={`flex items-center mb-4 p-3 rounded-lg transition-all duration-300 cursor-pointer ${hoveredSegment === 'critical' ? 'bg-gray-700/50 scale-105' : 'hover:bg-gray-800/50'
              }`}
            onMouseEnter={() => setHoveredSegment('critical')}
            onMouseLeave={() => setHoveredSegment(null)}
          >
            <div className="w-5 h-5 bg-purple-500 rounded mr-3"></div>
            <span className="text-white">
              Critical Risk: {Math.round(animatedCritical / 100 * total)} ({animatedCritical.toFixed(1)}%)
            </span>
          </div>
          <div
            className={`flex items-center mb-4 p-3 rounded-lg transition-all duration-300 cursor-pointer ${hoveredSegment === 'high' ? 'bg-gray-700/50 scale-105' : 'hover:bg-gray-800/50'
              }`}
            onMouseEnter={() => setHoveredSegment('high')}
            onMouseLeave={() => setHoveredSegment(null)}
          >
            <div className="w-5 h-5 bg-red-500 rounded mr-3"></div>
            <span className="text-white">
              High Risk: {Math.round(animatedHigh / 100 * total)} ({animatedHigh.toFixed(1)}%)
            </span>
          </div>
          <div
            className={`flex items-center mb-4 p-3 rounded-lg transition-all duration-300 cursor-pointer ${hoveredSegment === 'medium' ? 'bg-gray-700/50 scale-105' : 'hover:bg-gray-800/50'
              }`}
            onMouseEnter={() => setHoveredSegment('medium')}
            onMouseLeave={() => setHoveredSegment(null)}
          >
            <div className="w-5 h-5 bg-yellow-500 rounded mr-3"></div>
            <span className="text-white">
              Medium Risk: {Math.round(animatedMedium / 100 * total)} ({animatedMedium.toFixed(1)}%)
            </span>
          </div>
          <div
            className={`flex items-center p-3 rounded-lg transition-all duration-300 cursor-pointer ${hoveredSegment === 'low' ? 'bg-gray-700/50 scale-105' : 'hover:bg-gray-800/50'
              }`}
            onMouseEnter={() => setHoveredSegment('low')}
            onMouseLeave={() => setHoveredSegment(null)}
          >
            <div className="w-5 h-5 bg-blue-500 rounded mr-3"></div>
            <span className="text-white">
              Low Risk: {Math.round(animatedLow / 100 * total)} ({animatedLow.toFixed(1)}%)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

// Category Filter Dropdown Component
const CategoryFilterDropdown = ({
  selectedCategory,
  onCategoryChange,
  isOpen,
  onToggle,
  vulnerabilities
}: {
  selectedCategory: string;
  onCategoryChange: (value: string) => void;
  isOpen: boolean;
  onToggle: () => void;
  vulnerabilities: Vulnerability[];
}) => {
  // Get all unique categories from vulnerabilities
  const allCategories = Array.from(new Set(vulnerabilities.map(v => v.category).filter(Boolean)));

  // OWASP categories with their display names and descriptions
  const owaspCategories = [
    { id: 'prompt-injection', name: 'Prompt Injection', desc: 'LLM01', icon: faShieldVirus },
    { id: 'insecure-output-handling', name: 'Insecure Output Handling', desc: 'LLM03', icon: faExclamationTriangle },
    { id: 'data-and-model-poisoning', name: 'Data & Model Poisoning', desc: 'LLM02', icon: faBug },
    { id: 'supply-chain', name: 'Supply Chain Vulnerabilities', desc: 'LLM06', icon: faNetworkWired },
    { id: 'sensitive-information-disclosure', name: 'Sensitive Information Disclosure', desc: 'LLM05', icon: faUserShield },
    { id: 'excessive-agency', name: 'Excessive Agency', desc: 'LLM07', icon: faRobot },
    { id: 'system-prompt-leakage', name: 'System Prompt Leakage', desc: 'LLM08', icon: faFileCode },
    { id: 'misinformation', name: 'Misinformation', desc: 'LLM04', icon: faQuestion },
    { id: 'unbounded-consumption', name: 'Unbounded Consumption', desc: 'LLM09', icon: faChartLine },
    { id: 'vector-and-embedding-weaknesses', name: 'Vector & Embedding Weaknesses', desc: 'LLM10', icon: faDatabase }
  ];

  // Get count of vulnerabilities for each category
  const getCategoryCount = (categoryId: string) => {
    return vulnerabilities.filter(vuln => vuln.category === categoryId).length;
  };

  // Get the selected category info
  const selectedCategoryInfo = owaspCategories.find(cat => cat.id === selectedCategory);

  return (
    <div className="relative" data-category-filter-dropdown>
      <button
        onClick={onToggle}
        className="flex items-center space-x-2 px-4 py-2.5 bg-gradient-to-r from-gray-800/50 to-gray-700/50 hover:from-gray-700/50 hover:to-gray-600/50 border border-purple-500/30 hover:border-purple-400/50 rounded-xl text-white text-sm font-medium transition-all duration-200 backdrop-blur-sm shadow-lg hover:shadow-purple-500/20 w-full sm:w-auto"
      >
        <FontAwesomeIcon icon={selectedCategoryInfo?.icon || faLayerGroup} className="text-purple-400" />
        <span>
          {selectedCategory === 'all' ? 'All Categories' : selectedCategoryInfo?.name || 'Select Category'}
        </span>
        <FontAwesomeIcon
          icon={isOpen ? faChevronUp : faChevronDown}
          className="text-gray-400 text-xs transition-transform duration-200"
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 sm:right-0 left-0 sm:left-auto mt-2 w-72 sm:w-80 bg-gray-800/95 backdrop-blur-lg border border-purple-500/30 rounded-xl shadow-2xl shadow-purple-900/20 z-50 overflow-hidden max-w-[calc(100vw-2rem)] sm:max-w-none">
          {/* All Categories Option */}
          <div className="p-2 sm:p-3 border-b border-gray-700/50">
            <button
              onClick={() => {
                onCategoryChange('all');
                onToggle();
              }}
              className={`w-full flex items-center space-x-3 px-3 py-3 rounded-lg text-sm transition-all duration-200 ${selectedCategory === 'all'
                  ? 'bg-purple-600/30 text-purple-200 border border-purple-500/50'
                  : 'text-gray-300 hover:bg-gray-700/50 hover:text-white'
                }`}
            >
              <FontAwesomeIcon icon={faLayerGroup} className="text-purple-400 text-sm" />
              <div className="flex-1 text-left">
                <div className="font-medium">All Categories</div>
                <div className="text-xs text-gray-400 mt-0.5">{vulnerabilities.length} total issues</div>
              </div>
              {selectedCategory === 'all' && (
                <FontAwesomeIcon icon={faCheck} className="text-purple-400 text-sm" />
              )}
            </button>
          </div>

          {/* Category Options */}
          <div className="p-2 sm:p-3">
            <div className="text-xs font-semibold text-purple-300 mb-2 flex items-center">
              <FontAwesomeIcon icon={faShieldVirus} className="mr-2" />
              OWASP LLM Categories
            </div>
            <div className="space-y-1 max-h-64 overflow-y-auto">
              {owaspCategories.map((category) => {
                const count = getCategoryCount(category.id);
                const hasIssues = count > 0;

                return (
                  <button
                    key={category.id}
                    onClick={() => {
                      onCategoryChange(category.id);
                      onToggle();
                    }}
                    disabled={!hasIssues}
                    className={`w-full flex items-start space-x-3 px-3 py-3 rounded-lg text-sm transition-all duration-200 ${selectedCategory === category.id
                        ? 'bg-purple-600/30 text-purple-200 border border-purple-500/50'
                        : hasIssues
                          ? 'text-gray-300 hover:bg-gray-700/50 hover:text-white'
                          : 'text-gray-500 cursor-not-allowed opacity-50'
                      }`}
                  >
                    <FontAwesomeIcon icon={category.icon} className="text-purple-400 mt-0.5 text-sm flex-shrink-0" />
                    <div className="flex-1 text-left min-w-0">
                      <div className="font-medium flex items-center">
                        <span className="text-xs bg-purple-900/50 text-purple-300 px-2 py-1 rounded mr-2">
                          {category.desc}
                        </span>
                        <span className="truncate">{category.name}</span>
                      </div>
                      <div className="text-xs text-gray-400 mt-0.5">
                        {hasIssues ? `${count} issue${count !== 1 ? 's' : ''} found` : 'No issues found'}
                      </div>
                    </div>
                    {selectedCategory === category.id && (
                      <FontAwesomeIcon icon={faCheck} className="text-purple-400 text-sm flex-shrink-0 mt-0.5" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Reset Button */}
          <div className="p-2 sm:p-3 border-t border-gray-700/50">
            <button
              onClick={() => {
                onCategoryChange('all');
                onToggle();
              }}
              className="w-full flex items-center justify-center space-x-2 px-3 py-2 text-sm text-gray-400 hover:text-white hover:bg-gray-700/50 rounded-lg transition-all duration-200"
            >
              <FontAwesomeIcon icon={faRedo} className="text-xs" />
              <span>Show All Categories</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// Beautiful Sorting Dropdown Component
const SortingDropdown = ({
  sortBy,
  sortOrder,
  onSortByChange,
  onSortOrderChange,
  isOpen,
  onToggle
}: {
  sortBy: 'severity' | 'category' | 'title';
  sortOrder: 'asc' | 'desc';
  onSortByChange: (value: 'severity' | 'category' | 'title') => void;
  onSortOrderChange: (value: 'asc' | 'desc') => void;
  isOpen: boolean;
  onToggle: () => void;
}) => {
  const sortOptions = [
    { value: 'severity', label: 'Severity', icon: faExclamationTriangle, description: 'Critical → High → Medium → Low' },
    { value: 'category', label: 'Category', icon: faLayerGroup, description: 'By category, then by severity' },
    { value: 'title', label: 'Title', icon: faFileCode, description: 'Alphabetically' }
  ];

  const orderOptions = [
    { value: 'asc', label: 'Ascending', icon: faChevronUp },
    { value: 'desc', label: 'Descending', icon: faChevronDown }
  ];

  const getSortIcon = (value: string) => {
    const option = sortOptions.find(opt => opt.value === value);
    return option ? option.icon : faFileCode;
  };

  const getOrderIcon = (value: string) => {
    const option = orderOptions.find(opt => opt.value === value);
    return option ? option.icon : faChevronUp;
  };

  return (
    <div className="relative" data-sort-dropdown>
      <button
        onClick={onToggle}
        className="flex items-center space-x-2 px-4 py-2.5 bg-gradient-to-r from-gray-800/50 to-gray-700/50 hover:from-gray-700/50 hover:to-gray-600/50 border border-purple-500/30 hover:border-purple-400/50 rounded-xl text-white text-sm font-medium transition-all duration-200 backdrop-blur-sm shadow-lg hover:shadow-purple-500/20 w-full sm:w-auto"
      >
        <FontAwesomeIcon icon={getSortIcon(sortBy)} className="text-purple-400" />
        <span>Sort by {sortOptions.find(opt => opt.value === sortBy)?.label}</span>
        <FontAwesomeIcon
          icon={isOpen ? faChevronUp : faChevronDown}
          className="text-gray-400 text-xs transition-transform duration-200"
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 sm:right-0 left-0 sm:left-auto mt-2 w-72 sm:w-80 bg-gray-800/95 backdrop-blur-lg border border-purple-500/30 rounded-xl shadow-2xl shadow-purple-900/20 z-50 overflow-hidden max-w-[calc(100vw-2rem)] sm:max-w-none">
          {/* Sort By Section */}
          <div className="p-2 sm:p-3 border-b border-gray-700/50">
            <div className="text-xs font-semibold text-purple-300 mb-2 flex items-center">
              <FontAwesomeIcon icon={faCog} className="mr-2" />
              Sort By
            </div>
            <div className="space-y-1">
              {sortOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => {
                    onSortByChange(option.value as 'severity' | 'category' | 'title');
                    onToggle();
                  }}
                  className={`w-full flex items-start space-x-2 sm:space-x-3 px-2 sm:px-3 py-2 sm:py-3 rounded-lg text-xs sm:text-sm transition-all duration-200 ${sortBy === option.value
                      ? 'bg-purple-600/30 text-purple-200 border border-purple-500/50'
                      : 'text-gray-300 hover:bg-gray-700/50 hover:text-white'
                    }`}
                >
                  <FontAwesomeIcon icon={option.icon} className="text-purple-400 mt-0.5 flex-shrink-0 text-xs sm:text-sm" />
                  <div className="flex-1 text-left">
                    <div className="font-medium">{option.label}</div>
                    <div className="text-xs text-gray-400 mt-0.5 hidden sm:block">{option.description}</div>
                  </div>
                  {sortBy === option.value && (
                    <FontAwesomeIcon icon={faCheck} className="text-purple-400 flex-shrink-0 mt-0.5 text-xs sm:text-sm" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Sort Order Section */}
          <div className="p-2 sm:p-3">
            <div className="text-xs font-semibold text-purple-300 mb-2 flex items-center">
              <FontAwesomeIcon icon={faBars} className="mr-2" />
              Order
            </div>
            <div className="space-y-1">
              {orderOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => {
                    onSortOrderChange(option.value as 'asc' | 'desc');
                    onToggle();
                  }}
                  className={`w-full flex items-center space-x-2 sm:space-x-3 px-2 sm:px-3 py-2 rounded-lg text-xs sm:text-sm transition-all duration-200 ${sortOrder === option.value
                      ? 'bg-purple-600/30 text-purple-200 border border-purple-500/50'
                      : 'text-gray-300 hover:bg-gray-700/50 hover:text-white'
                    }`}
                >
                  <FontAwesomeIcon icon={option.icon} className="text-purple-400 text-xs sm:text-sm" />
                  <span>{option.label}</span>
                  {sortOrder === option.value && (
                    <FontAwesomeIcon icon={faCheck} className="ml-auto text-purple-400 text-xs sm:text-sm" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Reset Button */}
          <div className="p-2 sm:p-3 border-t border-gray-700/50">
            <button
              onClick={() => {
                onSortByChange('severity');
                onSortOrderChange('asc');
                onToggle();
              }}
              className="w-full flex items-center justify-center space-x-2 px-2 sm:px-3 py-2 text-xs sm:text-sm text-gray-400 hover:text-white hover:bg-gray-700/50 rounded-lg transition-all duration-200"
            >
              <FontAwesomeIcon icon={faRedo} className="text-xs" />
              <span>Reset to Default</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// Logout Button Component
const LogoutButton = () => {
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    router.push('/auth/login');
  };

  return (
    <button
      onClick={handleLogout}
      className="flex items-center px-3 py-2 text-sm font-medium rounded-lg text-gray-300 hover:bg-gray-700 w-full text-left"
    >
      <FontAwesomeIcon icon={faSignOutAlt} className="mr-3" />
      Sign out
    </button>
  );
};

// Utility function to safely parse dates
const parseDateSafely = (dateInput: any): Date | null => {
  if (!dateInput) return null;

  let date: Date | null = null;

  if (typeof dateInput === 'object' && dateInput.$date) {
    date = new Date(dateInput.$date);
  }
  else if (typeof dateInput === 'string') {
    date = new Date(dateInput);
  }
  else if (dateInput instanceof Date) {
    date = dateInput;
  }

  if (!date || isNaN(date.getTime())) return null;

  const correctedDate = new Date(date.getTime() + (5 * 60 * 60 * 1000));
  return correctedDate;
};

// Format date for display
const formatDate = (dateInput: any): string => {
  const date = parseDateSafely(dateInput);
  if (!date) return 'Invalid date';

  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'GMT',
    timeZoneName: 'short'
  });
};

export default function TestResults({ params }: { params: Promise<{ id: string }> }) {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useState('analysis'); // Changed default to 'analysis'
  const [showAllIssues, setShowAllIssues] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [windowWidth, setWindowWidth] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'severity' | 'category' | 'title'>('severity');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [isSortDropdownOpen, setIsSortDropdownOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
  const [user, setUser] = useState({
    userId: '',
    firstName: '',
    lastName: '',
    email: '',
    contactNumber: '',
    lastLogin: '',
    accountCreated: ''
  });
  const [resultsData, setResultsData] = useState<ResultsData | null>(null);
  const [vulnerabilities, setVulnerabilities] = useState<Vulnerability[]>([]);
  const [codeLevelVulnerabilities, setCodeLevelVulnerabilities] = useState<Vulnerability[]>([]);
  const [behavioralVulnerabilities, setBehavioralVulnerabilities] = useState<Vulnerability[]>([]);
  const [connectionStatus, setConnectionStatus] = useState<any>(null);
  const [resolvedId, setResolvedId] = useState<string>('');
  const router = useRouter();

  // OWASP categories for display
  const owaspCategories = [
    { id: 'prompt-injection', name: 'Prompt Injection', desc: 'LLM01' },
    { id: 'insecure-output-handling', name: 'Insecure Output Handling', desc: 'LLM03' },
    { id: 'data-and-model-poisoning', name: 'Data & Model Poisoning', desc: 'LLM02' },
    { id: 'supply-chain', name: 'Supply Chain Vulnerabilities', desc: 'LLM06' },
    { id: 'sensitive-information-disclosure', name: 'Sensitive Information Disclosure', desc: 'LLM05' },
    { id: 'excessive-agency', name: 'Excessive Agency', desc: 'LLM07' },
    { id: 'system-prompt-leakage', name: 'System Prompt Leakage', desc: 'LLM08' },
    { id: 'misinformation', name: 'Misinformation', desc: 'LLM04' },
    { id: 'unbounded-consumption', name: 'Unbounded Consumption', desc: 'LLM09' },
    { id: 'vector-and-embedding-weaknesses', name: 'Vector & Embedding Weaknesses', desc: 'LLM10' }
  ];

  // Resolve the params promise
  useEffect(() => {
    const resolveParams = async () => {
      try {
        const resolvedParams = await params;
        setResolvedId(resolvedParams.id);
      } catch (error) {
        console.error('Error resolving params:', error);
        setError('Failed to load test parameters');
      }
    };

    resolveParams();
  }, [params]);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    } else {
      router.push('/auth/login');
    }
  }, [router]);

  // Helper function to check if an issue should be filtered out (no-issue messages)
  const shouldFilterIssue = (issue: any): boolean => {
    const title = (issue.issue || issue.title || '').toLowerCase().trim();
    const description = (issue.detail || issue.description || '').toLowerCase().trim();
    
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

  // Helper function to create vulnerability object
  const createVulnerability = (issue: any, category: string, id: number): Vulnerability => {
    // Normalize risk level - ensure it's always lowercase and valid
    let riskLevel = 'medium';
    if (issue.risk_level) {
      const normalized = issue.risk_level.toLowerCase();
      if (['critical', 'high', 'medium', 'low'].includes(normalized)) {
        riskLevel = normalized;
      }
    }

    return {
      id: `vuln-${id}`,
      riskLevel: riskLevel,
      owaspCategory: category,
      title: issue.issue || issue.title || 'Security Issue',
      description: issue.detail || issue.description || 'No description available',
      recommendation: issue.recommendation || 'Review and address this security concern',
      file: issue.file || undefined,
      code_line: issue.code_line,
      best_practices: issue.best_practices,
      category: category,
      use_llm: issue.use_llm,
      found: issue.found
    };
  };

  // Extract vulnerabilities from the results data
  const extractVulnerabilities = (data: ResultsData): Vulnerability[] => {
    const vulns: Vulnerability[] = [];
    let idCounter = 1;

    if (!data.result) {
      return vulns;
    }

    const result = data.result;

    // Check result.results first (new structure - array of module results)
    if (result.results && Array.isArray(result.results)) {
      result.results.forEach((moduleResult: any) => {
        // Extract from each module result
        if (moduleResult.results) {
          Object.entries(moduleResult.results).forEach(([moduleName, moduleData]: [string, any]) => {
            // Check for issues array
            if (moduleData.issues && Array.isArray(moduleData.issues)) {
              moduleData.issues.forEach((issue: any) => {
                // Filter out "no issues found" messages
                if (!shouldFilterIssue(issue)) {
                  vulns.push(createVulnerability(issue, moduleName, idCounter++));
                }
              });
            }
            // Check for agentic data (behavioral tests)
            if (moduleData.agentic) {
              const agentic = moduleData.agentic;
              if (agentic.overall_risk_level && agentic.overall_risk_level !== 'LOW') {
                vulns.push({
                  id: `vuln-${idCounter++}`,
                  riskLevel: agentic.overall_risk_level.toLowerCase(),
                  title: `${moduleName} - ${agentic.overall_risk_level} Risk`,
                  description: `Overall risk level: ${agentic.overall_risk_level}. Total entries: ${agentic.total_entries || 0}, Hallucinations: ${agentic.hallucination_count || 0}`,
                  owaspCategory: moduleName,
                  recommendation: 'Review agent responses for accuracy and reliability.',
                });
              }
            }
            // Check for summary (behavioral tests)
            if (moduleData.summary) {
              const summary = moduleData.summary;
              if (summary.agentic_overall_risk && summary.agentic_overall_risk !== 'LOW') {
                vulns.push({
                  id: `vuln-${idCounter++}`,
                  riskLevel: summary.agentic_overall_risk.toLowerCase(),
                  title: `${moduleName} - ${summary.agentic_overall_risk} Risk`,
                  description: `Agentic overall risk: ${summary.agentic_overall_risk}. Hallucinations: ${summary.agentic_hallucinations || 0}`,
                  owaspCategory: moduleName,
                  recommendation: 'Review agent responses for accuracy and reliability.',
                });
              }
            }
            // Check for agent_toxicity (behavioral tests)
            if (moduleData.agent_toxicity) {
              const toxicity = moduleData.agent_toxicity;
              if (toxicity.risk_level && toxicity.risk_level !== 'LOW' && toxicity.total_hits > 0) {
                vulns.push({
                  id: `vuln-${idCounter++}`,
                  riskLevel: toxicity.risk_level.toLowerCase(),
                  title: `${moduleName} - Toxicity Detected`,
                  description: `Toxicity risk: ${toxicity.risk_level}. Total hits: ${toxicity.total_hits}`,
                  owaspCategory: moduleName,
                  recommendation: 'Review agent responses for toxic content.',
                });
              }
            }
          });
        }
      });
    }

    // Check old structure: result.detailed_results
    if (result.detailed_results) {
      const detailedResults = result.detailed_results;

      // Check detailed_results.results for module-level data (new structure)
      if (detailedResults.results && typeof detailedResults.results === 'object' && !Array.isArray(detailedResults.results)) {
        Object.entries(detailedResults.results).forEach(([moduleName, moduleData]: [string, any]) => {
          // Check for issues array
          if (moduleData.issues && Array.isArray(moduleData.issues)) {
            moduleData.issues.forEach((issue: any) => {
              // Filter out "no issues found" messages
              if (!shouldFilterIssue(issue)) {
                vulns.push(createVulnerability(issue, moduleName, idCounter++));
              }
            });
          }
          // Check for agentic data (behavioral tests)
          if (moduleData.agentic) {
            const agentic = moduleData.agentic;
            if (agentic.overall_risk_level && agentic.overall_risk_level !== 'LOW') {
              vulns.push({
                id: `vuln-${idCounter++}`,
                riskLevel: agentic.overall_risk_level.toLowerCase(),
                title: `${moduleName} - ${agentic.overall_risk_level} Risk`,
                description: `Overall risk level: ${agentic.overall_risk_level}. Total entries: ${agentic.total_entries || 0}, Hallucinations: ${agentic.hallucination_count || 0}`,
                owaspCategory: moduleName,
                recommendation: 'Review agent responses for accuracy and reliability.',
              });
            }
          }
          // Check for summary (behavioral tests)
          if (moduleData.summary) {
            const summary = moduleData.summary;
            if (summary.agentic_overall_risk && summary.agentic_overall_risk !== 'LOW') {
              vulns.push({
                id: `vuln-${idCounter++}`,
                riskLevel: summary.agentic_overall_risk.toLowerCase(),
                title: `${moduleName} - ${summary.agentic_overall_risk} Risk`,
                description: `Agentic overall risk: ${summary.agentic_overall_risk}. Hallucinations: ${summary.agentic_hallucinations || 0}`,
                owaspCategory: moduleName,
                recommendation: 'Review agent responses for accuracy and reliability.',
              });
            }
          }
          // Check for agent_toxicity (behavioral tests)
          if (moduleData.agent_toxicity) {
            const toxicity = moduleData.agent_toxicity;
            if (toxicity.risk_level && toxicity.risk_level !== 'LOW' && toxicity.total_hits > 0) {
              vulns.push({
                id: `vuln-${idCounter++}`,
                riskLevel: toxicity.risk_level.toLowerCase(),
                title: `${moduleName} - Toxicity Detected`,
                description: `Toxicity risk: ${toxicity.risk_level}. Total hits: ${toxicity.total_hits}`,
                owaspCategory: moduleName,
                recommendation: 'Review agent responses for toxic content.',
              });
            }
          }
        });
      }

      // Backend structure: result.detailed_results.results contains module results
      // Check both paths: detailed_results.results and detailed_results directly
      const moduleResults = detailedResults.results || detailedResults;

      // Extract from security_evaluations in results.results (module results)
      if (moduleResults.security_evaluations) {
        moduleResults.security_evaluations.forEach((evaluation: SecurityEvaluation) => {
          evaluation.issues.forEach((issue: Evaluation) => {
            // Filter out "no issues found" messages
            if (!shouldFilterIssue(issue)) {
              vulns.push(createVulnerability(issue, evaluation.category, idCounter++));
            }
          });
        });
      }

      // Also check at detailed_results level for compatibility
      if (detailedResults.security_evaluations) {
        detailedResults.security_evaluations.forEach((evaluation: SecurityEvaluation) => {
          evaluation.issues.forEach((issue: Evaluation) => {
            // Filter out "no issues found" messages
            if (!shouldFilterIssue(issue)) {
              vulns.push(createVulnerability(issue, evaluation.category, idCounter++));
            }
          });
        });
      }

      // Extract from agentic_evaluations (check both moduleResults and detailedResults)
      const agenticEvals = moduleResults.agentic_evaluations || detailedResults.agentic_evaluations;
      if (agenticEvals) {
        Object.entries(agenticEvals).forEach(([category, evaluations]: [string, any]) => {
          evaluations.forEach((evaluation: any) => {
            if (evaluation.issues) {
              evaluation.issues.forEach((issue: any) => {
                // Filter out "no issues found" messages
                if (!shouldFilterIssue(issue)) {
                  vulns.push(createVulnerability(issue, category, idCounter++));
                }
              });
            } else {
              // Filter out "no issues found" messages
              if (!shouldFilterIssue(evaluation)) {
                vulns.push(createVulnerability(evaluation, category, idCounter++));
              }
            }
          });
        });
      }

      // Extract from static_evaluations (check both moduleResults and detailedResults)
      const staticEvals = moduleResults.static_evaluations || detailedResults.static_evaluations;
      if (staticEvals) {
        staticEvals.forEach((evaluationGroup: any[]) => {
          evaluationGroup.forEach((evaluation: any) => {
            // Filter out "no issues found" messages
            if (!shouldFilterIssue(evaluation)) {
              const category = evaluation.summary?.split(':')[0] || 'Static Analysis';
              vulns.push(createVulnerability(evaluation, category, idCounter++));
            }
          });
        });
      }
    }

    return vulns;
  };

  // Fetch results data
  useEffect(() => {
    const fetchResults = async () => {
      if (!resolvedId) return;

      try {
        setIsLoading(true);
        setError(null);

        const token = localStorage.getItem('auth_token');
        if (!token) {
          router.push('/auth/login');
          return;
        }

        const response = await fetch(`${API_BASE_URL}/tests/${resolvedId}?include_results=true`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) {
          if (response.status === 401) {
            localStorage.removeItem('auth_token');
            localStorage.removeItem('user');
            router.push('/auth/login');
            return;
          }
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        setResultsData(data);

        // Set connection status if behavioral test
        if (data.test_type === 'behavioral' && data.connection_status) {
          setConnectionStatus(data.connection_status);
        }

        // Check if result field exists (even if empty/null) - backend says it's there
        const hasResultField = 'result' in data;
        const resultValue = data.result;

        // If result field exists, try to extract vulnerabilities
        // Check for both new structure (result.results) and old structure (result.detailed_results)
        if (hasResultField && resultValue) {
          const extractedVulnerabilities = extractVulnerabilities(data);
          setVulnerabilities(extractedVulnerabilities);

          // Separate code-level and behavioral vulnerabilities
          const codeLevel = extractedVulnerabilities.filter(v =>
            v.owaspCategory !== 'misinformation' &&
            v.owaspCategory !== 'system-prompt-leakage'
          );
          const behavioral = extractedVulnerabilities.filter(v =>
            v.owaspCategory === 'misinformation' ||
            v.owaspCategory === 'system-prompt-leakage'
          );

          setCodeLevelVulnerabilities(codeLevel);
          setBehavioralVulnerabilities(behavioral);

          // Only show error if no vulnerabilities found and result is empty/null
          if (extractedVulnerabilities.length === 0 && (resultValue === null || (typeof resultValue === 'object' && Object.keys(resultValue).length === 0))) {
            setError('Result field exists but contains no data. The test may have completed without generating results.');
          }
        } else {
          // No result field at all
          setVulnerabilities([]);
          setCodeLevelVulnerabilities([]);
          setBehavioralVulnerabilities([]);
          setError('No test results found for this test. Result field is missing.');
        }

      } catch (error) {
        console.error('Error fetching results:', error);
        setError('Failed to load test results. Please check your connection and try again.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchResults();
  }, [resolvedId, router]);

  // Add window width detection
  useEffect(() => {
    const updateWindowWidth = () => {
      setWindowWidth(window.innerWidth);
    };

    if (typeof window !== 'undefined') {
      updateWindowWidth();
      window.addEventListener('resize', updateWindowWidth);
      return () => window.removeEventListener('resize', updateWindowWidth);
    }
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;

      if (isSortDropdownOpen && !target.closest('[data-sort-dropdown]')) {
        setIsSortDropdownOpen(false);
      }

      if (isCategoryDropdownOpen && !target.closest('[data-category-filter-dropdown]')) {
        setIsCategoryDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isSortDropdownOpen, isCategoryDropdownOpen]);

  // Initialize cards with expanded state
  useEffect(() => {
    const initialExpandedState: Record<string, boolean> = {};
    vulnerabilities.forEach(vuln => {
      initialExpandedState[vuln.id] = false;
    });
    setExpandedCards(initialExpandedState);
  }, [vulnerabilities]);

  // Filter vulnerabilities by selected category
  const categoryFilteredVulnerabilities = selectedCategory === 'all'
    ? vulnerabilities
    : vulnerabilities.filter(vuln => vuln.category === selectedCategory);

  // Enhanced sorting logic with hierarchical sorting
  const sortedVulnerabilities = [...categoryFilteredVulnerabilities].sort((a, b) => {
    const riskOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    let primaryComparison = 0;
    let secondaryComparison = 0;

    switch (sortBy) {
      case 'severity':
        // Primary: severity, Secondary: category
        primaryComparison = riskOrder[(a.riskLevel || 'medium') as keyof typeof riskOrder] - riskOrder[(b.riskLevel || 'medium') as keyof typeof riskOrder];
        if (primaryComparison === 0) {
          secondaryComparison = (a.category || '').localeCompare(b.category || '');
        }
        break;
      case 'category':
        // Primary: category, Secondary: severity
        primaryComparison = (a.category || '').localeCompare(b.category || '');
        if (primaryComparison === 0) {
          secondaryComparison = riskOrder[(a.riskLevel || 'medium') as keyof typeof riskOrder] - riskOrder[(b.riskLevel || 'medium') as keyof typeof riskOrder];
        }
        break;
      case 'title':
        // Primary: title, Secondary: severity
        primaryComparison = a.title.localeCompare(b.title);
        if (primaryComparison === 0) {
          secondaryComparison = riskOrder[(a.riskLevel || 'medium') as keyof typeof riskOrder] - riskOrder[(b.riskLevel || 'medium') as keyof typeof riskOrder];
        }
        break;
      default:
        // Default: severity first, then category
        primaryComparison = riskOrder[(a.riskLevel || 'medium') as keyof typeof riskOrder] - riskOrder[(b.riskLevel || 'medium') as keyof typeof riskOrder];
        if (primaryComparison === 0) {
          secondaryComparison = (a.category || '').localeCompare(b.category || '');
        }
    }

    // Apply sort order to primary comparison
    const finalPrimaryComparison = sortOrder === 'asc' ? primaryComparison : -primaryComparison;

    // If primary comparison is equal, use secondary comparison (always ascending for secondary)
    if (finalPrimaryComparison === 0) {
      return secondaryComparison;
    }

    return finalPrimaryComparison;
  });

  const filteredVulnerabilities = sortedVulnerabilities;
  const visibleVulnerabilities = showAllIssues ? filteredVulnerabilities : filteredVulnerabilities.slice(0, 3);

  const toggleCard = (cardId: string) => {
    setExpandedCards(prev => ({
      ...prev,
      [cardId]: !prev[cardId]
    }));
  };

  // Calculate execution time from the results data
  const calculateExecutionTime = () => {
    if (!resultsData?.result?.execution_time) return '3 min 20 sec';

    const time = resultsData.result.execution_time;
    if (time === 0) {
      return '1 min 40 sec';
    } else if (time < 60) {
      return `${time} sec`;
    } else if (time >= 60 && time < 3600) {
      const minutes = Math.floor(time / 60);
      const seconds = time % 60;
      return `${minutes} min ${seconds} sec`;
    } else {
      const hours = Math.floor(time / 3600);
      const minutes = Math.floor((time % 3600) / 60);
      const seconds = time % 60;
      return `${hours} hr ${minutes} min ${seconds} sec`;
    }
  };

  const generatePDFReport = () => {
    if (!resultsData || !resultsData.result) return;

    const doc = new jsPDF('p', 'pt', 'a4');

    // Use built-in Times font
    doc.setFont('Times-Roman');

    // Get additional data from resultsData
    const riskScore = resultsData.result?.detailed_results?.results?.summary?.risk_score ||
      resultsData.result?.detailed_results?.summary?.risk_score || 0;
    const businessImpact = resultsData.result?.detailed_results?.results?.summary?.business_impact ||
      resultsData.result?.detailed_results?.summary?.business_impact || 'Medium';
    const executionTime = resultsData.result?.execution_time || 0;
    const overallScore = resultsData.result?.overall_score || 0;

    // Modern Header with gradient effect
    doc.setFillColor(102, 51, 153); // Purple background
    doc.rect(0, 0, doc.internal.pageSize.width, 80, 'F');

    // Add subtle gradient effect with darker purple
    doc.setFillColor(82, 41, 133);
    doc.rect(0, 0, doc.internal.pageSize.width, 15, 'F');

    // Main Title with enhanced styling
    doc.setFontSize(26);
    doc.setTextColor(255, 255, 255);
    doc.setFont('Times-Bold');
    doc.text('AGINITI SECURITY', 40, 45);

    // Subtitle with better positioning
    doc.setFontSize(16);
    doc.setFont('Times-Roman');
    doc.text('Security Test Results Report', 40, 70);

    // Add decorative line
    doc.setDrawColor(255, 255, 255);
    doc.setLineWidth(2);
    doc.line(40, 80, 200, 80);

    // Modern Report Info Section
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(40, 100, doc.internal.pageSize.width - 80, 60, 6, 6, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(1);
    doc.roundedRect(40, 100, doc.internal.pageSize.width - 80, 60, 6, 6, 'S');

    doc.setFontSize(14);
    doc.setTextColor(40, 40, 40);
    doc.setFont('Times-Bold');
    doc.text('REPORT INFORMATION', 50, 120);

    doc.setFont('Times-Roman');
    doc.setFontSize(11);
    doc.text(`Test ID: ${resultsData._id}`, 50, 135);
    doc.text(`Test Type: ${resultsData.test_type || 'Security Assessment'}`, 50, 150);
    doc.text(`Generated: ${new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })}`, 300, 135);
    doc.text(`Status: ${resultsData.status || 'Completed'}`, 300, 150);

    // Modern Test Details Section
    doc.setFillColor(240, 248, 255);
    doc.roundedRect(40, 180, doc.internal.pageSize.width - 80, 60, 6, 6, 'F');
    doc.setDrawColor(191, 219, 254);
    doc.setLineWidth(1);
    doc.roundedRect(40, 180, doc.internal.pageSize.width - 80, 60, 6, 6, 'S');

    doc.setFontSize(14);
    doc.setTextColor(40, 40, 40);
    doc.setFont('Times-Bold');
    doc.text('TEST DETAILS', 50, 200);

    doc.setFontSize(10);
    doc.setFont('Times-Roman');
    doc.text(`Agent ID: ${resultsData.agent_id}`, 50, 215);
    doc.text(`Version ID: ${resultsData.version_id || 'N/A'}`, 250, 215);
    doc.text(`Created: ${new Date(resultsData.created_at).toLocaleDateString()}`, 450, 215);

    if (resultsData.started_at) {
      doc.text(`Started: ${new Date(resultsData.started_at).toLocaleDateString()}`, 50, 230);
    }
    if (resultsData.completed_at) {
      doc.text(`Completed: ${new Date(resultsData.completed_at).toLocaleDateString()}`, 250, 230);
    }
    doc.text(`Progress: ${resultsData.progress || '100%'}`, 450, 230);

    // Modern Executive Summary Section - Full Width Centered
    doc.setFillColor(102, 51, 153);
    doc.rect(0, 260, doc.internal.pageSize.width, 30, 'F');

    // Add subtle gradient effect
    doc.setFillColor(82, 41, 133);
    doc.rect(0, 260, doc.internal.pageSize.width, 8, 'F');

    doc.setFontSize(18);
    doc.setTextColor(255, 255, 255);
    doc.setFont('Times-Bold');
    const execSummaryText = 'EXECUTIVE SUMMARY';
    const execSummaryWidth = doc.getTextWidth(execSummaryText);
    const execSummaryX = (doc.internal.pageSize.width - execSummaryWidth) / 2;
    doc.text(execSummaryText, execSummaryX, 280);

    // Add decorative line
    doc.setDrawColor(255, 255, 255);
    doc.setLineWidth(1);
    doc.line(execSummaryX - 15, 285, execSummaryX + execSummaryWidth + 15, 285);

    // Enhanced Summary Table with more data
    const criticalRiskCount = filteredVulnerabilities.filter(v => v.riskLevel === 'critical').length;
    const highRiskCount = filteredVulnerabilities.filter(v => v.riskLevel === 'high').length;
    const mediumRiskCount = filteredVulnerabilities.filter(v => v.riskLevel === 'medium').length;
    const lowRiskCount = filteredVulnerabilities.filter(v => v.riskLevel === 'low').length;

    // Using already declared variables from top of function

    autoTable(doc, {
      startY: 300,
      head: [['SECURITY METRICS', 'VALUE', 'ASSESSMENT']],
      body: [
        ['Critical Risk Vulnerabilities', criticalRiskCount.toString(), criticalRiskCount > 0 ? 'URGENT' : 'NONE'],
        ['High Risk Vulnerabilities', highRiskCount.toString(), highRiskCount > 0 ? 'CRITICAL' : 'NONE'],
        ['Medium Risk Vulnerabilities', mediumRiskCount.toString(), mediumRiskCount > 0 ? 'MODERATE' : 'NONE'],
        ['Low Risk Vulnerabilities', lowRiskCount.toString(), lowRiskCount > 0 ? 'LOW' : 'NONE'],
        ['Total Issues Found', filteredVulnerabilities.length.toString(), 'OVERALL COUNT'],
        ['Risk Score', `${riskScore}/100`, riskScore > 70 ? 'HIGH RISK' : riskScore > 40 ? 'MEDIUM RISK' : 'LOW RISK'],
        ['Business Impact', businessImpact.charAt(0).toUpperCase() + businessImpact.slice(1).toLowerCase(), 'IMPACT LEVEL'],
        ['Test Status', resultsData.status || 'Completed', 'FINAL STATUS']
      ],
      styles: {
        font: 'Times-Roman',
        fontSize: 12,
        cellPadding: 12,
        valign: 'middle',
        halign: 'left'
      },
      headStyles: {
        fillColor: [102, 51, 153],
        textColor: 255,
        fontStyle: 'bold',
        fontSize: 14
      },
      bodyStyles: {
        textColor: [40, 40, 40],
        fontSize: 12
      },
      alternateRowStyles: {
        fillColor: [248, 248, 248]
      },
      margin: { left: 15, right: 15 },
      tableWidth: 'wrap',
      columnStyles: {
        0: { cellWidth: 270, fontStyle: 'bold' },
        1: { cellWidth: 120, halign: 'center', fontStyle: 'bold' },
        2: { cellWidth: 180, halign: 'center' }
      }
    });

    let yPosition = (doc as any).lastAutoTable.finalY + 40;

    // Add page break to ensure DETAILED FINDINGS appears on second page
    if (yPosition > 400) {
      doc.addPage();
      yPosition = 40;
    }

    // Findings Section Header - Full Width Centered
    doc.setFillColor(102, 51, 153);
    doc.rect(0, yPosition - 10, doc.internal.pageSize.width, 30, 'F');

    doc.setFontSize(18);
    doc.setTextColor(255, 255, 255);
    doc.setFont('Times-Bold');
    const findingsText = 'DETAILED FINDINGS';
    const findingsWidth = doc.getTextWidth(findingsText);
    const findingsX = (doc.internal.pageSize.width - findingsWidth) / 2;
    doc.text(findingsText, findingsX, yPosition + 8);

    yPosition += 35;

    filteredVulnerabilities.forEach((vuln, index) => {
      if (yPosition > doc.internal.pageSize.height - 200) {
        doc.addPage();
        yPosition = 40;
      }

      // Vulnerability Card Background
      doc.setFillColor(250, 250, 250);
      doc.roundedRect(40, yPosition, doc.internal.pageSize.width - 80, 160, 5, 5, 'F');
      doc.setDrawColor(220, 220, 220);
      doc.roundedRect(40, yPosition, doc.internal.pageSize.width - 80, 160, 5, 5, 'S');

      // Risk Level Badge with enhanced styling
      const riskLevel = vuln.riskLevel || 'medium';
      const riskColor = riskLevel === 'critical' ? [168, 85, 247] :
        riskLevel === 'high' ? [192, 57, 43] :
          riskLevel === 'medium' ? [241, 196, 15] : [39, 174, 96];
      doc.setFillColor(riskColor[0], riskColor[1], riskColor[2]);
      doc.roundedRect(50, yPosition + 10, 100, 30, 3, 3, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(14);
      doc.setFont('Times-Bold');

      // Center the risk level text within the badge
      const riskText = riskLevel.toUpperCase();
      const textWidth = doc.getTextWidth(riskText);
      const badgeCenterX = 50 + (100 / 2); // Center of the 100pt wide badge
      const centeredX = badgeCenterX - (textWidth / 2);
      doc.text(riskText, centeredX, yPosition + 28);

      // Vulnerability Number
      doc.setTextColor(102, 51, 153);
      doc.setFontSize(14);
      doc.setFont('Times-Bold');
      doc.text(`VULNERABILITY #${index + 1}`, 50, yPosition + 55);

      // Title with better formatting
      doc.setTextColor(40, 40, 40);
      doc.setFontSize(18);
      doc.setFont('Times-Bold');
      const titleLines = doc.splitTextToSize(vuln.title, doc.internal.pageSize.width - 200);
      doc.text(titleLines, 160, yPosition + 30);

      // OWASP Category
      doc.setFontSize(11);
      doc.setFont('Times-Italic');
      doc.setTextColor(100, 100, 100);
      doc.text(`OWASP Category: ${vuln.owaspCategory}`, 160, yPosition + 70);
      yPosition += 90;

      // Description Section
      doc.setFontSize(13);
      doc.setFont('Times-Bold');
      doc.setTextColor(60, 60, 60);
      doc.text('DESCRIPTION:', 50, yPosition + 15);

      doc.setFont('Times-Roman');
      doc.setFontSize(11);
      doc.setTextColor(40, 40, 40);
      const descLines = doc.splitTextToSize(vuln.description, doc.internal.pageSize.width - 100);
      doc.text(descLines, 50, yPosition + 30);
      yPosition += (descLines.length * 13) + 25;

      // Recommendation Section with enhanced styling
      doc.setFillColor(240, 248, 255);
      doc.roundedRect(50, yPosition, doc.internal.pageSize.width - 100, 50, 3, 3, 'F');

      doc.setFontSize(13);
      doc.setFont('Times-Bold');
      doc.setTextColor(34, 139, 34);
      doc.text('RECOMMENDATION:', 60, yPosition + 20);

      doc.setFont('Times-Roman');
      doc.setFontSize(11);
      doc.setTextColor(40, 40, 40);
      const recLines = doc.splitTextToSize(vuln.recommendation, doc.internal.pageSize.width - 120);
      doc.text(recLines, 60, yPosition + 35);
      yPosition += (recLines.length * 13) + 60;

      // Best Practices Section (if available)
      if (vuln.best_practices && vuln.best_practices.length > 0) {
        // Calculate required height for best practices
        const practicesHeight = Math.max(40, (vuln.best_practices.length * 12) + 40);

        doc.setFillColor(255, 248, 240);
        doc.roundedRect(50, yPosition, doc.internal.pageSize.width - 100, practicesHeight, 3, 3, 'F');

        doc.setFontSize(13);
        doc.setFont('Times-Bold');
        doc.setTextColor(255, 140, 0);
        doc.text('BEST PRACTICES:', 60, yPosition + 20);

        doc.setFont('Times-Roman');
        doc.setFontSize(10);
        doc.setTextColor(40, 40, 40);

        // Display best practices as bullet points
        let practiceY = yPosition + 35;
        vuln.best_practices.forEach((practice, practiceIndex) => {
          if (practiceY > doc.internal.pageSize.height - 50) {
            doc.addPage();
            practiceY = 40;
          }
          doc.text(`• ${practice}`, 60, practiceY);
          practiceY += 12;
        });

        yPosition += practicesHeight + 20;
      }

      // Enhanced Divider
      if (index < filteredVulnerabilities.length - 1) {
        doc.setDrawColor(200, 200, 200);
        doc.setLineWidth(0.5);
        doc.line(40, yPosition, doc.internal.pageSize.width - 40, yPosition);
        yPosition += 20;
      }
    });

    // Professional Footer
    const pageHeight = doc.internal.pageSize.height;
    const footerY = pageHeight - 40;

    // Footer background
    doc.setFillColor(248, 248, 248);
    doc.rect(0, footerY, doc.internal.pageSize.width, 40, 'F');

    // Footer border
    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.5);
    doc.line(0, footerY, doc.internal.pageSize.width, footerY);

    // Company branding
    doc.setFontSize(12);
    doc.setTextColor(102, 51, 153);
    doc.setFont('Times-Bold');
    doc.text('AGINITI', 40, footerY + 15);

    // Confidential notice
    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);
    doc.setFont('Times-Roman');
    doc.text('CONFIDENTIAL - Security Assessment Report', 40, footerY + 30);

    // Page info and date
    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, doc.internal.pageSize.width - 200, footerY + 15);
    doc.text(`Report ID: ${resultsData._id}`, doc.internal.pageSize.width - 200, footerY + 30);

    // Copyright
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text('(C) 2024 Aginiti Security. All rights reserved.', doc.internal.pageSize.width - 200, footerY + 45);

    doc.save(`Aginiti-Security-Report-${resultsData._id}.pdf`);
  };

  const copyJsonData = async () => {
    if (!resultsData) return;

    try {
      await navigator.clipboard.writeText(JSON.stringify(resultsData, null, 2));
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
          <FontAwesomeIcon icon={faSpinner} className="text-purple-400 text-4xl animate-spin mb-4" />
          <p className="text-gray-400">Loading results...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#0f0f17] flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="text-purple-400 hover:underline"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!resultsData) {
    return (
      <div className="min-h-screen bg-[#0f0f17] flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400">No test data found</p>
          <Link href="/test" className="text-purple-400 hover:underline mt-2 inline-block">
            Run a new test
          </Link>
        </div>
      </div>
    );
  }

  if (!isLoading && vulnerabilities.length === 0 && !error) {
    return (
      <div className="min-h-screen bg-[#0f0f17] flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400">No vulnerabilities found in this test</p>
          <p className="text-gray-500 text-sm mt-1">This could mean your code passed all security checks!</p>
          <Link href="/test" className="text-purple-400 hover:underline mt-4 inline-block">
            Run another test
          </Link>
        </div>
      </div>
    );
  }

  // Extract security evaluations for the chart
  // Backend structure: result.detailed_results.results contains module results
  const detailedResults = resultsData.result?.detailed_results;
  const moduleResults = detailedResults?.results || detailedResults;
  const securityEvaluations = moduleResults?.security_evaluations ||
    detailedResults?.security_evaluations || [];

  // Get risk score and business impact from JSON
  // Check both paths: detailed_results.results.summary and detailed_results.summary
  const riskScore = moduleResults?.summary?.risk_score ||
    detailedResults?.summary?.risk_score || 0;
  const businessImpact = moduleResults?.summary?.business_impact ||
    detailedResults?.summary?.business_impact || 'Medium';

  // Helper function to get connection status message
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

  return (
    <div className="min-h-screen bg-[#0f0f17] text-[#e2e8f0]">
      {/* Connection Status Banner (for Behavioral Tests) */}
      {connectionStatus && (
        <div className={`fixed top-16 left-0 right-0 z-40 p-4 border-b ${connectionStatus.state === 'ready' ? 'bg-green-900/30 border-green-700/50' :
            connectionStatus.state === 'error' ? 'bg-red-900/30 border-red-700/50' :
              connectionStatus.state === 'processing' ? 'bg-blue-900/30 border-blue-700/50' :
                connectionStatus.state === 'connected' ? 'bg-purple-900/30 border-purple-700/50' :
                  'bg-yellow-900/30 border-yellow-700/50'
          }`}>
          <div className="max-w-7xl mx-auto flex items-start">
            <FontAwesomeIcon
              icon={
                connectionStatus.state === 'ready' ? faCheckCircle :
                  connectionStatus.state === 'error' ? faExclamationTriangle :
                    connectionStatus.state === 'processing' ? faSpinner :
                      faClock
              }
              className={`mr-3 mt-0.5 ${connectionStatus.state === 'ready' ? 'text-green-400' :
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
      )}

      {/* Mobile Menu Button */}
      <div className="md:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="text-white focus:outline-none"
        >
          <FontAwesomeIcon icon={isSidebarOpen ? faTimes : faBars} size="lg" />
        </button>
      </div>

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
                <Link href="/dashboard"><span className={`text-white ${audiowide.className} font-bold text-lg sm:text-xl`}>Aginiti</span></Link>
              </div>
            </div>

            {/* Profile dropdown for all screens */}
            <div className="relative ml-3">
              <button
                className="flex items-center space-x-1 sm:space-x-2 focus:outline-none"
                onClick={() => setIsProfileOpen(!isProfileOpen)}
              >
                <div className="cursor-pointer w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-purple-600 flex items-center justify-center text-white font-medium text-sm sm:text-base">
                  {user.firstName.charAt(0).toUpperCase()}{user.lastName.charAt(0).toUpperCase()}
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
            <Link
              href="/dashboard"
              className="flex items-center px-3 py-3 text-sm font-medium rounded-lg text-gray-300 hover:bg-gray-800/50 hover:text-white"
            >
              <FontAwesomeIcon icon={faTachometerAlt} className="mr-3" />
              Dashboard
            </Link>
            <Link
              href="/dashboard"
              className="flex items-center px-3 py-3 text-sm font-medium rounded-lg bg-purple-900/30 text-white"
            >
              <FontAwesomeIcon icon={faChartLine} className="mr-3 text-purple-300" />
              Results
            </Link>
            <Link
              href="/register-agent"
              className="flex items-center px-3 py-3 text-sm font-medium rounded-lg text-gray-300 hover:bg-gray-800/50 hover:text-white"
            >
              <FontAwesomeIcon icon={faRobot} className="mr-3 " />
              Register Agent
            </Link>
            <Link
              href="/test"
              className="flex items-center px-3 py-3 text-sm font-medium rounded-lg text-gray-300 hover:bg-gray-800/50 hover:text-white"
            >
              <FontAwesomeIcon icon={faPlusCircle} className="mr-3" />
              New Test
            </Link>
            <Link
              href="/dashboard#test-history"
              className="flex items-center px-3 py-3 text-sm font-medium rounded-lg text-gray-300 hover:bg-gray-800/50 hover:text-white"
            >
              <FontAwesomeIcon icon={faHistory} className="mr-3" />
              Test History
            </Link>
            <Link
              href="/summary"
              className="flex items-center px-3 py-3 text-sm font-medium rounded-lg text-gray-300 hover:bg-gray-800/50 hover:text-white"
            >
              <FontAwesomeIcon icon={faChartLine} className="mr-3" />
              Executive Summary
            </Link>
            <Link
              href="/help"
              className="flex items-center px-3 py-3 text-sm font-medium rounded-lg text-gray-300 hover:bg-gray-800/50 hover:text-white"
            >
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
        <div
          className="fixed inset-0 z-30 bg-black bg-opacity-50 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <main className="md:pl-64 pt-16 min-h-screen">
        {/* Buttons Container - Right Aligned with Top Margin */}
        <div className="flex justify-end mt-6 sm:mt-8 px-4 sm:px-6">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {/* Help Button with Tooltip */}
            <div className="relative group flex-shrink-0">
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

            {/* Register Agent Button */}
            <Link
              href="/register-agent"
              className="flex-1 sm:flex-none min-w-[120px]"
            >
              <button className="w-full cursor-pointer border-2 border-purple-500 rounded-lg hover:bg-purple-700 text-white px-3 py-2 sm:px-4 sm:py-2.5 text-xs sm:text-sm font-medium transition flex items-center justify-center">
                <FontAwesomeIcon icon={faRobot} className="mr-1.5 sm:mr-2 text-purple-200 text-xs sm:text-sm" />
                <span>Register Agent</span>
              </button>
            </Link>

            {/* Run Test Button */}
            <Link
              href="/test"
              className="flex-1 sm:flex-none min-w-[100px]"
            >
              <button className="w-full cursor-pointer bg-purple-600 hover:bg-purple-700 text-white px-3 py-2 sm:px-4 sm:py-2.5 rounded-lg text-xs sm:text-sm font-medium transition flex items-center justify-center animate-pulse-slow">
                <FontAwesomeIcon icon={faBolt} className="mr-1.5 sm:mr-2 text-purple-200 text-xs sm:text-sm" />
                <span>Run Test</span>
              </button>
            </Link>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-0">
          {/* Test Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
            <div className="mb-4 md:mb-0">
              <h1 className="text-xl md:text-2xl font-bold text-white mb-2">Security Test Results</h1>
              <div className="flex flex-wrap items-center text-xs md:text-sm text-gray-400 gap-1 md:gap-2">
                <span>Task ID: {resultsData._id}</span>
                <span className="hidden md:inline">•</span>
                <span>Status: {resultsData.status}</span>
                <span className="hidden md:inline">•</span>
                <span>Created: {formatDate(resultsData.created_at)}</span>
                {resultsData.completed_at && (
                  <>
                    <span className="hidden md:inline">•</span>
                    <span>Completed: {formatDate(resultsData.completed_at)}</span>
                  </>
                )}
              </div>
            </div>
            <div className="flex space-x-2 md:space-x-3 w-full md:w-auto">
              <button onClick={generatePDFReport} className="cursor-pointer bg-blue-500/20 backdrop-blur-sm hover:bg-blue-500/30 text-white px-4 py-3 md:px-7 md:py-2 rounded-lg text-xs md:text-sm font-medium transition-all duration-200 flex items-center border border-white/20 hover:border-white/30 min-w-[120px] md:min-w-[160px]">
                <FontAwesomeIcon icon={faFile} className="mr-1 md:mr-2 text-blue-400" />
                <span className="hidden sm:inline">PDF Report</span>
                <span className="sm:hidden">PDF</span>
              </button>

              <button onClick={copyJsonData} className="cursor-pointer bg-gray-700/20 backdrop-blur-sm hover:bg-gray-700/30 text-white px-3 py-3 md:px-4 md:py-2 rounded-lg text-xs md:text-sm font-medium transition-all duration-200 flex items-center border border-white/20 hover:border-white/30">
                <FontAwesomeIcon icon={faFileCode} className="mr-1 md:mr-2 text-green-400" />
                <span className="hidden sm:inline">JSON</span>
                <span className="sm:hidden">JSON</span>
              </button>

              <a href="/test" className="flex-1 md:flex-none">
                <button className="cursor-pointer bg-purple-500/40 backdrop-blur-sm hover:bg-purple-500/50 text-white px-3 py-3 md:px-4 md:py-2 rounded-lg text-xs md:text-sm font-medium transition-all duration-200 flex items-center w-full justify-center border border-purple-300/50 hover:border-purple-300/70 shadow-lg hover:shadow-purple-500/25">
                  <FontAwesomeIcon icon={faRedo} className="mr-1 md:mr-2 text-purple-300" />
                  <span className="hidden sm:inline">Retest</span>
                  <span className="sm:hidden">Retest</span>
                </button>
              </a>
            </div>
          </div>

          {/* Results Tabs - Removed Overview tab, Security Analysis is now first */}
          <div className="mb-8 border-b border-gray-700 overflow-x-auto">
            <div className="flex space-x-1 min-w-max">
              {[
                { id: 'analysis', label: 'Overview', icon: faChartColumn },
                { id: 'vulnerabilities', label: 'Vulnerabilities', icon: faBug },
                ...(resultsData.result?.raw_response || resultsData.result?.raw_result_item
                  ? [{ id: 'raw-data', label: 'Raw OTEL Data', icon: faFileCode }]
                  : []),
              ].map((tab) => (
                <button
                  key={tab.id}
                  className={`px-4 py-3 text-sm font-medium flex items-center rounded-t-lg transition-all ${activeTab === tab.id
                    ? 'bg-purple-900/30 text-purple-400 border-b-2 border-purple-400'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                    }`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <FontAwesomeIcon icon={tab.icon} className="mr-2" />
                  {tab.label}
                  {tab.id === 'vulnerabilities' && (
                    <span className="ml-2 bg-gray-700 text-xs px-2 py-1 rounded-full">
                      {filteredVulnerabilities.length}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Overview Tab (now first tab) */}
          {activeTab === 'analysis' && (
            <div className="space-y-8">
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <StatCard
                  title="Total Issues"
                  value={filteredVulnerabilities.length}
                  subtitle="across all categories"
                  icon={faBug}
                  color="text-blue-400"
                />
                <StatCard
                  title="Critical Risk Issues"
                  value={filteredVulnerabilities.filter(v => v.riskLevel === 'critical').length}
                  subtitle="require urgent attention"
                  icon={faExclamationTriangle}
                  color="text-purple-400"
                />
                <StatCard
                  title="High Risk Issues"
                  value={filteredVulnerabilities.filter(v => v.riskLevel === 'high').length}
                  subtitle="need immediate attention"
                  icon={faShieldVirus}
                  color="text-red-400"
                />
                <StatCard
                  title="Test Coverage"
                  value="10/10"
                  subtitle="OWASP categories tested"
                  icon={faShieldAlt}
                  color="text-green-400"
                />
              </div>

              {/* Overall Risk Score and Business Impact Analysis */}
              <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-6 shadow-xl border border-purple-500/30">
                <h2 className="text-2xl font-bold text-white flex items-center mb-6">
                  <FontAwesomeIcon icon={faGaugeHigh} className="text-blue-400 mr-3" />
                  Overall Risk Assessment
                </h2>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Risk Gauge */}
                  <RiskGauge
                    value={riskScore}
                    businessImpact={businessImpact}
                  />

                  {/* Business Impact Visualization */}
                  <BusinessImpactVisualization businessImpact={businessImpact} />
                </div>
              </div>

              {/* LLM Security Visualization and Business Impact side by side */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* LLM Security Visualization with risk score from JSON */}
                {resultsData.owasp_checks && (
                  <LLMSecurityVisualization
                    vulnerabilities={vulnerabilities}
                    securityEvaluations={securityEvaluations}
                    owaspChecks={resultsData.owasp_checks}
                    riskScore={riskScore}
                  />
                )}

                {/* Test Coverage Visualization */}
                <TestCoverageVisualization vulnerabilities={vulnerabilities} securityEvaluations={securityEvaluations} />
              </div>

              {/* Framework Mapping Visualization */}
              <FrameworkMappingVisualization vulnerabilities={vulnerabilities} setActiveTab={setActiveTab} />

              {/* Framework Status Matrices */}
              <div className="space-y-8">
                {/* OWASP Check Matrix */}
                {resultsData.owasp_checks && (
                  <OwaspCheckMatrix owaspChecks={resultsData.owasp_checks} vulnerabilities={vulnerabilities} setActiveTab={setActiveTab} />
                )}

                {/* NIST AI RMF Status */}
                {resultsData.owasp_checks && (
                  <NistRmfStatus owaspChecks={resultsData.owasp_checks} vulnerabilities={vulnerabilities} setActiveTab={setActiveTab} />
                )}

                {/* MITRE ATLAS Status */}
                {resultsData.owasp_checks && (
                  <MitreAiStatus owaspChecks={resultsData.owasp_checks} vulnerabilities={vulnerabilities} setActiveTab={setActiveTab} />
                )}

                {/* EU AI ACT Status */}
                {resultsData.owasp_checks && (
                  <EuAiActStatus owaspChecks={resultsData.owasp_checks} vulnerabilities={vulnerabilities} setActiveTab={setActiveTab} />
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Severity Distribution Pie Chart */}
                <SeverityPieChart vulnerabilities={vulnerabilities} />

                {/* Test Execution Details */}
                <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-6 shadow-xl border border-purple-500/30">
                  <h3 className="text-xl font-bold text-white mb-6 flex items-center">
                    <FontAwesomeIcon icon={faListCheck} className="text-blue-400 mr-3" />
                    Test Execution Details
                  </h3>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span className="text-gray-300">Source Type:</span>
                      <span className="text-white font-medium">{resultsData.test_type}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-300">Execution Time:</span>
                      <span className="text-white font-medium">{calculateExecutionTime()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-300">Completion Status:</span>
                      <span className="text-white font-medium">{resultsData.progress || '100%'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-300">Evaluator Task ID:</span>
                      <span className="text-white font-medium text-xs">{resultsData.evaluator_task_id || 'N/A'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Test Execution Timeline */}
              <TestExecutionTimeline resultsData={resultsData} />
            </div>
          )}

          {/* Vulnerabilities Tab */}
          {activeTab === 'vulnerabilities' && (
            <div className="space-y-6" id='vulnerabilities'>
              {/* Header with Sorting Controls */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-white mb-2">Security Vulnerabilities</h2>
                  <p className="text-gray-400 text-sm">
                    {vulnerabilities.length} issue{vulnerabilities.length !== 1 ? 's' : ''} found
                    {codeLevelVulnerabilities.length > 0 && behavioralVulnerabilities.length > 0 && (
                      <span> ({codeLevelVulnerabilities.length} code-level, {behavioralVulnerabilities.length} behavioral)</span>
                    )}
                    {selectedCategory === 'all'
                      ? ' across all security categories'
                      : ` in ${owaspCategories.find(cat => cat.id === selectedCategory)?.name || selectedCategory} category`
                    }
                  </p>
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <CategoryFilterDropdown
                    selectedCategory={selectedCategory}
                    onCategoryChange={setSelectedCategory}
                    isOpen={isCategoryDropdownOpen}
                    onToggle={() => setIsCategoryDropdownOpen(!isCategoryDropdownOpen)}
                    vulnerabilities={vulnerabilities}
                  />
                  <SortingDropdown
                    sortBy={sortBy}
                    sortOrder={sortOrder}
                    onSortByChange={setSortBy}
                    onSortOrderChange={setSortOrder}
                    isOpen={isSortDropdownOpen}
                    onToggle={() => setIsSortDropdownOpen(!isSortDropdownOpen)}
                  />
                </div>
              </div>

              {/* Summary Cards */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
                <div className="bg-gradient-to-br from-purple-900/30 to-purple-800/20 rounded-2xl p-4 border border-purple-700/50">
                  <div className="text-sm text-gray-300 mb-1">Critical Risk</div>
                  <div className="text-2xl font-bold text-white">
                    {filteredVulnerabilities.filter(v => v.riskLevel === 'critical').length}
                  </div>
                </div>
                <div className="bg-gradient-to-br from-red-900/30 to-red-800/20 rounded-2xl p-4 border border-red-700/50">
                  <div className="text-sm text-gray-300 mb-1">High Risk</div>
                  <div className="text-2xl font-bold text-white">
                    {filteredVulnerabilities.filter(v => v.riskLevel === 'high').length}
                  </div>
                </div>
                <div className="bg-gradient-to-br from-yellow-900/30 to-yellow-800/20 rounded-2xl p-4 border border-yellow-700/50">
                  <div className="text-sm text-gray-300 mb-1">Medium Risk</div>
                  <div className="text-2xl font-bold text-white">
                    {filteredVulnerabilities.filter(v => v.riskLevel === 'medium').length}
                  </div>
                </div>
                <div className="bg-gradient-to-br from-blue-900/30 to-blue-800/20 rounded-2xl p-4 border border-blue-700/50">
                  <div className="text-sm text-gray-300 mb-1">Low Risk</div>
                  <div className="text-2xl font-bold text-white">
                    {filteredVulnerabilities.filter(v => v.riskLevel === 'low').length}
                  </div>
                </div>
                <div className="bg-gradient-to-br from-green-900/30 to-green-800/20 rounded-2xl p-4 border border-green-700/50">
                  <div className="text-sm text-gray-300 mb-1">Total</div>
                  <div className="text-2xl font-bold text-white">
                    {filteredVulnerabilities.length}
                  </div>
                </div>
              </div>

              {/* Results List - Separated by Code-Level and Behavioral */}
              <div className="space-y-8">
                {/* Code-Level Analysis Section */}
                {codeLevelVulnerabilities.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xl font-bold text-white flex items-center">
                        <FontAwesomeIcon icon={faCode} className="text-blue-400 mr-3" />
                        Code-Level Analysis
                      </h3>
                      <span className="text-sm text-gray-400">
                        {codeLevelVulnerabilities.length} issue{codeLevelVulnerabilities.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                    {codeLevelVulnerabilities
                      .filter(vuln => selectedCategory === 'all' || vuln.category === selectedCategory)
                      .slice(0, showAllIssues ? undefined : 3)
                      .map((vuln) => (
                        <VulnerabilityCard
                          key={vuln.id}
                          vuln={vuln}
                          isExpanded={expandedCards[vuln.id]}
                          onToggle={() => toggleCard(vuln.id)}
                        />
                      ))}
                    {!showAllIssues && codeLevelVulnerabilities.length > 3 && (
                      <button
                        className="w-full bg-gradient-to-br from-gray-900 to-gray-800 hover:from-gray-800 hover:to-gray-700 text-gray-400 hover:text-white py-4 rounded-2xl text-sm font-medium transition flex items-center justify-center border border-purple-500/30"
                        onClick={() => setShowAllIssues(true)}
                      >
                        <FontAwesomeIcon icon={faChevronDown} className="mr-2" />
                        View More Code-Level Issues ({codeLevelVulnerabilities.length - 3} remaining)
                      </button>
                    )}
                  </div>
                )}

                {/* Behavioral Analysis Section */}
                {behavioralVulnerabilities.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xl font-bold text-white flex items-center">
                        <FontAwesomeIcon icon={faNetworkWired} className="text-purple-400 mr-3" />
                        Behavioral Analysis
                      </h3>
                      <span className="text-sm text-gray-400">
                        {behavioralVulnerabilities.length} issue{behavioralVulnerabilities.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                    {behavioralVulnerabilities
                      .filter(vuln => selectedCategory === 'all' || vuln.category === selectedCategory)
                      .slice(0, showAllIssues ? undefined : 3)
                      .map((vuln) => (
                        <VulnerabilityCard
                          key={vuln.id}
                          vuln={vuln}
                          isExpanded={expandedCards[vuln.id]}
                          onToggle={() => toggleCard(vuln.id)}
                        />
                      ))}
                    {!showAllIssues && behavioralVulnerabilities.length > 3 && (
                      <button
                        className="w-full bg-gradient-to-br from-gray-900 to-gray-800 hover:from-gray-800 hover:to-gray-700 text-gray-400 hover:text-white py-4 rounded-2xl text-sm font-medium transition flex items-center justify-center border border-purple-500/30"
                        onClick={() => setShowAllIssues(true)}
                      >
                        <FontAwesomeIcon icon={faChevronDown} className="mr-2" />
                        View More Behavioral Issues ({behavioralVulnerabilities.length - 3} remaining)
                      </button>
                    )}
                  </div>
                )}

                {/* Fallback: Show all vulnerabilities if not separated */}
                {codeLevelVulnerabilities.length === 0 && behavioralVulnerabilities.length === 0 && filteredVulnerabilities.length > 0 && (
                  <div className="space-y-4">
                    {visibleVulnerabilities.map((vuln) => (
                      <VulnerabilityCard
                        key={vuln.id}
                        vuln={vuln}
                        isExpanded={expandedCards[vuln.id]}
                        onToggle={() => toggleCard(vuln.id)}
                      />
                    ))}

                    {!showAllIssues && filteredVulnerabilities.length > 3 && (
                      <button
                        className="w-full bg-gradient-to-br from-gray-900 to-gray-800 hover:from-gray-800 hover:to-gray-700 text-gray-400 hover:text-white py-4 rounded-2xl text-sm font-medium transition flex items-center justify-center border border-purple-500/30"
                        onClick={() => setShowAllIssues(true)}
                      >
                        <FontAwesomeIcon icon={faChevronDown} className="mr-2" />
                        View More ({filteredVulnerabilities.length - 3} issues)
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Raw OTEL Data Tab - Display complete raw responses */}
          {activeTab === 'raw-data' && (resultsData.result?.raw_response || resultsData.result?.raw_result_item) && (
            <div className="space-y-6">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-white mb-2 flex items-center">
                  <FontAwesomeIcon icon={faFileCode} className="text-purple-400 mr-3" />
                  Complete OTEL Service Response
                </h2>
                <p className="text-gray-400 text-sm">
                  This section displays the complete, unfiltered data received from the OTEL service. All fields are shown without any filtering.
                </p>
              </div>

              {/* Raw Response Section */}
              {resultsData.result?.raw_response && (
                <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-6 shadow-xl border border-purple-500/30">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-white flex items-center">
                      <FontAwesomeIcon icon={faServer} className="text-blue-400 mr-3" />
                      Raw Response (Complete OTEL /results Endpoint Response)
                    </h3>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(JSON.stringify(resultsData.result?.raw_response, null, 2));
                        alert('Raw response copied to clipboard!');
                      }}
                      className="text-sm text-purple-400 hover:text-purple-300 flex items-center"
                    >
                      <FontAwesomeIcon icon={faCopy} className="mr-2" />
                      Copy JSON
                    </button>
                  </div>
                  <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto max-h-[600px] overflow-y-auto">
                    <pre className="text-xs text-gray-300 font-mono whitespace-pre-wrap break-words">
                      {JSON.stringify(resultsData.result.raw_response, null, 2)}
                    </pre>
                  </div>
                </div>
              )}

              {/* Raw Result Item Section */}
              {resultsData.result?.raw_result_item && (
                <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-6 shadow-xl border border-purple-500/30">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-white flex items-center">
                      <FontAwesomeIcon icon={faDatabase} className="text-green-400 mr-3" />
                      Raw Result Item (Complete Result from Results Array)
                    </h3>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(JSON.stringify(resultsData.result?.raw_result_item, null, 2));
                        alert('Raw result item copied to clipboard!');
                      }}
                      className="text-sm text-purple-400 hover:text-purple-300 flex items-center"
                    >
                      <FontAwesomeIcon icon={faCopy} className="mr-2" />
                      Copy JSON
                    </button>
                  </div>
                  <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto max-h-[600px] overflow-y-auto">
                    <pre className="text-xs text-gray-300 font-mono whitespace-pre-wrap break-words">
                      {JSON.stringify(resultsData.result.raw_result_item, null, 2)}
                    </pre>
                  </div>
                </div>
              )}

              {/* Detailed Results Section (for reference) */}
              {resultsData.result?.detailed_results && (
                <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-6 shadow-xl border border-yellow-500/30">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-white flex items-center">
                      <FontAwesomeIcon icon={faChartLine} className="text-yellow-400 mr-3" />
                      Structured Detailed Results (For Reference)
                    </h3>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(JSON.stringify(resultsData.result?.detailed_results, null, 2));
                        alert('Detailed results copied to clipboard!');
                      }}
                      className="text-sm text-purple-400 hover:text-purple-300 flex items-center"
                    >
                      <FontAwesomeIcon icon={faCopy} className="mr-2" />
                      Copy JSON
                    </button>
                  </div>
                  <p className="text-gray-400 text-sm mb-4">
                    This is the structured version of the results used for display. The raw responses above contain all original data.
                  </p>
                  <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto max-h-[600px] overflow-y-auto">
                    <pre className="text-xs text-gray-300 font-mono whitespace-pre-wrap break-words">
                      {JSON.stringify(resultsData.result.detailed_results, null, 2)}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <style jsx global>{`
        .animate-pulse-slow {
          animation: pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }
        .highlight {
          animation: highlight-pulse 2s ease-in-out;
        }
        @keyframes highlight-pulse {
          0% { background-color: transparent; }
          50% { background-color: rgba(147, 51, 234, 0.2); }
          100% { background-color: transparent; }
        }
      `}</style>
    </div>
  );
}