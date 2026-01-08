// app/help/page.tsx
"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Inter } from 'next/font/google';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faQuestionCircle,
  faPaperPlane,
  faCheckCircle,
  faChevronDown,
  faChevronUp,
  faHeadset,
  faHandsHelping
} from '@fortawesome/free-solid-svg-icons';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import AuthLayout from '@/components/layout/AuthLayout';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://agentanium-backend-production.up.railway.app';

const inter = Inter({ subsets: ['latin'] });

interface FormData {
  name: string;
  email: string;
  urgency: string;
  issue: string;
}

  export default function HelpPage() {
  const { user } = useAuth();
  const router = useRouter();

  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    urgency: 'It can wait - General question',
    issue: '',
  });

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  useEffect(() => {
    if (!user) {
      router.push('/auth/login');
    }
  }, [user, router]);

  const faqs = [
    {
      question: "I'm having trouble starting my security test - what could be wrong?",
      answer: "We understand how frustrating this can be. Most often, this happens when your agent isn't properly connected. Please check: 1) The agent service is running, 2) Your network connection is stable, and 3) You've selected the correct agent version. If you're still stuck, we'd be happy to connect directly and help troubleshoot."
    },
    {
      question: "How do I interpret my security assessment scores?",
      answer: "Great question! Scores range from 0-100: 🔹90+ means your AI is well-protected 🔹70-90 indicates some vulnerabilities need attention 🔹Below 70 shows critical risks we should address immediately. Don't worry - we'll help you improve these numbers!"
    },
    {
      question: "Why is my executive summary taking so long to generate?",
      answer: "We apologize for the delay. Comprehensive reports typically take 2-5 minutes depending on test complexity. While you wait, we recommend checking your test history or grabbing a coffee. If it's been more than 10 minutes, please let us know - something might need our attention."
    },
    {
      question: "Can I test multiple agent versions simultaneously?",
      answer: "Currently, our system tests one version at a time to ensure accurate results. We know this might slow down your workflow, so we're working on parallel testing for future updates. In the meantime, we suggest queuing your tests."
    },
    {
      question: "How often should I run security tests on my AI agent?",
      answer: "For most teams, we recommend: 🔹Weekly tests during active development 🔹Monthly tests for stable deployments 🔹Immediate tests after major updates. Remember - we're here to help you establish the right cadence for your specific needs."
    },
    {
      question: "What's the difference between the various OWASP tests?",
      answer: "Excellent question! Each test focuses on different vulnerabilities: 🔹Prompt Injection checks for malicious input attacks 🔹Data Leakage looks for accidental information exposure 🔹Model Theft examines unauthorized access attempts. We'd be happy to walk you through each test's purpose in detail."
    },
    {
      question: "Can I schedule automated recurring tests?",
      answer: "Not currently, but we hear how valuable this would be! Our engineering team is working on this feature for Q3. In the meantime, we can help you set up calendar reminders or simple scripts to automate this process."
    },
    {
      question: "Why did my test results change without modifying my agent?",
      answer: "We understand how confusing this can be. This typically happens when: 1) New vulnerabilities are discovered in dependencies 2) Our scoring algorithms improve 3) Environmental factors change. We'll help you investigate the specific changes in your report."
    },
    {
      question: "How do I share test results with my team?",
      answer: "You have several options: 🔹Export as PDF/CSV from Test History 🔹Generate shareable links (Pro feature) 🔹Forward the executive summary email. Let us know if you need help setting up team access - we're happy to assist!"
    },
    {
      question: "What's your typical response time for support requests?",
      answer: "We pride ourselves on quick responses: 🔹Urgent issues: Under 2 hours 🔹High priority: Within 8 hours 🔹Standard requests: Within 24 hours. Rest assured, we'll respond even faster if you're facing a critical production issue."
    }
  ];

  const toggleFaq = (index: number) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitSuccess(false);
    setIsSubmitted(false);

    try {
      const token = localStorage.getItem("auth_token");
      const response = await fetch(`${API_BASE_URL}/contact/subscribers-contact`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setSubmitSuccess(true);
        setIsSubmitted(true);
        setFormData({
          name: '',
          email: '',
          urgency: 'It can wait - General question',
          issue: '',
        });
      } else {
        console.log("Submitting help request:", formData);
        console.log("Token:", token);
        console.error("❌ Submission failed");
      }
    } catch (error) {
      console.error("❌ Error submitting form:", error);
    }

    setIsSubmitting(false);
  };

  if (!user) {
    return null; // Will redirect to login
  }

  return (
    <AuthLayout user={{
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      contactNumber: user?.contactNumber || '',
      lastLogin: (user as any)?.lastLogin || new Date().toISOString(),
    }}>
    <div className={`min-h-screen ${inter.className}`} style={{ backgroundColor: '#0f0f17', color: '#e2e8f0' }}>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div id='help-form'>
          {/* Warm Welcome Section */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-900/30 rounded-full mb-4">
              <FontAwesomeIcon icon={faHandsHelping} className="text-purple-400 text-2xl" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-3">
              Executive Users Help Center
            </h1>
            <p className="text-lg text-gray-300 max-w-2xl mx-auto">
              We're here to make your AI security testing smooth and stress-free. Whether you're stuck or just have questions, our team is ready to assist.
            </p>
          </div>

          {/* Issue Form */}
          <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/70 rounded-xl p-6 mb-10 border border-purple-900/30 shadow-lg">
            {isSubmitted ? (
              <div className="text-center py-8">
                <FontAwesomeIcon icon={faCheckCircle} className="text-green-400 text-5xl mb-4" />
                <h2 className="text-2xl font-bold text-white mb-3">Help is on the way!</h2>
                <p className="text-gray-300 mb-6 text-lg">
                  Thank you for reaching out. We've received your request and will get back to you shortly.
                </p>
              </div>
            ) : (
              <>
                <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
                  <FontAwesomeIcon icon={faHeadset} className="text-purple-400 mr-3" />
                  Tell us about your issue
                </h2>
                  <form onSubmit={handleSubmit}>
                  <div className="space-y-5">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Your Name</label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
                        placeholder="How should we address you?"
                        required
                          disabled={isSubmitting}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Email Address</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
                        placeholder="Where can we reach you?"
                        required
                          disabled={isSubmitting}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">How urgent is this?</label>
                      <select
                        name="urgency"
                        value={formData.urgency}
                        onChange={handleChange}
                        className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
                          disabled={isSubmitting}
                      >
                        <option value="It can wait - General question">It can wait - General question</option>
                        <option value="Important - Need help soon">Important - Need help soon</option>
                          <option value="Critical - Blocking my work">Critical - Blocking my work</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Describe your issue</label>
                      <textarea
                        name="issue"
                        value={formData.issue}
                        onChange={handleChange}
                        rows={5}
                        className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
                        placeholder="Please share details about what's happening, any error messages you're seeing, and what you've tried so far..."
                        required
                          disabled={isSubmitting}
                      />
                    </div>
                    <div className="pt-2">
                      <button
                        type="submit"
                          disabled={isSubmitting}
                          className="w-full bg-gradient-to-r from-purple-600 to-blue-500 hover:from-purple-700 hover:to-blue-600 disabled:from-purple-400 disabled:to-blue-300 text-white px-6 py-4 rounded-lg font-medium transition-all duration-300 flex items-center justify-center shadow-lg hover:shadow-purple-500/20 disabled:shadow-none disabled:cursor-not-allowed"
                        >
                          <FontAwesomeIcon 
                            icon={isSubmitting ? faCheckCircle : faPaperPlane} 
                            className={`mr-3 ${isSubmitting ? 'animate-pulse' : ''}`} 
                          />
                          {isSubmitting ? 'Sending...' : 'Send Help Request'}
                      </button>
                    </div>
                  </div>
                </form>
              </>
            )}
          </div>

          {/* FAQs Section */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
              <FontAwesomeIcon icon={faQuestionCircle} className="text-purple-400 mr-3" />
              Common Questions
            </h2>
            <div className="space-y-3">
              {faqs.map((faq, index) => (
                <div
                  key={index}
                    className="bg-gray-800/50 rounded-lg border border-gray-700 overflow-hidden transition-all duration-200 hover:border-gray-600"
                >
                  <button
                    onClick={() => toggleFaq(index)}
                    className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-700/50 transition-colors duration-200"
                  >
                      <span className="font-medium text-white text-left">{faq.question}</span>
                    <FontAwesomeIcon
                      icon={activeFaq === index ? faChevronUp : faChevronDown}
                        className="text-purple-400 ml-2 flex-shrink-0"
                    />
                  </button>
                  {activeFaq === index && (
                    <div className="p-4 pt-0 text-gray-300 bg-gray-800/30 animate-fadeIn">
                      {faq.answer}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Assurance Section */}
          <div className="bg-gradient-to-r from-purple-900/30 to-blue-900/20 rounded-xl p-6 border border-purple-900/30 text-center">
            <FontAwesomeIcon icon={faHeadset} className="text-purple-400 text-4xl mb-4" />
            <h3 className="text-xl font-bold text-white mb-3">We're here for you</h3>
            <p className="text-gray-300 mb-4">
              Your satisfaction is our top priority. If you don't find what you need here, our support team is standing by to assist you personally.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4 mt-5">
              <Link href="#help-form">
                  <button 
                    className="cursor-pointer bg-white text-gray-900 hover:bg-gray-200 px-6 py-3 rounded-lg font-medium transition-all duration-300 disabled:bg-gray-400 disabled:cursor-not-allowed"
                    disabled={isSubmitting}
                  >
                  Contact Support
                </button>
              </Link>
              </div>
            </div>
          </div>
        </div>

      <style jsx global>{`
          @keyframes fadeIn {
            from { 
              opacity: 0; 
              transform: translateY(-10px); 
            }
            to { 
              opacity: 1; 
              transform: translateY(0); 
            }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out forwards;
        }
      `}</style>
    </div>
    </AuthLayout>
  );
}
