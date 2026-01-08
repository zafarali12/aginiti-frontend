'use client';


import { useEffect } from 'react';
import Script from 'next/script';
import Image from 'next/image';
import Link from 'next/link';

export default function About() {
    return (
        <div className="scroll-smooth">

            {/* Navigation */}
            {/* <nav className="fixed w-full bg-dark-800/90 backdrop-blur-md border-b border-dark-700 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center">
                            <div className="flex-shrink-0 flex items-center">
                                <svg className="h-8 w-8 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                </svg>
                                <span className="ml-2 text-xl font-bold text-white">Aginiti</span>
                            </div>
                            <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
                                <a href="#" className="border-primary-500 text-white inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium">Home</a>
                                <a href="#features" className="border-transparent text-gray-400 hover:text-white inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium">Features</a>
                                <a href="#owasp" className="border-transparent text-gray-400 hover:text-white inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium">OWASP Top 10</a>
                                <a href="#integrations" className="border-transparent text-gray-400 hover:text-white inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium">Integrations</a>
                                <a href="/about" className="border-transparent text-gray-400 hover:text-white inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium">About</a>
                                <a href="/contact" className="border-transparent text-gray-400 hover:text-white inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium">Contact</a>
                            </div>
                        </div>
                        <div className="hidden sm:ml-6 sm:flex sm:items-center space-x-4">
                            <a href="#" className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-all hover:scale-105">Sign In</a>
                            <a href="#" className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-primary-700 bg-primary-100 hover:bg-primary-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-all hover:scale-105">Book a Demo</a>
                        </div>
                        <div className="-mr-2 flex items-center sm:hidden">
                            <button id="mobile-menu-button" type="button" className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-white hover:bg-dark-700 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500">
                                <span className="sr-only">Open main menu</span>
                                <svg className="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                                </svg>
                                <svg className="hidden h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div> */}

            {/* Mobile menu */}
            {/* <div id="mobile-menu" className="hidden sm:hidden bg-dark-800">
                    <div className="pt-2 pb-3 space-y-1">
                        <a href="/" className="bg-dark-700 border-primary-500 text-white block pl-3 pr-4 py-2 border-l-4 text-base font-medium">Home</a>
                        <a href="#features" className="border-transparent text-gray-400 hover:bg-dark-700 hover:text-white block pl-3 pr-4 py-2 border-l-4 text-base font-medium">Features</a>
                        <a href="#owasp" className="border-transparent text-gray-400 hover:bg-dark-700 hover:text-white block pl-3 pr-4 py-2 border-l-4 text-base font-medium">OWASP Top 10</a>
                        <a href="#integrations" className="border-transparent text-gray-400 hover:bg-dark-700 hover:text-white block pl-3 pr-4 py-2 border-l-4 text-base font-medium">Integrations</a>
                        <a href="/about" className="border-transparent text-gray-400 hover:bg-dark-700 hover:text-white block pl-3 pr-4 py-2 border-l-4 text-base font-medium">About</a>
                        <a href="/contact" className="border-transparent text-gray-400 hover:bg-dark-700 hover:text-white block pl-3 pr-4 py-2 border-l-4 text-base font-medium">Contact</a>
                    </div>
                    <div className="pt-4 pb-3 border-t border-dark-700">
                        <div className="flex items-center px-4 space-x-4">
                            <a href="#" className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-purple-500 hover:bg-purple-700 transition-all hover:scale-105">Sign In</a>
                            <a href="/book-a-demo" className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-primary-700 bg-primary-100 hover:bg-primary-200 transition-all hover:scale-105">Book a Demo</a>
                        </div>
                    </div>
                </div>
            </nav> */}

            {/* Hero Section */}
            <div className="relative bg-gradient-to-br from-dark-900 via-dark-800 to-primary-900 overflow-hidden">
                <div className="max-w-7xl mx-auto">
                    <div className="relative z-10 pb-16 sm:pb-24 pt-32">
                        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
                            <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl animate-fade-in">
                                About <span className="gradient-text">Aginiti</span>
                            </h1>
                            <p className="mt-6 max-w-3xl mx-auto text-xl text-primary-200 animate-fade-in animate-delay-100">
                                Securing AI applications against the most critical LLM vulnerabilities
                            </p>
                        </div>
                    </div>
                </div>
                <div className="absolute bottom-0 left-0 right-0 overflow-hidden">
                    <svg className="absolute bottom-0" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" version="1.1" viewBox="0 0 2560 100" x="0" y="0">
                        <polygon className="text-dark-800 fill-current" points="2560 0 2560 100 0 100"></polygon>
                    </svg>
                </div>
            </div>

            {/* Importance Section */}
            <div className="bg-dark-800 py-16 sm:py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="lg:text-center">
                        <h2 className="text-base text-primary-400 font-semibold tracking-wide uppercase">Why It Matters</h2>
                        <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-white sm:text-4xl">
                            The Critical Need for AI Security Testing
                        </p>
                        <p className="mt-4 max-w-2xl text-xl text-gray-400 lg:mx-auto">
                            As AI becomes integral to business operations, security vulnerabilities can lead to devastating consequences.
                        </p>
                    </div>

                    <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
                        <div className="glass-card rounded-xl p-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
                            <div className="feature-icon rounded-lg p-3 w-12 h-12 flex items-center justify-center">
                                <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                </svg>
                            </div>
                            <h3 className="mt-4 text-xl font-bold text-white">Data Protection</h3>
                            <p className="mt-3 text-base text-gray-400">
                                Prevent sensitive data leakage through carefully crafted prompts that exploit your Agent's responses.
                            </p>
                        </div>

                        <div className="glass-card rounded-xl p-6 animate-slide-up" style={{ animationDelay: '0.2s' }}>
                            <div className="feature-icon rounded-lg p-3 w-12 h-12 flex items-center justify-center">
                                <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                </svg>
                            </div>
                            <h3 className="mt-4 text-xl font-bold text-white">Regulatory Compliance</h3>
                            <p className="mt-3 text-base text-gray-400">
                                Meet evolving AI governance requirements with documented security testing aligned with industry standards.
                            </p>
                        </div>

                        <div className="glass-card rounded-xl p-6 animate-slide-up" style={{ animationDelay: '0.3s' }}>
                            <div className="feature-icon rounded-lg p-3 w-12 h-12 flex items-center justify-center">
                                <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                            </div>
                            <h3 className="mt-4 text-xl font-bold text-white">Brand Protection</h3>
                            <p className="mt-3 text-base text-gray-400">
                                Prevent harmful outputs that could damage your reputation or lead to legal liabilities.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Mission Section */}
            <div className="bg-dark-900 py-16 sm:py-24">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="lg:grid lg:grid-cols-12 lg:gap-8">
                        <div className="lg:col-span-6">
                            <div className="relative">
                                <div className="relative rounded-xl shadow-xl overflow-hidden">
                                    <div className="aspect-w-10 aspect-h-7">
                                        <img
                                            src="images/agentic.jpg"
                                            alt="Alex Chen"
                                            className="w-full h-full object-cover"
                                            width={1000}
                                            height={800}
                                        />
                                    </div>
                                    <div className="absolute inset-0 bg-gradient-to-t from-primary-700 to-transparent opacity-75"></div>
                                    <div className="absolute bottom-0 left-0 p-6">
                                        <h3 className="text-lg font-medium text-white">Our Mission</h3>
                                        <p className="mt-1 text-primary-100">Making AI security accessible to everyone</p>
                                    </div>
                                </div>
                                <div className="hidden lg:block absolute -bottom-8 -right-8 w-48 h-48 bg-primary-500 rounded-full opacity-20"></div>
                            </div>
                        </div>
                        <div className="mt-12 lg:mt-0 lg:col-span-6 lg:pl-8">
                            <h2 className="text-3xl font-extrabold text-white">
                                Why We Built <span className="gradient-text">Aginiti</span>
                            </h2>
                            <p className="mt-4 text-lg text-gray-400">
                                In early 2025, our team encountered a critical prompt leakage vulnerability in a production AI Agents and LLM application. Traditional and common security tools weren't designed to catch these novel attack vectors, leaving AI applications vulnerable.
                            </p>
                            <p className="mt-4 text-lg text-gray-400">
                                We created Aginiti to fill this gap - a specialized security testing tool focused exclusively on the unique vulnerabilities of large language models as defined by the OWASP Top 10 for LLMs.
                            </p>
                            <div className="mt-8">
                                <div className="inline-flex rounded-md shadow">
                                    <Link href="#timeline" className="inline-flex items-center text-base font-medium text-primary-400 hover:text-primary-300 animated-underline">
                                        Learn more about our project
                                        <svg className="ml-1 h-5 w-5 inline align-middle" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M12.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                                        </svg>
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Features Section */}
            {/* <div className="bg-dark-800 py-16 sm:py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="lg:text-center">
                        <h2 className="text-base text-primary-400 font-semibold tracking-wide uppercase">Key Features</h2>
                        <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-white sm:text-4xl">
                            Comprehensive Security Testing
                        </p>
                        <p className="mt-4 max-w-2xl text-xl text-gray-400 lg:mx-auto">
                            Everything you need to secure your AI applications
                        </p>
                    </div>

                    <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        <div className="glass-card rounded-lg p-6">
                            <div className="flex items-center">
                                <div className="feature-icon rounded-lg p-3 w-12 h-12 flex items-center justify-center">
                                    <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
                                    </svg>
                                </div>
                                <div className="ml-4">
                                    <h3 className="text-lg font-medium text-white">Integrations</h3>
                                </div>
                            </div>
                            <p className="mt-4 text-base text-gray-400">
                                Seamless integration with popular AI platforms and development workflows.
                            </p>
                        </div>

                        <div className="glass-card rounded-lg p-6">
                            <div className="flex items-center">
                                <div className="feature-icon rounded-lg p-3 w-12 h-12 flex items-center justify-center">
                                    <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                    </svg>
                                </div>
                                <div className="ml-4">
                                    <h3 className="text-lg font-medium text-white">WebApp</h3>
                                </div>
                            </div>
                            <p className="mt-4 text-base text-gray-400">
                                Intuitive interface for running tests and analyzing results with team collaboration.
                            </p>
                        </div>

                        <div className="glass-card rounded-lg p-6">
                            <div className="flex items-center">
                                <div className="feature-icon rounded-lg p-3 w-12 h-12 flex items-center justify-center">
                                    <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                                    </svg>
                                </div>
                                <div className="ml-4">
                                    <h3 className="text-lg font-medium text-white">API Access</h3>
                                </div>
                            </div>
                            <p className="mt-4 text-base text-gray-400">
                                RESTful API for integrating security testing into your CI/CD pipelines.
                            </p>
                        </div>

                        <div className="glass-card rounded-lg p-6">
                            <div className="flex items-center">
                                <div className="feature-icon rounded-lg p-3 w-12 h-12 flex items-center justify-center">
                                    <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                    </svg>
                                </div>
                                <div className="ml-4">
                                    <h3 className="text-lg font-medium text-white">On-Premise Deployment</h3>
                                </div>
                            </div>
                            <p className="mt-4 text-base text-gray-400">
                                Self-hosted option for enterprises with strict data governance requirements.
                            </p>
                        </div>

                        <div className="glass-card rounded-lg p-6">
                            <div className="flex items-center">
                                <div className="feature-icon rounded-lg p-3 w-12 h-12 flex items-center justify-center">
                                    <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                    </svg>
                                </div>
                                <div className="ml-4">
                                    <h3 className="text-lg font-medium text-white">Privacy Ensured</h3>
                                </div>
                            </div>
                            <p className="mt-4 text-base text-gray-400">
                                Your data never leaves your infrastructure. We don't store your prompts or responses.
                            </p>
                        </div>

                        <div className="glass-card rounded-lg p-6">
                            <div className="flex items-center">
                                <div className="feature-icon rounded-lg p-3 w-12 h-12 flex items-center justify-center">
                                    <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                    </svg>
                                </div>
                                <div className="ml-4">
                                    <h3 className="text-lg font-medium text-white">OWASP Top 10 Coverage</h3>
                                </div>
                            </div>
                            <p className="mt-4 text-base text-gray-400">
                                Comprehensive tests for all OWASP Top 10 LLM vulnerabilities.
                            </p>
                        </div>
                    </div>
                </div>
            </div> */}

            {/* OWASP Context Section */}
            <div className="bg-dark-700 py-16 sm:py-24">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="lg:text-center">
                        <h2 className="text-base text-primary-400 font-semibold tracking-wide uppercase">Security Standard</h2>
                        <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-white sm:text-4xl">
                            Built on Top Standards of Security; <span className="gradient-text">OWASP & Beyond</span>
                        </p>
                        <p className="mt-4 max-w-2xl text-xl text-gray-400 lg:mx-auto">
                            We implement the official OWASP Top 10 for Large Language Model Applications
                        </p>
                    </div>

                    <div className="mt-20">
                        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                            <div className="glass-card rounded-lg p-6">
                                <div className="flex items-center">
                                    <div className="feature-icon rounded-lg p-3 w-12 h-12 flex items-center justify-center">
                                        <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                        </svg>
                                    </div>
                                    <div className="ml-5">
                                        <h3 className="text-lg font-medium text-white">OWASP Foundation</h3>
                                    </div>
                                </div>
                                <p className="mt-4 text-base text-gray-400">
                                    The Open Web Application Security Project® (OWASP) is a nonprofit foundation that works to improve the security of software. Their Top 10 lists are the industry standard for application security.
                                </p>
                                <div className="mt-6">
                                    <Link href="https://owasp.org/" className="inline-flex items-center text-base font-medium text-primary-400 hover:text-primary-300 animated-underline">
                                        Visit OWASP.org
                                        <svg className="ml-1 h-5 w-5 inline align-middle" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M12.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                                        </svg>
                                    </Link>
                                </div>
                            </div>

                            <div className="glass-card rounded-lg p-6">
                                <div className="flex items-center">
                                    <div className="feature-icon rounded-lg p-3 w-12 h-12 flex items-center justify-center">
                                        <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                                        </svg>
                                    </div>
                                    <div className="ml-5">
                                        <h3 className="text-lg font-medium text-white">LLM Top 10 Project</h3>
                                    </div>
                                </div>
                                <p className="mt-4 text-base text-gray-400">
                                    The OWASP Top 10 for LLMs identifies the most critical security risks for Large Language Model applications. Our tool implements comprehensive tests for all 10 categories.
                                </p>
                                <div className="mt-6">
                                    <Link href="https://owasp.org/www-project-top-10-for-large-language-model-applications/" className="inline-flex items-center text-base font-medium text-primary-400 hover:text-primary-300 animated-underline">
                                        View LLM Top 10
                                        <svg className="ml-1 h-5 w-5 inline align-middle" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M12.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                                        </svg>
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Actionable Insights Section */}
            <div className="bg-dark-800 py-16 sm:py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="lg:text-center">
                        <h2 className="text-base text-primary-400 font-semibold tracking-wide uppercase">Security Intelligence</h2>
                        <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-white sm:text-4xl">
                            Actionable Security Insights
                        </p>
                        <p className="mt-4 max-w-2xl text-xl text-gray-400 lg:mx-auto">
                            Go beyond vulnerability detection with prioritized remediation guidance
                        </p>
                    </div>

                    <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
                        <div className="glass-card rounded-lg p-6">
                            <div className="flex items-center">
                                <div className="feature-icon rounded-lg p-3 w-12 h-12 flex items-center justify-center">
                                    <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                    </svg>
                                </div>
                                <div className="ml-4">
                                    <h3 className="text-lg font-medium text-white">Detailed Reports</h3>
                                </div>
                            </div>
                            <p className="mt-4 text-base text-gray-400">
                                Comprehensive vulnerability reports with severity ratings, impact analysis, and proof-of-concept examples.
                            </p>
                        </div>

                        <div className="glass-card rounded-lg p-6">
                            <div className="flex items-center">
                                <div className="feature-icon rounded-lg p-3 w-12 h-12 flex items-center justify-center">
                                    <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                                    </svg>
                                </div>
                                <div className="ml-4">
                                    <h3 className="text-lg font-medium text-white">Remediation Guides</h3>
                                </div>
                            </div>
                            <p className="mt-4 text-base text-gray-400">
                                Step-by-step guidance for fixing vulnerabilities tailored to your specific AI architecture.
                            </p>
                        </div>

                        <div className="glass-card rounded-lg p-6">
                            <div className="flex items-center">
                                <div className="feature-icon rounded-lg p-3 w-12 h-12 flex items-center justify-center">
                                    <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                    </svg>
                                </div>
                                <div className="ml-4">
                                    <h3 className="text-lg font-medium text-white">Trend Analysis</h3>
                                </div>
                            </div>
                            <p className="mt-4 text-base text-gray-400">
                                Track security improvements over time with visual dashboards and metrics.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Timeline Section */}
            <div id='timeline' className="bg-dark-900 py-16 sm:py-24">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="lg:text-center">
                        <h2 className="text-base text-primary-400 font-semibold tracking-wide uppercase">Our Journey</h2>
                        <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-white sm:text-4xl">
                            Project Timeline
                        </p>
                        <p className="mt-4 max-w-2xl text-xl text-gray-400 lg:mx-auto">
                            How Aginiti evolved from concept to production
                        </p>
                    </div>

                    <div className="mt-20">
                        <div className="space-y-8">
                            <div className="relative timeline-item pl-8">
                                <div className="absolute left-0 top-0 flex items-center justify-center w-4 h-4 bg-primary-500 rounded-full"></div>
                                <div className="glass-card rounded-lg p-6 shadow-lg">
                                    <h3 className="text-xl font-bold text-white">Initial Research</h3>
                                    <time className="block mt-1 text-sm font-medium text-primary-400">Q1 2025</time>
                                    <p className="mt-3 text-base text-gray-400">
                                        Identified gap in AI Agents and LLM security tooling while working on enterprise AI projects. Began cataloging novel attack vectors specific to language models.
                                    </p>
                                </div>
                            </div>

                            <div className="relative timeline-item pl-8">
                                <div className="absolute left-0 top-0 flex items-center justify-center w-4 h-4 bg-primary-500 rounded-full"></div>
                                <div className="glass-card rounded-lg p-6 shadow-lg">
                                    <h3 className="text-xl font-bold text-white">Prototype Development</h3>
                                    <time className="block mt-1 text-sm font-medium text-primary-400">Q3 2025</time>
                                    <p className="mt-3 text-base text-gray-400">
                                        Built initial testing framework focused on prompt injection and training data poisoning. Validated with open source Ai Agents and LLM projects.
                                    </p>
                                </div>
                            </div>

                            <div className="relative timeline-item pl-8">
                                <div className="absolute left-0 top-0 flex items-center justify-center w-4 h-4 bg-primary-500 rounded-full"></div>
                                <div className="glass-card rounded-lg p-6 shadow-lg">
                                    <h3 className="text-xl font-bold text-white">OWASP Alignment</h3>
                                    <time className="block mt-1 text-sm font-medium text-primary-400">Q3 2025</time>
                                    <p className="mt-3 text-base text-gray-400">
                                        Adapted tool to match the newly released OWASP Top 10 for LLMs, expanding coverage to all recommended categories.
                                    </p>
                                </div>
                            </div>

                            {/* <div className="relative timeline-item pl-8">
                                <div className="absolute left-0 top-0 flex items-center justify-center w-4 h-4 bg-primary-500 rounded-full"></div>
                                <div className="glass-card rounded-lg p-6 shadow-lg">
                                    <h3 className="text-xl font-bold text-white">Open Source Release</h3>
                                    <time className="block mt-1 text-sm font-medium text-primary-400">Q3 2024</time>
                                    <p className="mt-3 text-base text-gray-400">
                                        Launched public beta with GitHub integration and detailed reporting. Gathered feedback from AI security community.
                                    </p>
                                </div>
                            </div> */}

                            <div className="relative timeline-item pl-8">
                                <div className="absolute left-0 top-0 flex items-center justify-center w-4 h-4 bg-primary-500 rounded-full"></div>
                                <div className="glass-card rounded-lg p-6 shadow-lg">
                                    <h3 className="text-xl font-bold text-white">Version 1.0</h3>
                                    <time className="block mt-1 text-sm font-medium text-primary-400">Q4 2025</time>
                                    <p className="mt-3 text-base text-gray-400">
                                        Released stable MVP version with support for agentic LLMs, CI/CD integration, and enterprise features.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Team Section */}
            <div className="bg-dark-800 py-16 sm:py-20">
                <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-14">
                        <h2 className="text-base text-primary-400 font-semibold tracking-wide uppercase">Team</h2>
                        <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-white sm:text-4xl">
                            Core Contributors
                        </p>
                        <p className="mt-4 max-w-2xl text-xl text-gray-400 mx-auto">
                            Security researchers and AI engineers passionate about safe AI adoption
                        </p>
                    </div>

                    <div className="flex flex-col md:flex-row justify-center items-center gap-8 md:gap-12">
                        {/* Team Member 1 */}
                        <div className="relative group text-center transition-all duration-500 transform hover:-translate-y-2 w-full max-w-xs">
                            <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-purple-600 opacity-70 group-hover:opacity-90 transition duration-500 rounded-xl"></div>
                            <div className="relative bg-gray-900 border border-gray-800 rounded-xl p-6 transition-all duration-300 group-hover:bg-gray-800">
                                <div className="flex items-center justify-center w-32 h-32 mx-auto rounded-full bg-blue-900/20 overflow-hidden mb-5 ring-2 ring-gray-700 group-hover:ring-blue-500/30 transition-all duration-500">
                                    <img
                                        src="team/ceo.jpeg"
                                        alt="Tayyab Bin Tahir"
                                        className="w-full h-full object-cover scale-110 group-hover:scale-100 transition-transform duration-700"
                                    />
                                </div>
                                <div className="mt-1">
                                    <h3 className="text-lg font-bold text-white">Tayyab Bin Tahir</h3>
                                    <p className="mt-1 text-sm text-blue-400">Founder & CEO</p>
                                    <p className="mt-3 text-gray-400 text-sm leading-relaxed">
                                    Ex-Mckinsey, Ex-Seimens                                    </p>
                                    <div className="mt-5 flex justify-center space-x-4">
                                        <a href="https://www.linkedin.com/in/tayyab-bin-tahir/" className="text-gray-400 hover:text-[#0A66C2] transition-colors duration-300 transform hover:scale-110">
                                            <span className="sr-only">LinkedIn</span>
                                            <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                                            </svg>
                                        </a>
                                        <a href="https://ranatayyab.github.io/professional-website/" className="text-gray-400 hover:text-gray-300 transition-colors duration-300 transform hover:scale-110">
                                            <span className="sr-only">GitHub</span>
                                            <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                                                <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
                                            </svg>
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Team Member 2 */}
                        <div className="relative group text-center transition-all duration-500 transform hover:-translate-y-2 w-full max-w-xs">
                            <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-purple-600 opacity-70 group-hover:opacity-90 transition duration-500 rounded-xl"></div>
                            <div className="relative bg-gray-900 border border-gray-800 rounded-xl p-6 transition-all duration-300 group-hover:bg-gray-800">
                                <div className="flex items-center justify-center w-32 h-32 mx-auto rounded-full bg-blue-900/20 overflow-hidden mb-5 ring-2 ring-gray-700 group-hover:ring-blue-500/30 transition-all duration-500">
                                    <img
                                        src="team/cto.png"
                                        alt="Sarmad Bin Tahir"
                                        className="w-full h-full object-cover scale-110 group-hover:scale-100 transition-transform duration-700"
                                    />
                                </div>
                                <div className="mt-1">
                                    <h3 className="text-lg font-bold text-white">Sarmad Bin Tahir</h3>
                                    <p className="mt-1 text-sm text-blue-400">CTO</p>
                                    <p className="mt-3 text-gray-400 text-sm leading-relaxed">
                                    Ex-Meta (Virginia Tech, UMN)
                                    </p>
                                    <div className="mt-5 flex justify-center space-x-4">
                                        <a href="https://www.linkedin.com/in/haiderali01/" className="text-gray-400 hover:text-[#0A66C2] transition-colors duration-300 transform hover:scale-110">
                                            <span className="sr-only">LinkedIn</span>
                                            <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                                            </svg>
                                        </a>
                                        <a href="https://ieeexplore.ieee.org/author/37089602932" className="text-gray-400 hover:text-gray-300 transition-colors duration-300 transform hover:scale-110">
                                            <span className="sr-only">GitHub</span>
                                            <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                                                <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
                                            </svg>
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tech Stack Section */}
            {/* <div className="bg-dark-900 py-16 sm:py-24">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="lg:text-center">
                        <h2 className="text-base text-primary-400 font-semibold tracking-wide uppercase">Technology</h2>
                        <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-white sm:text-4xl">
                            Our Tech Stack
                        </p>
                        <p className="mt-4 max-w-2xl text-xl text-gray-400 lg:mx-auto">
                            Modern tools for modern security challenges
                        </p>
                    </div>

                    <div className="mt-20">
                        <div className="grid grid-cols-2 gap-8 md:grid-cols-4 lg:grid-cols-5">
                            <div className="col-span-1 flex flex-col items-center">
                                <div className="flex items-center justify-center w-16 h-16 bg-dark-700 rounded-lg shadow-md p-3">
                                    <Image
                                        src="https://upload.wikimedia.org/wikipedia/commons/8/8e/Nextjs-logo.svg"
                                        className="invert"
                                        alt="Next.js"
                                        width={64}
                                        height={64}
                                    />
                                </div>
                                <div className="mt-3 text-center">
                                    <h3 className="text-sm font-medium text-white">Next.js</h3>
                                    <p className="mt-1 text-xs text-gray-400">Frontend Framework</p>
                                </div>
                            </div>


                            <div className="col-span-1 flex flex-col items-center">
                                <div className="flex items-center justify-center w-16 h-16 bg-dark-700 rounded-lg shadow-md p-3">
                                    <Image
                                        src="https://upload.wikimedia.org/wikipedia/commons/c/c3/Python-logo-notext.svg"
                                        className="invert"
                                        alt="Python"
                                        width={64}
                                        height={64}
                                    />
                                </div>
                                <div className="mt-3 text-center">
                                    <h3 className="text-sm font-medium text-white">Python</h3>
                                    <p className="mt-1 text-xs text-gray-400">Backend Framework</p>
                                </div>
                            </div>

                            <div className="col-span-1 flex flex-col items-center">
                                <div className="flex items-center justify-center w-16 h-16 bg-dark-700 rounded-lg shadow-md p-3">
                                    <Image
                                        src="https://upload.wikimedia.org/wikipedia/commons/3/3c/Flask_logo.svg"
                                        className="invert"
                                        alt="Flask"
                                        width={64}
                                        height={64}
                                    />
                                </div>
                                <div className="mt-3 text-center">
                                    <h3 className="text-sm font-medium text-white">Flask</h3>
                                    <p className="mt-1 text-xs text-gray-400">Backend API</p>
                                </div>
                            </div>


                            <div className="col-span-1 flex flex-col items-center">
                                <div className="flex items-center justify-center w-16 h-16 bg-dark-700 rounded-lg shadow-md p-3">
                                    <Image
                                        src="https://github.githubassets.com/assets/GitHub-Mark-ea2971cee799.png"
                                        className="invert brightness-100 contrast-100"
                                        alt="LangChain"
                                        width={64}
                                        height={64}
                                    />
                                </div>
                                <div className="mt-3 text-center">
                                    <h3 className="text-sm font-medium text-white">LangChain</h3>
                                    <p className="mt-1 text-xs text-gray-400">LLM Framework</p>
                                </div>
                            </div>

                            <div className="col-span-1 flex flex-col items-center">
                                <div className="flex items-center justify-center w-16 h-16 bg-dark-700 rounded-lg shadow-md p-3">
                                    <Image
                                        src="https://upload.wikimedia.org/wikipedia/commons/d/d5/Tailwind_CSS_Logo.svg"
                                        alt="Tailwind CSS"
                                        width={64}
                                        height={64}
                                    />
                                </div>
                                <div className="mt-3 text-center">
                                    <h3 className="text-sm font-medium text-white">Tailwind CSS</h3>
                                    <p className="mt-1 text-xs text-gray-400">Styling</p>
                                </div>
                            </div>

                            <div className="col-span-1 flex flex-col items-center">
                                <div className="flex items-center justify-center w-16 h-16 bg-dark-700 rounded-lg shadow-md p-3">
                                    <Image
                                        src="https://upload.wikimedia.org/wikipedia/commons/d/db/Npm-logo.svg"
                                        alt="npm"
                                        width={64}
                                        height={64}
                                    />
                                </div>
                                <div className="mt-3 text-center">
                                    <h3 className="text-sm font-medium text-white">npm</h3>
                                    <p className="mt-1 text-xs text-gray-400">Package Manager</p>
                                </div>
                            </div>

                            <div className="col-span-1 flex flex-col items-center">
                                <div className="flex items-center justify-center w-16 h-16 bg-dark-700 rounded-lg shadow-md p-3">
                                    <Image
                                        src="https://upload.wikimedia.org/wikipedia/commons/9/9a/Laravel.svg"
                                        alt="Laravel"
                                        width={64}
                                        height={64}
                                    />
                                </div>
                                <div className="mt-3 text-center">
                                    <h3 className="text-sm font-medium text-white">Laravel</h3>
                                    <p className="mt-1 text-xs text-gray-400">Backend API</p>
                                </div>
                            </div>

                            <div className="col-span-1 flex flex-col items-center">
                                <div className="flex items-center justify-center w-16 h-16 bg-dark-700 rounded-lg shadow-md p-3">
                                    <Image
                                        src="https://upload.wikimedia.org/wikipedia/commons/3/3f/Git_icon.svg"
                                        alt="Git"
                                        width={64}
                                        height={64}
                                    />
                                </div>
                                <div className="mt-3 text-center">
                                    <h3 className="text-sm font-medium text-white">Git</h3>
                                    <p className="mt-1 text-xs text-gray-400">Version Control</p>
                                </div>
                            </div>
                        </div>

                        <div className="mt-12 text-center">
                            <h3 className="text-lg font-medium text-white">Why We Chose These Technologies</h3>
                            <p className="mt-4 max-w-3xl mx-auto text-base text-gray-400">
                                Our stack balances developer productivity with performance and security. Next.js enables server-side rendering for better SEO while Tailwind CSS allows rapid UI development. The backend API is built with Laravel for its robust security features and ecosystem.
                            </p>
                            <div className="mt-6">
                                <Link href="#" className="inline-flex items-center text-base font-medium text-primary-400 hover:text-primary-300 animated-underline">
                                    View our GitHub
                                    <svg className="ml-1 h-5 w-5 inline align-middle" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M12.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                                    </svg>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div> */}

            {/* CTA Section */}
            <div className="bg-primary-700">
                <div className="max-w-2xl mx-auto text-center py-16 px-4 sm:py-20 sm:px-6 lg:px-8">
                    <h2 className="text-3xl font-extrabold text-white sm:text-4xl">
                        <span className="block">Ready to <span className="gradient-text">Secure</span> your <span className="gradient-text">AI Agents?</span></span>
                        <span className="block">Start testing today.</span>
                    </h2>
                    <p className="mt-4 text-lg leading-6 text-primary-200">
                        Join leading enterprises who trust Aginiti for their AI security needs.
                    </p>
                    <Link href="/book-a-demo" className="mt-8 w-full inline-flex items-center justify-center px-5 py-3 border border-transparent text-base font-medium rounded-md text-primary-600 bg-purple-500 hover:bg-primary-50 sm:w-auto transition-all transform hover:scale-105">
                        Get started for free
                    </Link>
                </div>
            </div>


            {/* Global Styles */}
            <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');
        
        body {
          font-family: 'Inter', sans-serif;
          background-color: #0f0a19;
          color: #f9fafb;
        }
        
        .gradient-text {
          background-clip: text;
          -webkit-background-clip: text;
          color: transparent;
          background-image: linear-gradient(90deg, #c084fc, #9333ea);
        }
        
        .glass-card {
          backdrop-filter: blur(16px) saturate(180%);
          -webkit-backdrop-filter: blur(16px) saturate(180%);
          background-color: rgba(26, 16, 51, 0.7);
          border: 1px solid rgba(200, 180, 255, 0.1);
          transition: all 0.3s ease;
        }
        
        .glass-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 10px 25px rgba(168, 85, 247, 0.2);
        }
        
        .timeline-item:not(:last-child):after {
          content: '';
          position: absolute;
          left: 7px;
          top: 24px;
          height: 100%;
          width: 2px;
          background: linear-gradient(to bottom, #7e22ce, #581c87);
        }
        
        .feature-icon {
          background: linear-gradient(135deg, #7e22ce, #a855f7);
          box-shadow: 0 4px 15px rgba(168, 85, 247, 0.3);
        }
        
        .animated-underline {
          position: relative;
          display: inline-block;
        }
        
        .animated-underline:after {
          content: '';
          position: absolute;
          width: 100%;
          transform: scaleX(0);
          height: 2px;
          bottom: -2px;
          left: 0;
          background: linear-gradient(90deg, #c084fc, #9333ea);
          transform-origin: bottom right;
          transition: transform 0.3s ease-out;
        }
        
        .animated-underline:hover:after {
          transform: scaleX(1);
          transform-origin: bottom left;
        }

        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-20px); }
        }

        @keyframes fadeIn {
          0% { opacity: 0; }
          100% { opacity: 1; }
        }

        @keyframes slideUp {
          0% { transform: translateY(30px); opacity: 0; }
          100% { transform: translateY(0); opacity: 1; }
        }

        .animate-float {
          animation: float 6s ease-in-out infinite;
        }

        .animate-fade-in {
          animation: fadeIn 1s ease-in forwards;
        }

        .animate-slide-up {
          animation: slideUp 0.8s ease-out forwards;
        }
      `}</style>
        </div>
    );
}
