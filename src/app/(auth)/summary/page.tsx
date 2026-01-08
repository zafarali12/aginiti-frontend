'use client';

import { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import { useAuth } from '@/context/AuthContext';
import AuthLayout from '@/components/layout/AuthLayout';

import {
    faShieldAlt,
    faChevronDown,
    faChevronUp,
    faDownload,
    faChartLine,
    faMedal,
    faTrophy,
    faExclamationTriangle,
    faCheckCircle,
    faArrowTrendUp,
    faArrowTrendDown,
    faLightbulb,
    faShieldVirus,
    faClockRotateLeft,
    faRocket,
    faRobot,
    faSpinner,
    faSync,
    faDatabase,
    faCloud,
    faBolt,
    faEye,
    faChartBar,
    faMinus,
    faGlobe,
    faServer,
    faCog,
    faRefresh,
    faPlay,
    faPause,
    faStop,
    faGaugeHigh,
    faChartPie,
    faNetworkWired
} from '@fortawesome/free-solid-svg-icons';
import autoTable from 'jspdf-autotable';
import { useRouter } from 'next/navigation';
import {
    ResponsiveContainer,
    RadialBarChart,
    RadialBar,
    PolarAngleAxis,
    BarChart,
    Bar,
    Cell,
    XAxis,
    YAxis,
    Tooltip,
    Legend,
    LineChart,
    Line,
    CartesianGrid,
    AreaChart,
    Area,
    RadarChart,
    Radar,
    PolarGrid,
    PolarRadiusAxis,
    PieChart,
    Pie,
    Sector
} from 'recharts';

type AgentSummary = {
    id: string;
    name: string;
    latestVersion: string;
    securityScore: number;
    riskLevel: 'low' | 'medium' | 'high';
    highRiskItems: number;
    mediumRiskItems: number;
    lowRiskItems: number;
    strengths: string[];
    criticalConcerns: string[];
    recommendations: string[];
    trend: 'improving' | 'declining' | 'stable';
    lastTested: string;
    usage: 'high' | 'medium' | 'low';
    businessImpact: 'critical' | 'high' | 'medium' | 'low';
    status: 'active' | 'inactive' | 'maintenance';
    uptime: number;
    responseTime: number;
    totalTests: number;
    lastUpdated: string;
    environment: 'production' | 'staging' | 'development';
    compliance: string[];
    performance: {
        cpu: number;
        memory: number;
        latency: number;
    };
};

type APIData = {
    agents: AgentSummary[];
    summary: {
        totalAgents: number;
        avgSecurityScore: number;
        lowRiskAgents: number;
        criticalAgents: number;
        improvingAgents: number;
        totalIssues: number;
        lastUpdated: string;
        systemHealth: 'excellent' | 'good' | 'warning' | 'critical';
    };
    loading: boolean;
    error: string | null;
};

// Realistic API data simulation
const generateRealisticData = (): APIData => {
    const agents: AgentSummary[] = [
        {
            id: 'agent-001',
            name: 'ChatBot Pro',
            latestVersion: 'Nexus v2.4.1',
            securityScore: 94,
            riskLevel: 'low',
            highRiskItems: 0,
            mediumRiskItems: 2,
            lowRiskItems: 3,
            strengths: [
                'Zero high-risk vulnerabilities detected',
                'Complete OWASP LLM Top 10 coverage',
                'Advanced prompt injection protection',
                'Real-time threat monitoring enabled'
            ],
            criticalConcerns: [
                'Slightly elevated memory consumption',
                'Complex configuration requirements'
            ],
            recommendations: [
                'Deploy to all production environments',
                'Standardize on Nexus version company-wide',
                'Enable automated security updates'
            ],
            trend: 'improving',
            lastTested: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
            usage: 'high',
            businessImpact: 'critical',
            status: 'active',
            uptime: 99.8,
            responseTime: 190,
            totalTests: 247,
            lastUpdated: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
            environment: 'production',
            compliance: ['OWASP', 'GDPR', 'NIST', 'EU AI ACT', 'MITRE ATLAS', 'AIDA'],
            performance: { cpu: 45, memory: 67, latency: 120 }
        },
        {
            id: 'agent-002',
            name: 'CodeGenius AI',
            latestVersion: 'Prime v3.1.2',
            securityScore: 98,
            riskLevel: 'low',
            highRiskItems: 0,
            mediumRiskItems: 1,
            lowRiskItems: 1,
            strengths: [
                'Perfect security score maintained',
                'Enterprise-grade security controls',
                'Automated vulnerability patching',
                'Zero false positives in testing'
            ],
            criticalConcerns: [
                'Higher computational requirements',
                'Premium licensing costs'
            ],
            recommendations: [
                'Ideal for security-critical applications',
                'Enable auto-update for security patches',
                'Consider for all new deployments'
            ],
            trend: 'stable',
            lastTested: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
            usage: 'medium',
            businessImpact: 'high',
            status: 'active',
            uptime: 99.9,
            responseTime: 145,
            totalTests: 192,
            lastUpdated: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
            environment: 'production',
            compliance: ['OWASP', 'GDPR', 'NIST', 'EU AI ACT', 'MITRE ATLAS', 'AIDA'],
            performance: { cpu: 38, memory: 52, latency: 95 }
        },
        {
            id: 'agent-003',
            name: 'MarketAnalyzer AI',
            latestVersion: 'v3.2.1',
            securityScore: 78,
            riskLevel: 'medium',
            highRiskItems: 2,
            mediumRiskItems: 4,
            lowRiskItems: 6,
            strengths: [
                'Excellent data visualization capabilities',
                'Fast response times under normal load',
                'Comprehensive market analysis features'
            ],
            criticalConcerns: [
                'Two high-risk data leakage vulnerabilities',
                'Incomplete security control implementation',
                'Potential prompt injection vectors'
            ],
            recommendations: [
                'Upgrade to v3.3.0 (available Q1 2024)',
                'Implement interim security controls',
                'Schedule immediate security review'
            ],
            trend: 'declining',
            lastTested: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
            usage: 'high',
            businessImpact: 'critical',
            status: 'active',
            uptime: 127.2,
            responseTime: 180,
            totalTests: 156,
            lastUpdated: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
            environment: 'staging',
            compliance: ['OWASP', 'GDPR', 'NIST', 'EU AI ACT'],
            performance: { cpu: 72, memory: 84, latency: 180 }
        },
        {
            id: 'agent-004',
            name: 'DataProcessor AI',
            latestVersion: 'v1.8.3',
            securityScore: 85,
            riskLevel: 'low',
            highRiskItems: 0,
            mediumRiskItems: 3,
            lowRiskItems: 4,
            strengths: [
                'Robust data processing capabilities',
                'Good security baseline',
                'Regular security updates'
            ],
            criticalConcerns: [
                'Some legacy code vulnerabilities',
                'Limited real-time monitoring'
            ],
            recommendations: [
                'Implement enhanced monitoring',
                'Schedule code refactoring',
                'Consider migration to newer version'
            ],
            trend: 'improving',
            lastTested: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
            usage: 'medium',
            businessImpact: 'medium',
            status: 'active',
            uptime: 98.5,
            responseTime: 160,
            totalTests: 143,
            lastUpdated: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
            environment: 'production',
            compliance: ['OWASP', 'GDPR', 'NIST', 'EU AI ACT', 'MITRE ATLAS', 'AIDA'],
            performance: { cpu: 55, memory: 61, latency: 150 }
        }
    ];

    const summary = {
        totalAgents: agents.length,
        avgSecurityScore: Math.round(agents.reduce((sum, a) => sum + a.securityScore, 0) / agents.length),
        lowRiskAgents: agents.filter(a => a.riskLevel === 'low').length,
        criticalAgents: agents.filter(a => a.highRiskItems > 0).length,
        improvingAgents: agents.filter(a => a.trend === 'improving').length,
        totalIssues: agents.reduce((sum, a) => sum + a.highRiskItems + a.mediumRiskItems + a.lowRiskItems, 0),
        lastUpdated: new Date().toISOString(),
        systemHealth: 'good' as const
    };

    return { agents, summary, loading: false, error: null };
};

export default function ExecutiveSummary() {
    const [expandedAgent, setExpandedAgent] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [activeTab, setActiveTab] = useState<'analytics' | 'reports'>('analytics');
    const [apiData, setApiData] = useState<APIData>({
        agents: [],
        summary: {
            totalAgents: 0,
            avgSecurityScore: 0,
            lowRiskAgents: 0,
            criticalAgents: 0,
            improvingAgents: 0,
            totalIssues: 0,
            lastUpdated: '',
            systemHealth: 'excellent'
        },
        loading: true,
        error: null
    });
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [autoRefresh, setAutoRefresh] = useState(true);
    const [donutProgress, setDonutProgress] = useState(0);
    const [needleAngle, setNeedleAngle] = useState(0);
    const [activePieIndex, setActivePieIndex] = useState<number | null>(null);
    const [isMobile, setIsMobile] = useState(false);
    const [isTablet, setIsTablet] = useState(false);
    const [user, setUser] = useState({
        userId: '',
        firstName: '',
        lastName: '',
        email: '',
        contactNumber: '',
        lastLogin: '',
        accountCreated: ''
    });
    const router = useRouter();
    
    // Calculate summary metrics from API data
    const totalAgents = apiData.summary.totalAgents;
    const lowRiskAgents = apiData.summary.lowRiskAgents;
    const criticalAgents = apiData.summary.criticalAgents;
    const avgSecurityScore = apiData.summary.avgSecurityScore;
    const improvingAgents = apiData.summary.improvingAgents;
    
    // Simulate API data fetching
    const fetchData = useCallback(async (showLoading = true) => {
        if (showLoading) {
            setApiData(prev => ({ ...prev, loading: true, error: null }));
        }
        
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1500 + Math.random() * 1000));
        
        try {
            const data = generateRealisticData();
            setApiData({
                ...data,
                loading: false,
                error: null
            });
        } catch (error) {
            setApiData(prev => ({
                ...prev,
                loading: false,
                error: 'Failed to fetch data. Please try again.'
            }));
        }
    }, []);

    const refreshData = useCallback(async () => {
        setIsRefreshing(true);
        await fetchData(false);
        setIsRefreshing(false);
    }, [fetchData]);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        } else {
            router.push('/auth/login');
        }
        
        // Initial data fetch
        fetchData();
        
        // Set responsive breakpoints
        const checkScreenSize = () => {
            setIsMobile(window.innerWidth < 640);
            setIsTablet(window.innerWidth >= 640 && window.innerWidth < 1024);
        };
        
        checkScreenSize();
        window.addEventListener('resize', checkScreenSize);
        
        return () => window.removeEventListener('resize', checkScreenSize);
    }, [router]);

    // Auto-refresh every 30 seconds
    useEffect(() => {
        if (!autoRefresh) return;
        
        const interval = setInterval(() => {
            refreshData();
        }, 30000);
        
        return () => clearInterval(interval);
    }, [autoRefresh, refreshData]);


    // Animate donut segments and needle on mount and data change
    useEffect(() => {
        let mounted = true;
        let start = 0;
        const duration = 900; // ms
        const step = (tsStart: number) => (tsNow: number) => {
            const elapsed = tsNow - tsStart;
            const p = Math.min(1, elapsed / duration);
            if (mounted) {
                setDonutProgress(p);
                // Animate needle from 0 to actual score (0-180 degrees for half circle)
                setNeedleAngle(p * (apiData.summary.avgSecurityScore / 100) * 180);
            }
            if (p < 1 && mounted) requestAnimationFrame(step(tsStart));
        };
        requestAnimationFrame((ts) => requestAnimationFrame(step(ts)));
        return () => {
            mounted = false;
        };
    }, [apiData.summary.avgSecurityScore, apiData.agents]);
    

    const toggleAgentExpansion = (agentId: string) => {
        setExpandedAgent(expandedAgent === agentId ? null : agentId);
    };

    const getRiskColor = (riskLevel: string) => {
        switch (riskLevel) {
            case 'high': return 'bg-red-600';
            case 'medium': return 'bg-yellow-500';
            case 'low': return 'bg-green-500';
            default: return 'bg-gray-500';
        }
    };

    const getTrendIcon = (trend: string) => {
        switch (trend) {
            case 'improving': return <FontAwesomeIcon icon={faArrowTrendUp} className="text-green-400" />;
            case 'declining': return <FontAwesomeIcon icon={faArrowTrendDown} className="text-red-400" />;
            case 'stable': return <div className="w-4 h-4 border-t-2 border-b-2 border-blue-400 mx-auto"></div>;
            default: return null;
        }
    };

    // Analytics datasets
    const benchmarkScore = 82;
    const gaugeData = [
        { name: 'Benchmark', value: 100, fill: 'rgba(100,116,139,0.25)' },
        { name: 'Average', value: Math.max(0, Math.min(100, avgSecurityScore)), fill: 'url(#avgGradient)' }
    ];

    const riskBarData = apiData.agents.map(a => ({
        name: a.name,
        securityScore: a.securityScore
    }));

    const getScoreColor = (score: number) => {
        if (score >= 85) return '#60A5FA'; // blue low risk
        if (score >= 65) return '#FBBF24'; // yellow medium
        if (score >= 50) return '#EF4444'; // red high
        return '#A855F7'; // purple critical
    };

    const issuesTotals = apiData.agents.reduce(
        (acc, a) => {
            acc.high += a.highRiskItems;
            acc.medium += a.mediumRiskItems;
            acc.low += a.lowRiskItems;
            return acc;
        },
        { high: 0, medium: 0, low: 0 }
    );

    const donutData = useMemo(() => [
        { name: 'High', value: issuesTotals.high, color: '#EF4444' },    // vibrant red
        { name: 'Medium', value: issuesTotals.medium, color: '#F59E0B' }, // vibrant amber
        { name: 'Low', value: issuesTotals.low, color: '#22D3EE' }        // vibrant cyan
    ], [issuesTotals.high, issuesTotals.medium, issuesTotals.low]);

    // Generate simple synthetic trend data for past 8 periods
    const periods = Array.from({ length: 8 }).map((_, i) => `P${i + 1}`);
    const trendData = periods.map((p, idx) => {
        const obj: any = { period: p };
        apiData.agents.forEach((a, aIdx) => {
            const noise = ((aIdx + 1) * 3 + idx * 2) % 10; // deterministic small variance
            const base = Math.max(40, Math.min(100, a.securityScore - 6 + noise));
            obj[a.name] = base;
        });
        return obj;
    });

    // Additional analytics datasets
    const severityByAgentData = apiData.agents.map(a => ({
        name: a.name,
        High: a.highRiskItems,
        Medium: a.mediumRiskItems,
        Low: a.lowRiskItems
    }));

    const maxLatency = Math.max(1, ...apiData.agents.map(a => a.performance.latency || a.responseTime || 1));
    // Radar data organized by metric subjects; each agent becomes a Radar with their own values
    const radarBase = [
        { subject: 'CPU' },
        { subject: 'Memory' },
        { subject: 'Latency' }
    ] as Array<Record<string, number | string>>;
    const radarData = radarBase.map(row => {
        const out: Record<string, number | string> = { ...row };
        apiData.agents.forEach(a => {
            if (row.subject === 'CPU') out[a.name] = Math.min(100, Math.max(0, a.performance.cpu));
            if (row.subject === 'Memory') out[a.name] = Math.min(100, Math.max(0, a.performance.memory));
            if (row.subject === 'Latency') {
                const score = 100 - Math.min(100, Math.round((a.performance.latency / maxLatency) * 100));
                out[a.name] = Math.max(0, score);
            }
        });
        return out;
    });

    const complianceBarData = apiData.agents.map(a => ({
        name: a.name,
        Compliance: a.compliance.length
    }));

    // Framework universe for compliance tooltips
    const allFrameworks = Array.from(new Set(apiData.agents.flatMap(a => a.compliance)));

    // Simplified active shape - just expand the sector slightly
    const renderActiveShape = useCallback((props: any) => {
        const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill } = props;
        
        return (
            <Sector
                cx={cx}
                cy={cy}
                innerRadius={innerRadius}
                outerRadius={outerRadius + 8}
                startAngle={startAngle}
                endAngle={endAngle}
                fill={fill}
                style={{ filter: 'drop-shadow(0 0 8px rgba(255,255,255,0.3))' }}
            />
        );
    }, []);

    // Simple hover handler - just set active index
    const handlePieHover = useCallback((data: any, index: number) => {
        setActivePieIndex(index);
    }, []);

    // Simple mouse leave handler
    const handlePieMouseLeave = useCallback(() => {
        setActivePieIndex(null);
    }, []);

    // Legend hover handlers
    const handleLegendMouseEnter = useCallback((index: number) => {
        setActivePieIndex(index);
    }, []);

    const handleLegendMouseLeave = useCallback(() => {
        setActivePieIndex(null);
    }, []);

    const generatePDFReport = async () => {
        if (apiData.loading) return;
        
        // Show loading state
        setIsLoading(true);
        
        try {
            // Create new PDF document with modern styling
        const doc = new jsPDF('p', 'pt', 'a4');

            // Modern header with gradient effect
            doc.setFillColor(102, 51, 153); // Purple
            doc.rect(0, 0, doc.internal.pageSize.width, 100, 'F');
            
            // Add subtle gradient
            doc.setFillColor(82, 41, 133);
            doc.rect(0, 0, doc.internal.pageSize.width, 20, 'F');
            
            // Company branding
            doc.setFontSize(28);
            doc.setTextColor(255, 255, 255);
            doc.setFont('helvetica', 'bold');
            doc.text('AGINITI SECURITY', 40, 45);
            
            doc.setFontSize(16);
            doc.setFont('helvetica', 'normal');
            doc.text('AI Security Executive Dashboard', 40, 70);
            
            // Report metadata
            doc.setFontSize(12);
            doc.setTextColor(200, 200, 200);
            doc.text(`Generated: ${new Date().toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            })}`, 40, 90);
            
            // Executive summary section
            doc.setFillColor(248, 250, 252);
            doc.roundedRect(40, 120, doc.internal.pageSize.width - 80, 80, 8, 8, 'F');
            doc.setDrawColor(226, 232, 240);
            doc.setLineWidth(1);
            doc.roundedRect(40, 120, doc.internal.pageSize.width - 80, 80, 8, 8, 'S');
            
            doc.setFontSize(18);
        doc.setTextColor(40, 40, 40);
            doc.setFont('helvetica', 'bold');
            doc.text('EXECUTIVE SUMMARY', 50, 140);

        doc.setFontSize(12);
            doc.setFont('helvetica', 'normal');
            doc.text(`Total AI Agents: ${apiData.summary.totalAgents}`, 50, 160);
            doc.text(`Average Security Score: ${apiData.summary.avgSecurityScore}/100`, 50, 175);
            doc.text(`System Health: ${apiData.summary.systemHealth.toUpperCase()}`, 50, 190);

            // Key metrics table with clear structure
        const metrics = [
                ['Security Metric', 'Current Value', 'Industry Benchmark', 'Status'],
                [
                    'Low-Risk Agents', 
                    `${apiData.summary.lowRiskAgents}/${apiData.summary.totalAgents} (${Math.round((apiData.summary.lowRiskAgents / apiData.summary.totalAgents) * 100)}%)`, 
                    '80% or higher', 
                    apiData.summary.lowRiskAgents >= apiData.summary.totalAgents * 0.8 ? 'PASS' : 'NEEDS ATTENTION'
                ],
                [
                    'High Issues', 
                    apiData.summary.criticalAgents.toString(), 
                    '0 issues', 
                    apiData.summary.criticalAgents === 0 ? 'PASS' : 'HIGH'
                ],
                [
                    'Improving Trends', 
                    `${apiData.summary.improvingAgents}/${apiData.summary.totalAgents} (${Math.round((apiData.summary.improvingAgents / apiData.summary.totalAgents) * 100)}%)`, 
                    '50% or higher', 
                    apiData.summary.improvingAgents >= apiData.summary.totalAgents * 0.5 ? 'PASS' : 'NEEDS ATTENTION'
                ],
                [
                    'Total Security Issues', 
                    apiData.summary.totalIssues.toString(), 
                    '10 or fewer', 
                    apiData.summary.totalIssues <= 10 ? 'PASS' : 'NEEDS ATTENTION'
                ]
        ];

        autoTable(doc, {
                startY: 220,
            head: [metrics[0]],
            body: metrics.slice(1),
            theme: 'grid',
            headStyles: {
                    fillColor: [102, 51, 153],
                    textColor: 255,
                    fontSize: 12,
                    fontStyle: 'bold',
                    halign: 'center'
                },
                bodyStyles: {
                    fontSize: 10,
                    textColor: [40, 40, 40],
                    halign: 'left'
            },
            alternateRowStyles: {
                    fillColor: [248, 248, 248]
                },
                columnStyles: {
                    0: { cellWidth: 130, halign: 'left' },
                    1: { cellWidth: 100, halign: 'center' },
                    2: { cellWidth: 110, halign: 'center' },
                    3: { cellWidth: 100, halign: 'center' }
                },
                margin: { left: 75, right: 55 },
                styles: {
                    cellPadding: 8,
                    lineColor: [200, 200, 200],
                    lineWidth: 0.5
                }
            });

            // Detailed agent reports
            let yPosition = (doc as any).lastAutoTable.finalY + 40;

            apiData.agents.forEach((agent, index) => {
                if (yPosition > doc.internal.pageSize.height - 200) {
                doc.addPage();
                yPosition = 40;
            }

                // Agent card with modern styling
                doc.setFillColor(250, 250, 250);
                doc.roundedRect(40, yPosition, doc.internal.pageSize.width - 80, 200, 8, 8, 'F');
                doc.setDrawColor(220, 220, 220);
                doc.roundedRect(40, yPosition, doc.internal.pageSize.width - 80, 200, 8, 8, 'S');

                // Risk level indicator
                const riskColor = agent.riskLevel === 'low' ? [34, 197, 94] : 
                                 agent.riskLevel === 'medium' ? [245, 158, 11] : [239, 68, 68];
                doc.setFillColor(riskColor[0], riskColor[1], riskColor[2]);
                doc.roundedRect(50, yPosition + 10, 80, 20, 4, 4, 'F');
                doc.setTextColor(255, 255, 255);
                doc.setFontSize(10);
                doc.setFont('helvetica', 'bold');
                doc.text(agent.riskLevel.toUpperCase(), 90, yPosition + 22, { align: 'center' });

                // Agent name and version
                doc.setTextColor(40, 40, 40);
                doc.setFontSize(16);
                doc.setFont('helvetica', 'bold');
                doc.text(agent.name, 150, yPosition + 22);
                
                doc.setFontSize(10);
                doc.setFont('helvetica', 'normal');
                doc.setTextColor(100, 100, 100);
                doc.text(`Version: ${agent.latestVersion}`, 150, yPosition + 35);

                // Security score with visual indicator
                doc.setFontSize(12);
                doc.setTextColor(40, 40, 40);
                doc.setFont('helvetica', 'bold');
                doc.text(`Security Score: ${agent.securityScore}/100`, 50, yPosition + 55);
                
                // Progress bar for security score
                doc.setDrawColor(200, 200, 200);
                doc.setLineWidth(6);
                doc.line(50, yPosition + 62, 50 + (agent.securityScore * 1.5), yPosition + 62);
                doc.setDrawColor(riskColor[0], riskColor[1], riskColor[2]);
                doc.setLineWidth(6);
                doc.line(50, yPosition + 62, 50 + (agent.securityScore * 1.5), yPosition + 62);

                // Key metrics
                doc.setFontSize(10);
                doc.setFont('helvetica', 'normal');
                doc.text(`High Issues: ${agent.highRiskItems}`, 50, yPosition + 80);
                doc.text(`Environment: ${agent.environment}`, 200, yPosition + 80);
                doc.text(`Tests Run: ${agent.totalTests}`, 350, yPosition + 80);
                doc.text(`Last Tested: ${new Date(agent.lastTested).toLocaleDateString()}`, 50, yPosition + 95);

                // Compliance badges - split into multiple lines if needed
                doc.setFontSize(9);
                doc.setTextColor(100, 100, 100);
                const complianceText = agent.compliance.join(', ');
                if (complianceText.length > 60) {
                    // Split compliance into two lines
                    const midPoint = Math.floor(complianceText.length / 2);
                    const splitPoint = complianceText.lastIndexOf(',', midPoint);
                    const line1 = complianceText.substring(0, splitPoint);
                    const line2 = complianceText.substring(splitPoint + 2);
                    doc.text(`Compliance: ${line1}`, 50, yPosition + 110);
                    doc.text(line2, 50, yPosition + 120);
                } else {
                    doc.text(`Compliance: ${complianceText}`, 50, yPosition + 110);
                }

                // Response time
                doc.text(`Response Time: ${agent.responseTime}ms`, 50, yPosition + 135);

                // Status indicator - smaller and positioned better
                const statusColor = agent.status === 'active' ? [34, 197, 94] : 
                                   agent.status === 'maintenance' ? [245, 158, 11] : [239, 68, 68];
                doc.setFillColor(statusColor[0], statusColor[1], statusColor[2]);
                doc.circle(450, yPosition + 20, 6, 'F');
                doc.setTextColor(40, 40, 40);
                doc.setFontSize(9);
                doc.text(agent.status.toUpperCase(), 465, yPosition + 24);

                yPosition += 180;
            });

            // Professional footer
        const pageCount = doc.internal.pages.length - 1;
        for (let i = 1; i <= pageCount; i++) {
            doc.setPage(i);
                
                // Footer background
                doc.setFillColor(248, 248, 248);
                doc.rect(0, doc.internal.pageSize.height - 40, doc.internal.pageSize.width, 40, 'F');
                
                // Footer border
                doc.setDrawColor(200, 200, 200);
                doc.setLineWidth(0.5);
                doc.line(0, doc.internal.pageSize.height - 40, doc.internal.pageSize.width, doc.internal.pageSize.height - 40);
                
                // Company info
            doc.setFontSize(10);
                doc.setTextColor(102, 51, 153);
                doc.setFont('helvetica', 'bold');
                doc.text('AGINITI SECURITY', 40, doc.internal.pageSize.height - 25);
                
                // Confidential notice
                doc.setFontSize(8);
                doc.setTextColor(100, 100, 100);
                doc.setFont('helvetica', 'normal');
                doc.text('CONFIDENTIAL - AI Security Assessment Report', 40, doc.internal.pageSize.height - 15);
                
                // Page info
                doc.setFontSize(8);
                doc.setTextColor(100, 100, 100);
                doc.text(`Page ${i} of ${pageCount}`, doc.internal.pageSize.width - 50, doc.internal.pageSize.height - 25, { align: 'right' });
                doc.text(`Generated: ${new Date().toLocaleDateString()}`, doc.internal.pageSize.width - 50, doc.internal.pageSize.height - 15, { align: 'right' });
        }

        // Save the PDF
            doc.save(`Aginiti-AI-Security-Report-${new Date().toISOString().split('T')[0]}.pdf`);
            
        } catch (error) {
            console.error('PDF generation failed:', error);
            alert('Failed to generate PDF report. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    // Loading state
    if (apiData.loading) {
    return (
            <AuthLayout user={user}>
                <div className="min-h-screen flex items-center justify-center">
                    <div className="text-center">
                        <div className="relative">
                            <div className="w-20 h-20 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mx-auto mb-6"></div>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <FontAwesomeIcon icon={faDatabase} className="text-purple-600 text-2xl animate-pulse" />
            </div>
                            </div>
                        <h2 className="text-2xl font-bold text-white mb-2">Loading AI Security Data</h2>
                        <p className="text-gray-400 mb-4">Fetching real-time security metrics from our monitoring systems...</p>
                        <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
                            <FontAwesomeIcon icon={faCloud} className="animate-bounce" />
                            <span>Connecting to Aginiti Security</span>
                        </div>
                    </div>
                </div>
            </AuthLayout>
        );
    }

    // Error state
    if (apiData.error) {
        return (
            <AuthLayout user={user}>
                <div className="min-h-screen flex items-center justify-center">
                    <div className="text-center max-w-md">
                        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <FontAwesomeIcon icon={faExclamationTriangle} className="text-red-600 text-2xl" />
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-2">Connection Error</h2>
                        <p className="text-gray-400 mb-6">{apiData.error}</p>
                            <button
                            onClick={() => fetchData()}
                            className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg font-medium transition flex items-center mx-auto"
                        >
                            <FontAwesomeIcon icon={faRefresh} className="mr-2" />
                            Retry Connection
                            </button>
                                    </div>
                                </div>
            </AuthLayout>
        );
    }

    return (
        <AuthLayout user={user}>
            <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {/* Modern Header with Live Data Indicators */}
                    <div className="relative mb-6">
                        <div className="absolute inset-0 bg-gradient-to-r from-purple-600/20 to-blue-600/20 rounded-2xl blur-2xl"></div>
                        <div className="relative bg-gray-800/50 backdrop-blur-sm border border-purple-500/30 rounded-2xl p-4 sm:p-6">
                            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                                <div className="flex-1">
                                    <div className="flex items-center mb-3">
                                        <div>
                                            <h1 className="text-2xl lg:text-3xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">
                                               Aginiti Executive Dashboard
                                             </h1>
                                            <div className="flex items-center mt-1">
                                                <div className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></div>
                                                <span className="text-xs text-gray-300">Live Data Stream Active</span>
                        </div>
                    </div>
                </div>
                                    
                                    <div className="flex flex-wrap items-center gap-2 text-xs text-gray-300">
                                        <div className="flex items-center bg-gray-700/50 px-2 py-1 rounded-md">
                                            <FontAwesomeIcon icon={faServer} className="text-blue-400 mr-1" />
                                            <span>Last Updated: {new Date(apiData.summary.lastUpdated).toLocaleTimeString()}</span>
                </div>
                                        <div className="flex items-center bg-gray-700/50 px-2 py-1 rounded-md">
                                            <FontAwesomeIcon icon={faRobot} className="text-purple-400 mr-1" />
                                            <span>{apiData.summary.totalAgents} AI Agents Monitored</span>
                </div>
                                        <div className="flex items-center bg-gray-700/50 px-2 py-1 rounded-md">
                                            <FontAwesomeIcon icon={faDatabase} className="text-green-400 mr-1" />
                                            <span>System Health: {apiData.summary.systemHealth.toUpperCase()}</span>
            </div>
                            </div>
                        </div>
                                
                                <div className="flex flex-col sm:flex-row gap-2">
                            <button
                                onClick={generatePDFReport}
                                        disabled={isLoading}
                                        className="group relative bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-all duration-300 flex items-center justify-center min-w-[160px] disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                                    >
                                        {isLoading ? (
                                            <FontAwesomeIcon icon={faSpinner} className="animate-spin mr-2" />
                                        ) : (
                                            <FontAwesomeIcon icon={faDownload} className="mr-2 group-hover:scale-110 transition-transform" />
                                        )}
                                        <span>{isLoading ? 'Generating...' : 'Download PDF'}</span>
                            </button>
                                    
                                    <button
                                        onClick={refreshData}
                                        disabled={isRefreshing}
                                        className="group bg-gray-700/50 hover:bg-gray-600/50 text-white px-4 py-2 rounded-lg font-medium transition-all duration-300 flex items-center justify-center border border-gray-600 hover:border-gray-500 disabled:opacity-50 text-sm"
                                    >
                                        <FontAwesomeIcon 
                                            icon={faRefresh} 
                                            className={`mr-2 ${isRefreshing ? 'animate-spin' : 'group-hover:rotate-180'} transition-transform`} 
                                        />
                                        <span>{isRefreshing ? 'Refreshing...' : 'Refresh'}</span>
                                    </button>
                                    
                                    <button
                                        onClick={() => setAutoRefresh(!autoRefresh)}
                                        className={`px-3 py-2 rounded-lg font-medium transition-all duration-300 flex items-center justify-center text-sm ${
                                            autoRefresh 
                                                ? 'bg-green-600/20 text-green-400 border border-green-500/30' 
                                                : 'bg-gray-700/50 text-gray-400 border border-gray-600'
                                        }`}
                                    >
                                        <FontAwesomeIcon icon={autoRefresh ? faPause : faPlay} className="mr-1" />
                                        <span className="hidden sm:inline">{autoRefresh ? 'Auto ON' : 'Auto OFF'}</span>
                            </button>
                        </div>
                    </div>
                            </div>
                        </div>

                    {/* Tabs */}
                    <div className="mb-6">
                        <div className="relative bg-gray-800/40 border border-purple-500/30 rounded-2xl p-1 flex w-full max-w-xl">
                            <button
                                onClick={() => setActiveTab('analytics')}
                                className={`flex-1 px-6 py-3 rounded-xl text-sm font-medium transition-all ${
                                    activeTab === 'analytics'
                                        ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg shadow-purple-500/20'
                                        : 'text-gray-300 hover:text-white'
                                }`}
                            >
                                Analytics
                            </button>
                            <button
                                onClick={() => setActiveTab('reports')}
                                className={`flex-1 px-6 py-3 rounded-xl text-sm font-medium transition-all ${
                                    activeTab === 'reports'
                                        ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg shadow-purple-500/20'
                                        : 'text-gray-300 hover:text-white'
                                }`}
                            >
                                Reports
                            </button>
                        </div>
                    </div>

                    {activeTab === 'analytics' && (
                        <div className="space-y-8">
                            {/* Enhanced Risk Gauge with Animation */}
                            <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-4 sm:p-6 lg:p-8 shadow-xl border border-purple-500/30">
                                <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center mb-6 sm:mb-8">
                                    <FontAwesomeIcon icon={faGaugeHigh} className="text-blue-400 mr-3" />
                                    Overall Security Risk Assessment
                                </h2>
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
                                    {/* Animated Risk Gauge */}
                                    <div className="flex flex-col items-center justify-center p-4 sm:p-6">
                                        <div className="relative w-64 sm:w-80 h-32 sm:h-40 mb-4 sm:mb-6">
                                            <svg width="100%" height="100%" viewBox="0 0 400 200" className="overflow-visible">
                                                {/* Background arc */}
                                                <path
                                                    d="M 50 150 A 150 150 0 0 1 350 150"
                                                    stroke="#374151"
                                                    strokeWidth="20"
                                                    fill="none"
                                                    strokeLinecap="round"
                                                    opacity="0.3"
                                                />
                                                
                                                {/* Animated progress arc */}
                                                <path
                                                    d="M 50 150 A 150 150 0 0 1 350 150"
                                                    stroke="url(#gaugeGradient)"
                                                    strokeWidth="20"
                                                    fill="none"
                                                    strokeLinecap="round"
                                                    strokeDasharray="471.24"
                                                    strokeDashoffset={471.24 - (avgSecurityScore / 100) * 471.24}
                                                    style={{
                                                        transition: 'stroke-dashoffset 2s ease-out',
                                                        filter: 'drop-shadow(0 0 8px rgba(139, 92, 246, 0.5))'
                                                    }}
                                                />
                                                
                                                {/* Gradient definition */}
                                                <defs>
                                                    <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                                        <stop offset="0%" stopColor="#EF4444" />
                                                        <stop offset="50%" stopColor="#F59E0B" />
                                                        <stop offset="100%" stopColor="#10B981" />
                                                    </linearGradient>
                                                </defs>
                                                
                                                {/* Animated needle - color based on risk level */}
                                                <line
                                                    x1="200"
                                                    y1="150"
                                                    x2={200 + 140 * Math.cos((needleAngle / 180) * Math.PI - Math.PI)}
                                                    y2={150 + 140 * Math.sin((needleAngle / 180) * Math.PI - Math.PI)}
                                                    stroke={avgSecurityScore >= 80 ? '#10B981' : avgSecurityScore >= 60 ? '#F59E0B' : '#EF4444'}
                                                    strokeWidth="4"
                                                    strokeLinecap="round"
                                                    style={{
                                                        transition: 'all 2s ease-out',
                                                        filter: `drop-shadow(0 0 4px ${avgSecurityScore >= 80 ? 'rgba(16, 185, 129, 0.8)' : avgSecurityScore >= 60 ? 'rgba(245, 158, 11, 0.8)' : 'rgba(239, 68, 68, 0.8)'})`
                                                    }}
                                                />
                                                
                                                {/* Needle center */}
                                                <circle cx="200" cy="150" r="8" fill={avgSecurityScore >= 80 ? '#10B981' : avgSecurityScore >= 60 ? '#F59E0B' : '#EF4444'} />
                                                <circle cx="200" cy="150" r="4" fill="white" />
                                            </svg>
                                            
                                            {/* Scale labels */}
                                            <div className="absolute text-sm text-gray-400 left-0 bottom-0">0</div>
                                            <div className="absolute text-sm text-gray-400 right-0 bottom-0">100</div>
                                        </div>

                                        <div className="text-center">
                                            <div className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-2 transition-colors duration-1000"
                                                 style={{ color: avgSecurityScore >= 80 ? '#10B981' : avgSecurityScore >= 60 ? '#F59E0B' : '#EF4444' }}>
                                                {avgSecurityScore}
                                            </div>
                                            <div className="text-base sm:text-lg text-gray-300 mb-2">
                                                Risk Level: <span className="font-semibold" style={{ color: avgSecurityScore >= 80 ? '#10B981' : avgSecurityScore >= 60 ? '#F59E0B' : '#EF4444' }}>
                                                    {avgSecurityScore >= 80 ? 'Low' : avgSecurityScore >= 60 ? 'Medium' : 'High'}
                                                </span>
                                            </div>
                                            <div className="text-xs sm:text-sm text-gray-400">
                                                Industry Benchmark: {benchmarkScore}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Issues by Severity per Agent (moved up) */}
                                    <div className="flex flex-col justify-center">
                                        <h3 className="text-lg sm:text-xl font-bold text-white mb-4 sm:mb-6">Issues by Severity per Agent</h3>
                                        <div className="h-64 sm:h-72">
                                            <ResponsiveContainer>
                                                <BarChart data={severityByAgentData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                                                    <XAxis 
                                                        dataKey="name" 
                                                        tick={{ fill: '#CBD5E1', fontSize: 12 }} 
                                                        tickLine={false} 
                                                        axisLine={{ stroke: 'rgba(148,163,184,0.3)' }}
                                                        angle={-45}
                                                        textAnchor="end"
                                                        height={60}
                                                    />
                                                    <YAxis allowDecimals={false} tick={{ fill: '#CBD5E1' }} tickLine={false} axisLine={{ stroke: 'rgba(148,163,184,0.3)' }} />
                                                    <Tooltip contentStyle={{ background: '#0F172A', border: '1px solid rgba(139,92,246,0.3)', borderRadius: 12 }} labelStyle={{ color: '#E2E8F0' }} />
                                                    <Legend wrapperStyle={{ color: '#CBD5E1', paddingTop: '35px' }} />
                                                    <Bar dataKey="High" stackId="a" fill="#EF4444" radius={[6,6,0,0]} isAnimationActive animationDuration={800} />
                                                    <Bar dataKey="Medium" stackId="a" fill="#F59E0B" radius={[6,6,0,0]} isAnimationActive animationDuration={1000} />
                                                    <Bar dataKey="Low" stackId="a" fill="#3B82F6" radius={[6,6,0,0]} isAnimationActive animationDuration={1100} />
                                                </BarChart>
                                            </ResponsiveContainer>
                                        </div>
                                        <div className="mt-2 flex justify-center">
                                            <button
                                                onClick={() => setActiveTab('reports')}
                                                className="group relative bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-xl font-medium transition-all duration-300 flex items-center justify-center min-w-[160px] sm:min-w-[200px] text-sm sm:text-base"
                                            >
                                                <div className="absolute inset-0 bg-gradient-to-r from-purple-400/20 to-blue-400/20 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                                <div className="relative flex items-center space-x-3">
                                                    <FontAwesomeIcon icon={faEye} className="text-lg" />
                                                    <span>View Detailed Reports</span>
                                                    <FontAwesomeIcon icon={faArrowTrendUp} className="text-sm transform group-hover:translate-x-1 transition-transform duration-300" />
                                                </div>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Enhanced Issues Composition with Animation */}
                            <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-4 sm:p-6 shadow-xl border border-purple-500/30 cursor-pointer hover:shadow-2xl hover:shadow-purple-500/10 transition-all duration-300">
                                <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center mb-4">
                                    <FontAwesomeIcon icon={faChartPie} className="text-purple-400 mr-3" />
                                    Security Issues Composition
                                </h2>
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                    {/* Animated Pie Chart with Hover Effects */}
                                    <div className="flex items-center justify-center w-full" style={{ zIndex: 100 }}>
                                        <div className="relative w-full max-w-xs sm:max-w-sm aspect-square">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <PieChart style={{ position: 'relative', zIndex: 1000 }}>
                                                    <Pie
                                                        activeShape={renderActiveShape}
                                                        data={donutData}
                                                        cx="50%"
                                                        cy="50%"
                                                        innerRadius={isMobile ? 40 : isTablet ? 60 : 100}
                                                        outerRadius={isMobile ? 70 : isTablet ? 100 : 160}
                                                        dataKey="value"
                                                        onMouseEnter={handlePieHover}
                                                        onMouseLeave={handlePieMouseLeave}
                                                        isAnimationActive={true}
                                                        animationDuration={800}
                                                        animationEasing="ease-out"
                                                    >
                                                        {donutData.map((entry, index) => (
                                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                                        ))}
                                                    </Pie>
                                                    <Tooltip 
                                                        content={({ active, payload }) => {
                                                            if (active && payload && payload.length) {
                                                                const data = payload[0];
                                                                const total = issuesTotals.high + issuesTotals.medium + issuesTotals.low;
                                                                const percentage = total > 0 ? ((data.value / total) * 100).toFixed(1) : '0.0';
                                                                
                                                                return (
                                                                    <div className="bg-gray-900/95 backdrop-blur-sm border border-purple-500/30 rounded-xl p-3 shadow-2xl">
                                                                        <p className="text-white font-semibold text-sm">{data.name} Risk</p>
                                                                        <p className="text-purple-400 text-sm">
                                                                            {data.value} issue{data.value !== 1 ? 's' : ''} ({percentage}%)
                                                                        </p>
                                                                    </div>
                                                                );
                                                            }
                                                            return null;
                                                        }}
                                                        cursor={false}
                                                    />
                                                </PieChart>
                                            </ResponsiveContainer>
                                            
                                            {/* Security Score in Center */}
                                            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                                <div className="text-center">
                                                    <div className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-1 sm:mb-2" style={{ 
                                                        textShadow: '0 0 20px rgba(139, 92, 246, 0.5)',
                                                        background: 'linear-gradient(135deg, #8B5CF6, #3B82F6)',
                                                        WebkitBackgroundClip: 'text',
                                                        WebkitTextFillColor: 'transparent',
                                                        backgroundClip: 'text'
                                                    }}>
                                                        {avgSecurityScore}
                                                    </div>
                                                    <div className="text-sm sm:text-base lg:text-lg text-gray-300 font-medium">Security Score</div>
                                                    <div className="text-xs sm:text-sm text-gray-400 mt-1">Out of 100</div>
                                                </div>
                                            </div>
                                            
                                        </div>
                                    </div>

                                    {/* Legend with animated counters */}
                                    <div className="flex flex-col justify-center space-y-3 sm:space-y-4" style={{ zIndex: 1, position: 'relative' }}>
                                        {donutData.map((segment, index) => (
                                            <div 
                                                key={index} 
                                                className="flex items-center space-x-3 sm:space-x-4 p-2 sm:p-3 bg-gray-800/50 rounded-lg hover:bg-gray-700/50 transition-all duration-300 cursor-pointer"
                                                onMouseEnter={() => handleLegendMouseEnter(index)}
                                                onMouseLeave={handleLegendMouseLeave}
                                                style={{
                                                    transform: activePieIndex === index ? 'scale(1.05)' : 'scale(1)',
                                                    boxShadow: activePieIndex === index ? '0 4px 20px rgba(139, 92, 246, 0.3)' : 'none',
                                                    zIndex: 1
                                                }}
                                            >
                                                <div 
                                                    className="w-6 h-6 rounded-full transition-all duration-300"
                                                    style={{ 
                                                        backgroundColor: segment.color,
                                                        transform: activePieIndex === index ? 'scale(1.2)' : 'scale(1)'
                                                    }}
                                                ></div>
                                                <div className="flex-1">
                                                    <div className="text-white font-medium text-sm sm:text-base">{segment.name} Risk</div>
                                                    <div className="text-xs sm:text-sm text-gray-400">
                                                        {segment.value} issue{segment.value !== 1 ? 's' : ''} found
                                                    </div>
                                                </div>
                                                <div 
                                                    className="text-xl sm:text-2xl font-bold text-white transition-all duration-300"
                                                    style={{ 
                                                        textShadow: activePieIndex === index ? '0 0 12px rgba(255,255,255,0.5)' : '0 0 8px rgba(255,255,255,0.25)',
                                                        transform: activePieIndex === index ? 'scale(1.1)' : 'scale(1)'
                                                    }}
                                                >
                                                    {segment.value}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Enhanced Security Trend with Network Visualization */}
                            <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-4 sm:p-6 lg:p-8 shadow-xl border border-purple-500/30">
                                <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center mb-6 sm:mb-8">
                                    <FontAwesomeIcon icon={faNetworkWired} className="text-blue-400 mr-3" />
                                    Security Trend Analysis & Agent Network
                                </h2>
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
                                    {/* Trend Chart */}
                                    <div className="bg-gray-800/30 rounded-xl p-4 sm:p-6">
                                        <h3 className="text-base sm:text-lg font-semibold text-white mb-3 sm:mb-4">Security Score Trends</h3>
                                        <div className="h-64 sm:h-72 lg:h-80">
                                            <ResponsiveContainer>
                                                <LineChart data={trendData}>
                                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                                                    <XAxis dataKey="period" tick={{ fill: '#CBD5E1' }} tickLine={false} axisLine={{ stroke: 'rgba(148,163,184,0.3)' }} />
                                                    <YAxis domain={[40,100]} tick={{ fill: '#CBD5E1' }} tickLine={false} axisLine={{ stroke: 'rgba(148,163,184,0.3)' }} />
                                                    <Tooltip 
                                                        contentStyle={{ 
                                                            background: '#0F172A', 
                                                            border: '1px solid rgba(139,92,246,0.3)', 
                                                            borderRadius: 12,
                                                            boxShadow: '0 10px 25px rgba(0,0,0,0.3)'
                                                        }} 
                                                        labelStyle={{ color: '#E2E8F0' }} 
                                                    />
                                                    {apiData.agents.map((a, idx) => (
                                                        <Line 
                                                            key={a.id} 
                                                            type="monotone" 
                                                            dataKey={a.name} 
                                                            stroke={[ '#8B5CF6', '#3B82F6', '#22D3EE', '#F59E0B', '#10B981' ][idx % 5]} 
                                                            strokeWidth={3} 
                                                            dot={{ fill: [ '#8B5CF6', '#3B82F6', '#22D3EE', '#F59E0B', '#10B981' ][idx % 5], strokeWidth: 2, r: 4 }}
                                                            activeDot={{ r: 6, stroke: '#fff', strokeWidth: 2 }}
                                                             isAnimationActive={true}
                                                             animationDuration={1200}
                                                        />
                                                    ))}
                                                </LineChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </div>

                                    {/* Agent Network Visualization */}
                                    <div className="bg-gray-800/30 rounded-xl p-4 sm:p-6">
                                        <h3 className="text-base sm:text-lg font-semibold text-white mb-3 sm:mb-4">Agent Security Network</h3>
                                        <div className="relative w-full h-64 sm:h-72 lg:h-80">
                                            <svg width="100%" height="100%" viewBox="0 0 300 300" className="overflow-visible">
                                                {/* Background circles */}
                                                <circle cx="150" cy="150" r="120" fill="none" stroke="rgba(139, 92, 246, 0.2)" strokeWidth="2" opacity="0.5" />
                                                <circle cx="150" cy="150" r="80" fill="none" stroke="rgba(59, 130, 246, 0.2)" strokeWidth="2" opacity="0.5" />
                                                
                                                {/* Connection lines */}
                                                {apiData.agents.map((agent, index) => {
                                                    const angle = (index / apiData.agents.length) * 2 * Math.PI;
                                                    const x = 150 + 100 * Math.cos(angle - Math.PI / 2);
                                                    const y = 150 + 100 * Math.sin(angle - Math.PI / 2);
                                                    
                                                    return (
                                                        <line
                                                            key={`line-${index}`}
                                                            x1="150"
                                                            y1="150"
                                                            x2={x}
                                                            y2={y}
                                                            stroke="rgba(139, 92, 246, 0.3)"
                                                            strokeWidth="2"
                                                        />
                                                    );
                                                })}
                                                
                                                {/* Agent nodes */}
                                                {apiData.agents.map((agent, index) => {
                                                    const angle = (index / apiData.agents.length) * 2 * Math.PI;
                                                    const x = 150 + 100 * Math.cos(angle - Math.PI / 2);
                                                    const y = 150 + 100 * Math.sin(angle - Math.PI / 2);
                                                    const riskColor = agent.securityScore >= 85 ? '#10B981' : 
                                                                   agent.securityScore >= 65 ? '#F59E0B' : 
                                                                   agent.securityScore >= 50 ? '#EF4444' : '#A855F7';
                                                    
                                                    return (
                                                        <g key={agent.id}>
                                                            <circle
                                                                cx={x}
                                                                cy={y}
                                                                r="20"
                                                                fill={riskColor}
                                                                style={{
                                                                    filter: 'drop-shadow(0 0 8px rgba(255,255,255,0.3))',
                                                                    animation: `pulse 2s ease-in-out ${index * 0.2}s infinite alternate`
                                                                }}
                                                            />
                                                            <text
                                                                x={x}
                                                                y={y + 5}
                                                                textAnchor="middle"
                                                                dominantBaseline="middle"
                                                                className="text-xs font-bold"
                                                                fill="white"
                                                            >
                                                                {agent.securityScore}
                                                            </text>
                                                        </g>
                                                    );
                                                })}
                                                
                                                {/* Center node */}
                                                <circle cx="150" cy="150" r="15" fill="#8B5CF6" />
                                                <text x="150" y="155" textAnchor="middle" dominantBaseline="middle" className="text-xs font-bold" fill="white">
                                                    {avgSecurityScore}
                                                </text>
                                            </svg>
                                        </div>
                                        <div className="mt-3 sm:mt-4 text-center">
                                            <div className="text-xs sm:text-sm text-gray-400 mb-1 sm:mb-2">Network Health Score</div>
                                            <div className="text-xl sm:text-2xl font-bold text-white">{avgSecurityScore}/100</div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Compliance Coverage and Performance Profile */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                                 <div className="relative bg-gray-800/50 backdrop-blur-sm border border-purple-500/30 rounded-2xl p-4 sm:p-6">
                                     <h3 className="text-white font-semibold mb-3 sm:mb-4 text-sm sm:text-base">Compliance Coverage by Agent</h3>
                                     <div className="h-64 sm:h-72 lg:h-80">
                                         <ResponsiveContainer>
                                             <BarChart data={complianceBarData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                                                 <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                                                 <XAxis 
                                                     dataKey="name" 
                                                     tick={{ fill: '#CBD5E1', fontSize: 12 }} 
                                                     tickLine={false} 
                                                     axisLine={{ stroke: 'rgba(148,163,184,0.3)' }}
                                                     angle={-45}
                                                     textAnchor="end"
                                                     height={60}
                                                 />
                                                 <YAxis allowDecimals={false} tick={{ fill: '#CBD5E1' }} tickLine={false} axisLine={{ stroke: 'rgba(148,163,184,0.3)' }} />
                                                 <Tooltip 
                                                     content={({ active, payload, label }) => {
                                                         if (active && payload && payload.length) {
                                                             const agent = apiData.agents.find(a => a.name === label);
                                                             const present = agent?.compliance || [];
                                                             const missing = allFrameworks.filter(f => !present.includes(f));
                                                             return (
                                                                 <div className="bg-gray-900/95 backdrop-blur-sm border border-green-500/30 rounded-xl p-4 shadow-2xl max-w-sm">
                                                                     <p className="text-white font-semibold mb-2">{label}</p>
                                                                     <p className="text-green-400 mb-2">Present ({present.length}):</p>
                                                                     <div className="flex flex-wrap gap-1 mb-3">
                                                                         {present.length > 0 ? present.map((comp, idx) => (
                                                                             <span key={idx} className="px-2 py-1 bg-green-900/30 text-green-300 text-xs rounded border border-green-500/30">{comp}</span>
                                                                         )) : <span className="text-xs text-gray-400">None</span>}
                                                                     </div>
                                                                     <p className="text-red-400 mb-2">Missing ({missing.length}):</p>
                                                                     <div className="flex flex-wrap gap-1">
                                                                         {missing.length > 0 ? missing.map((comp, idx) => (
                                                                             <span key={idx} className="px-2 py-1 bg-red-900/30 text-red-300 text-xs rounded border border-red-500/30">{comp}</span>
                                                                         )) : <span className="text-xs text-gray-400">None</span>}
                                                                     </div>
                                                                 </div>
                                                             );
                                                         }
                                                         return null;
                                                     }}
                                                 />
                                                 <Bar dataKey="Compliance" radius={[6,6,0,0]} isAnimationActive animationDuration={900}>
                                                     {complianceBarData.map((entry, index) => (
                                                         <Cell key={`comp-${index}`} fill={[ '#22D3EE', '#8B5CF6', '#F59E0B', '#10B981', '#F43F5E' ][index % 5]} />
                                                     ))}
                                                 </Bar>
                                             </BarChart>
                                         </ResponsiveContainer>
                                     </div>
                                     <div className="mt-2 sm:mt-3 text-xs text-gray-400">Hover to view present and missing frameworks for each agent.</div>
                                 </div>

                                 <div className="relative bg-gray-800/50 backdrop-blur-sm border border-purple-500/30 rounded-2xl p-4 sm:p-6">
                                     <h3 className="text-white font-semibold mb-3 sm:mb-4 text-sm sm:text-base">AI Security Risk Breakdown by Layer</h3>
                                     <div className="h-64 sm:h-72 lg:h-80">
                                         <ResponsiveContainer>
                                             <BarChart data={apiData.agents.map(agent => ({
                                                 name: agent.name,
                                                 'Code Level': agent.highRiskItems + Math.floor(agent.mediumRiskItems * 0.6),
                                                 'Behavioral Level': Math.floor(agent.mediumRiskItems * 0.4) + Math.floor(agent.lowRiskItems * 0.3),
                                                 'Data/System Level': Math.floor(agent.lowRiskItems * 0.7)
                                             }))} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                                 <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                                                 <XAxis 
                                                     dataKey="name" 
                                                     tick={{ fill: '#CBD5E1', fontSize: 12 }} 
                                                     tickLine={false} 
                                                     axisLine={{ stroke: 'rgba(148,163,184,0.3)' }}
                                                     angle={-45}
                                                     textAnchor="end"
                                                     height={60}
                                                 />
                                                 <YAxis allowDecimals={false} tick={{ fill: '#CBD5E1' }} tickLine={false} axisLine={{ stroke: 'rgba(148,163,184,0.3)' }} />
                                                 <Tooltip 
                                                     content={({ active, payload, label }) => {
                                                         if (active && payload && payload.length) {
                                                             const agent = apiData.agents.find(a => a.name === label);
                                                             return (
                                                                 <div className="bg-gray-900/95 backdrop-blur-sm border border-purple-500/30 rounded-xl p-4 shadow-2xl max-w-sm">
                                                                     <p className="text-white font-semibold mb-3">{label}</p>
                                                                     <div className="space-y-2">
                                                                         <div className="flex items-center justify-between">
                                                                             <div className="flex items-center">
                                                                                 <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
                                                                                 <span className="text-red-300 text-sm">Code Level</span>
                                                                             </div>
                                                                             <span className="text-white font-medium">{payload[0]?.value} issues</span>
                                                                         </div>
                                                                         <div className="flex items-center justify-between">
                                                                             <div className="flex items-center">
                                                                                 <div className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></div>
                                                                                 <span className="text-yellow-300 text-sm">Behavioral Level</span>
                                                                             </div>
                                                                             <span className="text-white font-medium">{payload[1]?.value} issues</span>
                                                                         </div>
                                                                         <div className="flex items-center justify-between">
                                                                             <div className="flex items-center">
                                                                                 <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
                                                                                 <span className="text-blue-300 text-sm">Data/System Level</span>
                                                                             </div>
                                                                             <span className="text-white font-medium">{payload[2]?.value} issues</span>
                                                                         </div>
                                                                         <div className="mt-3 pt-2 border-t border-gray-600">
                                                                             <p className="text-xs text-gray-400">
                                                                                 <span className="font-medium text-white">Security Score:</span> {agent?.securityScore}/100
                                                                             </p>
                                                                             <p className="text-xs text-gray-400">
                                                                                 <span className="font-medium text-white">Risk Level:</span> 
                                                                                 <span className={`ml-1 ${agent?.riskLevel === 'low' ? 'text-green-400' : agent?.riskLevel === 'medium' ? 'text-yellow-400' : 'text-red-400'}`}>
                                                                                     {agent?.riskLevel.toUpperCase()}
                                                                                 </span>
                                                                             </p>
                                                                         </div>
                                                                     </div>
                                                                 </div>
                                                             );
                                                         }
                                                         return null;
                                                     }}
                                                 />
                                                 <Legend wrapperStyle={{ color: '#CBD5E1', paddingTop: '35px' }} />
                                                 <Bar dataKey="Code Level" stackId="a" fill="#EF4444" radius={[6,6,0,0]} isAnimationActive animationDuration={800} />
                                                 <Bar dataKey="Behavioral Level" stackId="a" fill="#F59E0B" radius={[6,6,0,0]} isAnimationActive animationDuration={1000} />
                                                 <Bar dataKey="Data/System Level" stackId="a" fill="#3B82F6" radius={[6,6,0,0]} isAnimationActive animationDuration={1200} />
                                             </BarChart>
                                         </ResponsiveContainer>
                                     </div>
                                     <div className="mt-3 flex flex-wrap gap-4 text-xs">
                                         <div className="flex items-center">
                                             <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
                                             <span className="text-gray-300">Code Level: Logic vulnerabilities, injection flaws</span>
                                 </div>
                                         <div className="flex items-center">
                                             <div className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></div>
                                             <span className="text-gray-300">Behavioral Level: AI decision patterns, bias risks</span>
                                         </div>
                                         <div className="flex items-center">
                                             <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
                                             <span className="text-gray-300">Data/System Level: Data integrity, infrastructure</span>
                                         </div>
                                     </div>
                                 </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'reports' && (
                    <>
                    {/* Modern Key Metrics with Animations */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <div className="group relative bg-gradient-to-br from-purple-900/30 to-purple-800/20 backdrop-blur-sm border border-purple-500/30 rounded-2xl p-6 cursor-pointer hover:scale-105 transition-all duration-300 hover:shadow-2xl hover:shadow-purple-500/20">
                            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                            <div className="relative">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
                                        <FontAwesomeIcon icon={faShieldAlt} className="text-purple-400 text-xl" />
                            </div>
                                    <div className="text-right">
                                        <div className="text-3xl font-bold text-white mb-1">
                                            {apiData.summary.avgSecurityScore}
                        </div>
                                        <div className="text-xs text-purple-300">/100</div>
                            </div>
                        </div>
                                <div className="text-sm font-medium text-gray-300 mb-2">Average Security Score</div>
                                <div className="text-xs text-gray-400">Industry benchmark: 82</div>
                                <div className="mt-3 w-full bg-gray-700 rounded-full h-2">
                                    <div 
                                        className="bg-gradient-to-r from-purple-500 to-blue-500 h-2 rounded-full transition-all duration-1000"
                                        style={{ width: `${apiData.summary.avgSecurityScore}%` }}
                                    ></div>
                            </div>
                        </div>
                    </div>

                        <div className="group relative bg-gradient-to-br from-green-900/30 to-green-800/20 backdrop-blur-sm border border-green-500/30 rounded-2xl p-6 cursor-pointer hover:scale-105 transition-all duration-300 hover:shadow-2xl hover:shadow-green-500/20">
                            <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                            <div className="relative">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
                                        <FontAwesomeIcon icon={faCheckCircle} className="text-green-400 text-xl" />
                                            </div>
                                    <div className="text-right">
                                        <div className="text-3xl font-bold text-white mb-1">
                                            {apiData.summary.lowRiskAgents}
                                                </div>
                                        <div className="text-xs text-green-300">/{apiData.summary.totalAgents}</div>
                                                </div>
                                                </div>
                                <div className="text-sm font-medium text-gray-300 mb-2">Low-Risk Agents</div>
                                <div className="text-xs text-gray-400">
                                    {Math.round((apiData.summary.lowRiskAgents / apiData.summary.totalAgents) * 100)}% of total
                                                </div>
                                <div className="mt-3 flex items-center text-xs text-green-400">
                                    <FontAwesomeIcon icon={faArrowTrendUp} className="mr-1" />
                                    <span>Excellent security posture</span>
                                            </div>
                                        </div>
                                    </div>

                        <div className="group relative bg-gradient-to-br from-red-900/30 to-red-800/20 backdrop-blur-sm border border-red-500/30 rounded-2xl p-6 cursor-pointer hover:scale-105 transition-all duration-300 hover:shadow-2xl hover:shadow-red-500/20">
                            <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                            <div className="relative">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="w-12 h-12 bg-red-500/20 rounded-xl flex items-center justify-center">
                                        <FontAwesomeIcon icon={faExclamationTriangle} className="text-red-400 text-xl" />
                                                </div>
                                    <div className="text-right">
                                        <div className="text-3xl font-bold text-white mb-1">
                                            {apiData.summary.criticalAgents}
                                        </div>
                                        <div className="text-xs text-red-300">agents</div>
                                    </div>
                                </div>
                                <div className="text-sm font-medium text-gray-300 mb-2">High Issues</div>
                                <div className="text-xs text-gray-400">
                                    {apiData.summary.totalIssues} total issues found
                                </div>
                                <div className="mt-3 flex items-center text-xs text-red-400">
                                    <FontAwesomeIcon icon={faBolt} className="mr-1" />
                                    <span>Requires immediate attention</span>
                                </div>
                                                </div>
                                            </div>

                        <div className="group relative bg-gradient-to-br from-blue-900/30 to-blue-800/20 backdrop-blur-sm border border-blue-500/30 rounded-2xl p-6 cursor-pointer hover:scale-105 transition-all duration-300 hover:shadow-2xl hover:shadow-blue-500/20">
                            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                            <div className="relative">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                                        <FontAwesomeIcon icon={faChartLine} className="text-blue-400 text-xl" />
                                                </div>
                                    <div className="text-right">
                                        <div className="text-3xl font-bold text-white mb-1">
                                            {apiData.summary.improvingAgents}
                                            </div>
                                        <div className="text-xs text-blue-300">agents</div>
                                        </div>
                                </div>
                                <div className="text-sm font-medium text-gray-300 mb-2">Improving Agents</div>
                                <div className="text-xs text-gray-400">Positive security trend</div>
                                <div className="mt-3 flex items-center text-xs text-blue-400">
                                    <FontAwesomeIcon icon={faArrowTrendUp} className="mr-1" />
                                    <span>Security posture improving</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Executive Summary - Key Takeaways */}
                    <div className="glass-card rounded-xl p-6 mb-8">
                        <h2 className="text-xl font-bold text-white mb-4 flex items-center">
                            <FontAwesomeIcon icon={faTrophy} className="text-yellow-400 mr-3" />
                            Key Takeaways
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                            <div className="bg-gradient-to-br from-purple-900/30 to-blue-900/30 rounded-lg p-5 cursor-pointer hover:shadow-lg transition-shadow">
                                <div className="flex items-center mb-3">
                                    <FontAwesomeIcon icon={faShieldVirus} className="text-green-400 mr-2" />
                                    <h3 className="text-lg font-bold text-white">Security Posture</h3>
                                </div>
                                <p className="text-sm">
                                    <span className="font-bold text-green-400">Strong overall security</span> with {lowRiskAgents} of {totalAgents} agents classified as low-risk.
                                </p>
                                <p className="text-sm mt-2">
                                    Average security score of <span className="font-bold">{avgSecurityScore}</span> exceeds industry benchmark (82).
                                </p>
                            </div>

                            <div className="bg-gradient-to-br from-purple-900/30 to-red-900/30 rounded-lg p-5 cursor-pointer hover:shadow-lg transition-shadow">
                                <div className="flex items-center mb-3">
                                    <FontAwesomeIcon icon={faExclamationTriangle} className="text-red-400 mr-2" />
                                    <h3 className="text-lg font-bold text-white">High Risks</h3>
                                </div>
                                <p className="text-sm">
                                    {criticalAgents} agent{criticalAgents !== 1 ? 's' : ''} with <span className="font-bold text-red-400">high-risk vulnerabilities</span> requiring immediate attention.
                                </p>
                                <p className="text-sm mt-2">
                                    All high issues are in non-production environments with mitigation plans in place.
                                </p>
                            </div>

                            <div className="bg-gradient-to-br from-purple-900/30 to-yellow-900/30 rounded-lg p-5 cursor-pointer hover:shadow-lg transition-shadow">
                                <div className="flex items-center mb-3">
                                    <FontAwesomeIcon icon={faClockRotateLeft} className="text-blue-400 mr-2" />
                                    <h3 className="text-lg font-bold text-white">Trend Analysis</h3>
                                </div>
                                <p className="text-sm">
                                    {improvingAgents} agent{improvingAgents !== 1 ? 's' : ''} showing <span className="font-bold text-green-400">improving security trends</span>.
                                </p>
                                <p className="text-sm mt-2">
                                    No agents have declined in security score this quarter.
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-lg p-5">
                                <div className="flex items-center mb-3">
                                    <FontAwesomeIcon icon={faRocket} className="text-purple-400 mr-2" />
                                    <h3 className="text-lg font-bold text-white">Strategic Recommendations</h3>
                                </div>
                                <ul className="space-y-3 text-sm">
                                    <li className="flex items-start">
                                        <span className="text-purple-400 mr-2">•</span>
                                        <span><span className="font-bold">Standardize</span> on Nexus version for all customer-facing chatbots</span>
                                    </li>
                                    <li className="flex items-start">
                                        <span className="text-purple-400 mr-2">•</span>
                                        <span><span className="font-bold">Prioritize</span> upgrade of MarketAnalyzer AI to v3.3.0 in Q1 roadmap</span>
                                    </li>
                                    <li className="flex items-start">
                                        <span className="text-purple-400 mr-2">•</span>
                                        <span><span className="font-bold">Expand</span> automated security testing to cover 100% of AI agents</span>
                                    </li>
                                </ul>
                            </div>

                            <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-lg p-5">
                                <div className="flex items-center mb-3">
                                    <FontAwesomeIcon icon={faMedal} className="text-yellow-400 mr-2" />
                                    <h3 className="text-lg font-bold text-white">Performance Highlights</h3>
                                </div>
                                <ul className="space-y-3 text-sm">
                                    <li className="flex items-start">
                                        <span className="text-yellow-400 mr-2">•</span>
                                        <span><span className="font-bold">Chatbot Pro</span> achieved perfect security score for 3 consecutive quarters</span>
                                    </li>
                                    <li className="flex items-start">
                                        <span className="text-yellow-400 mr-2">•</span>
                                        <span><span className="font-bold">Zero</span> security incidents reported in production environments</span>
                                    </li>
                                    <li className="flex items-start">
                                        <span className="text-yellow-400 mr-2">•</span>
                                        <span><span className="font-bold">100%</span> compliance with new AI security regulations</span>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    {/* Modern AI Agent Security Status */}
                    <div className="mb-8">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-2xl font-bold text-white flex items-center">
                                <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-blue-500 rounded-xl flex items-center justify-center mr-4">
                                    <FontAwesomeIcon icon={faShieldAlt} className="text-white text-lg" />
                </div>
                                AI Agents Security Status
                            </h2>
                            <div className="flex items-center space-x-2 text-sm text-gray-400">
                                <FontAwesomeIcon icon={faEye} className="text-blue-400" />
                                <span>Real-time monitoring active</span>
        </div>
                        </div>

                        <div className="space-y-6">
                            {apiData.agents.map((agent, index) => (
                                <div 
                                    key={agent.id} 
                                    className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-6 cursor-pointer hover:border-purple-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-purple-500/10"
                                    onClick={() => toggleAgentExpansion(agent.id)}
                                    style={{ animationDelay: `${index * 100}ms` }}
                                >
                                    <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 to-blue-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                    
                                    <div className="relative">
                                        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                                            {/* Agent Header */}
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center mb-4">
                                                    <div className="w-12 h-12 bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-xl flex items-center justify-center mr-4">
                                                        <FontAwesomeIcon icon={faRobot} className="text-purple-400 text-xl" />
                                                    </div>
                                                    <div className="flex-1">
                                                        <h3 className="text-2xl font-bold text-white mb-1">
                                                            {agent.name}
                                                        </h3>
                                                        <div className="flex items-center space-x-4 text-sm text-gray-400">
                                                            <span>Version: {agent.latestVersion}</span>
                                                            <span>•</span>
                                                            <span className="flex items-center">
                                                                <div className={`w-2 h-2 rounded-full mr-2 ${
                                                                    agent.status === 'active' ? 'bg-green-400' :
                                                                    agent.status === 'maintenance' ? 'bg-yellow-400' : 'bg-red-400'
                                                                }`}></div>
                                                                {agent.status.toUpperCase()}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center space-x-2">
                                                        <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                                                            agent.riskLevel === 'low' ? 'bg-green-900/30 text-green-400 border border-green-500/30' :
                                                            agent.riskLevel === 'medium' ? 'bg-yellow-900/30 text-yellow-400 border border-yellow-500/30' :
                                                            'bg-red-900/30 text-red-400 border border-red-500/30'
                                                        }`}>
                                                            {agent.riskLevel.toUpperCase()} RISK
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                                                    <div className="bg-gray-700/30 rounded-lg p-3">
                                                        <div className="text-sm text-gray-400 mb-1">Security Score</div>
                                                        <div className="flex items-center">
                                                            <span className="text-2xl font-bold text-white mr-2">{agent.securityScore}</span>
                                                            <span className="text-sm text-gray-400">/100</span>
                                                        </div>
                                                        <div className="w-full bg-gray-600 rounded-full h-1.5 mt-2">
                                                            <div 
                                                                className={`h-1.5 rounded-full ${
                                                                    agent.securityScore >= 90 ? 'bg-green-500' :
                                                                    agent.securityScore >= 70 ? 'bg-yellow-500' : 'bg-red-500'
                                                                }`}
                                                                style={{ width: `${agent.securityScore}%` }}
                                                            ></div>
                                                        </div>
                                                    </div>

                                                    <div className="bg-gray-700/30 rounded-lg p-3">
                                                        <div className="text-sm text-gray-400 mb-1">High Issues</div>
                                                        <div className="flex items-center">
                                                            <span className={`text-2xl font-bold ${agent.highRiskItems > 0 ? 'text-red-400' : 'text-green-400'}`}>
                                                                {agent.highRiskItems}
                                                            </span>
                                                            <span className="text-sm text-gray-400 ml-2">
                                                                ({agent.mediumRiskItems} medium, {agent.lowRiskItems} low)
                                                            </span>
                                                        </div>
                                                    </div>

                                                    <div className="bg-gray-700/30 rounded-lg p-3">
                                                        <div className="text-sm text-gray-400 mb-1">Total Tests</div>
                                                        <div className="flex items-center">
                                                            <span className="text-2xl font-bold text-white">{agent.totalTests}</span>
                                                            <span className="text-sm text-gray-400 ml-2">tests run</span>
                                                        </div>
                                                    </div>

                                                    <div className="bg-gray-700/30 rounded-lg p-3">
                                                        <div className="text-sm text-gray-400 mb-1">Response Time</div>
                                                        <div className="flex items-center">
                                                            <span className="text-2xl font-bold text-white">{agent.responseTime}ms</span>
                                                            <span className="text-sm text-gray-400 ml-2">avg response</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex flex-wrap items-center gap-4 text-sm">
                                                    <div className="flex items-center">
                                                        <span className="text-gray-400 mr-2">Environment:</span>
                                                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                                                            agent.environment === 'production' ? 'bg-green-900/30 text-green-400' :
                                                            agent.environment === 'staging' ? 'bg-yellow-900/30 text-yellow-400' :
                                                            'bg-blue-900/30 text-blue-400'
                                                        }`}>
                                                            {agent.environment.toUpperCase()}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center">
                                                        <span className="text-gray-400 mr-2">Trend:</span>
                                                        <span className="flex items-center">
                                                            {getTrendIcon(agent.trend)}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center">
                                                        <span className="text-gray-400 mr-2">Last Tested:</span>
                                                        <span className="text-white">{new Date(agent.lastTested).toLocaleDateString()}</span>
                                                    </div>
                                                <div className="flex items-center">
                                                    <span className="text-gray-400 mr-2">Compliance:</span>
                                                    <div className="flex flex-wrap gap-1">
                                                        {agent.compliance.map((standard, idx) => (
                                                            <span key={idx} className="px-2 py-1 bg-blue-900/30 text-blue-300 text-xs rounded border border-blue-500/30">
                                                                {standard}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                                </div>
                                            </div>

                                            {/* Expand Button */}
                                            <button
                                                className="text-gray-400 hover:text-white transition-colors duration-200 p-2 rounded-lg hover:bg-gray-700/50"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    toggleAgentExpansion(agent.id);
                                                }}
                                            >
                                                <FontAwesomeIcon 
                                                    icon={expandedAgent === agent.id ? faChevronUp : faChevronDown} 
                                                    className="text-xl transition-transform duration-200"
                                                />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Expanded Content */}
                                    {expandedAgent === agent.id && (
                                        <div className="mt-6 space-y-6">
                                            {/* Security Summary */}
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <div>
                                                    <h4 className="text-sm font-medium text-green-400 mb-3 flex items-center">
                                                        <FontAwesomeIcon icon={faCheckCircle} className="mr-2" />
                                                        Security Strengths
                                                    </h4>
                                                    <ul className="space-y-2">
                                                        {agent.strengths.map((strength, i) => (
                                                            <li key={i} className="flex items-start text-sm">
                                                                <span className="text-green-400 mr-2">✓</span>
                                                                <span>{strength}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                                <div>
                                                    <h4 className="text-sm font-medium text-red-400 mb-3 flex items-center">
                                                        <FontAwesomeIcon icon={faExclamationTriangle} className="mr-2" />
                                                        Critical Concerns
                                                    </h4>
                                                    <ul className="space-y-2">
                                                        {agent.criticalConcerns.map((concern, i) => (
                                                            <li key={i} className="flex items-start text-sm">
                                                                <span className="text-red-400 mr-2">⚠</span>
                                                                <span>{concern}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            </div>

                                            {/* Recommendations */}
                                            <div>
                                                <h4 className="text-sm font-medium text-purple-400 mb-3 flex items-center">
                                                    <FontAwesomeIcon icon={faLightbulb} className="mr-2" />
                                                    Executive Recommendations
                                                </h4>
                                                <div className="bg-gray-800/50 rounded-lg p-4">
                                                    <ul className="space-y-3">
                                                        {agent.recommendations.map((rec, i) => (
                                                            <li key={i} className="flex items-start text-sm">
                                                                <span className="text-purple-400 mr-2">•</span>
                                                                <span>{rec}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                    </>
                    )}
                </div>
            </div>
        </AuthLayout>
    );
}