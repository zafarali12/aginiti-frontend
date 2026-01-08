// src/utils/pdfGenerator.ts
import jsPDF from 'jspdf';
import 'jspdf-autotable';

interface AgentSummary {
    id: string;
    name: string;
    latestVersion: string;
    securityScore: number;
    riskLevel: 'low' | 'medium' | 'high';
    highRiskItems: number;
    mediumRiskItems: number;
    strengths: string[];
    criticalConcerns: string[];
    recommendations: string[];
    trend: 'improving' | 'declining' | 'stable';
    lastTested: string;
}

export const generateSecurityReportPDF = (agents: AgentSummary[]) => {
    // Create new PDF document
    const doc = new jsPDF('p', 'pt', 'a4');

    // Add title and metadata
    doc.setFontSize(22);
    doc.setTextColor(40, 40, 40);
    doc.text('AI Security Executive Report', 40, 40);

    doc.setFontSize(12);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 40, 60);

    // Add summary metrics
    const totalAgents = agents.length;
    const lowRiskAgents = agents.filter(a => a.riskLevel === 'low').length;
    const criticalAgents = agents.filter(a => a.highRiskItems > 0).length;
    const avgScore = Math.round(agents.reduce((sum, a) => sum + a.securityScore, 0) / totalAgents);

    // Metrics table
    const metrics = [
        ['Metric', 'Value', 'Benchmark'],
        ['Agents Monitored', totalAgents.toString(), 'N/A'],
        ['Average Security Score', avgScore.toString(), '≥85'],
        ['Low-Risk Agents', `${lowRiskAgents}/${totalAgents}`, '≥80%'],
        ['Critical Agents', criticalAgents.toString(), '0']
    ];

    (doc as any).autoTable({
        startY: 80,
        head: [metrics[0]],
        body: metrics.slice(1),
        theme: 'grid',
        headStyles: {
            fillColor: [78, 58, 132], // Purple
            textColor: 255
        },
        alternateRowStyles: {
            fillColor: [245, 245, 245]
        }
    });

    // Add detailed agent reports
    let yPosition = (doc as any).lastAutoTable.finalY + 30;

    agents.forEach((agent, index) => {
        // Add new page if needed
        if (yPosition > doc.internal.pageSize.height - 150) {
            doc.addPage();
            yPosition = 40;
        }

        // Agent header
        doc.setFontSize(16);
        doc.setTextColor(78, 58, 132); // Purple
        doc.text(`${agent.name} (${agent.latestVersion})`, 40, yPosition);

        // Basic info
        doc.setFontSize(12);
        doc.setTextColor(40, 40, 40); // Dark gray

        yPosition += 20;
        doc.text(`Security Score: ${agent.securityScore}/100`, 40, yPosition);

        yPosition += 15;
        doc.text(`Risk Level: ${agent.riskLevel.toUpperCase()}`, 40, yPosition);

        yPosition += 15;
        doc.text(`Critical Issues: ${agent.highRiskItems} | Last Tested: ${agent.lastTested}`, 40, yPosition);

        yPosition += 25;

        // Strengths section
        doc.setFontSize(14);
        doc.setTextColor(59, 130, 75); // Green
        doc.text('Key Strengths:', 40, yPosition);
        yPosition += 20;

        agent.strengths.forEach(strength => {
            doc.setFontSize(12);
            doc.setTextColor(40, 40, 40);
            doc.text(`• ${strength}`, 50, yPosition);
            yPosition += 15;
        });

        yPosition += 10;

        // Concerns section
        doc.setFontSize(14);
        doc.setTextColor(192, 57, 43); // Red
        doc.text('Critical Concerns:', 40, yPosition);
        yPosition += 20;

        agent.criticalConcerns.forEach(concern => {
            doc.setFontSize(12);
            doc.setTextColor(40, 40, 40);
            doc.text(`• ${concern}`, 50, yPosition);
            yPosition += 15;
        });

        yPosition += 10;

        // Recommendations section
        doc.setFontSize(14);
        doc.setTextColor(41, 105, 176); // Blue
        doc.text('Recommendations:', 40, yPosition);
        yPosition += 20;

        agent.recommendations.forEach(rec => {
            doc.setFontSize(12);
            doc.setTextColor(40, 40, 40);
            doc.text(`• ${rec}`, 50, yPosition);
            yPosition += 15;
        });

        yPosition += 25;

        // Add divider between agents
        if (index < agents.length - 1) {
            doc.setDrawColor(200, 200, 200);
            doc.line(40, yPosition, doc.internal.pageSize.width - 40, yPosition);
            yPosition += 30;
        }
    });

    // Add footer
    const pageCount = doc.internal.pages.length - 1;
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(10);
        doc.setTextColor(150, 150, 150);
        doc.text(
            `Page ${i} of ${pageCount}`,
            doc.internal.pageSize.width - 50,
            doc.internal.pageSize.height - 20,
            { align: 'right' }
        );
        doc.text(
            'Confidential - Agentanium Security Report',
            50,
            doc.internal.pageSize.height - 20
        );
    }

    return doc;
};