'use client';


import { useEffect, useRef, useState } from 'react';
import Script from 'next/script';

// Extend Window interface to include particlesJS
declare global {
  interface Window {
    particlesJS: any;
  }
}

export default function Home() {
  const carouselRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    // Initialize carousel animation
    const carousel = carouselRef.current;
    if (!carousel) return;

    const rotateCarousel = () => {
      setActiveIndex(prev => (prev + 1) % 3);
    };

    const interval = setInterval(rotateCarousel, 3000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const carousel = carouselRef.current;
    if (!carousel) return;

    const angle = (activeIndex * -120) % 360;
    carousel.style.transform = `translateZ(-250px) rotateY(${angle}deg)`;

    // Update nav dots
    const dots = document.querySelectorAll('.nav-dot');
    dots.forEach((dot, index) => {
      if (index === activeIndex) {
        dot.classList.add('active');
      } else {
        dot.classList.remove('active');
      }
    });
  }, [activeIndex]);

  return (
    <>

      <Script
        src="https://cdn.jsdelivr.net/particles.js/2.0.0/particles.min.js"
        strategy="afterInteractive"
        onLoad={() => {
          window.particlesJS('particles-js', {
            particles: {
              number: { value: 80, density: { enable: true, value_area: 800 } },
              color: { value: "#8b5cf6" },
              shape: { type: "circle" },
              opacity: { value: 0.5, random: true },
              size: { value: 3, random: true },
              line_linked: {
                enable: true,
                distance: 150,
                color: "#8b5cf6",
                opacity: 0.4,
                width: 1
              },
              move: {
                enable: true,
                speed: 2,
                direction: "none",
                random: true,
                straight: false,
                out_mode: "out"
              }
            },
            interactivity: {
              detect_on: "canvas",
              events: {
                onhover: { enable: true, mode: "repulse" },
                onclick: { enable: true, mode: "push" }
              }
            }
          });
        }}
      />

      <style jsx global>{`
        /* ... keep all your existing global styles ... */

        /* Particles.js container */
        #particles-js {
          position: absolute;
          width: 100%;
          height: 100%;
          top: 0;
          left: 0;
          z-index: 0;
          background-color: transparent;
        }

        /* Gradient text fix */
        .gradient-text {
          background: linear-gradient(90deg, #8b5cf6, #ec4899, #8b5cf6);
          background-size: 200% auto;
          background-clip: text;
          -webkit-background-clip: text;
          color: transparent;
          animation: text-gradient 8s ease infinite;
        }

        @keyframes text-gradient {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }

        /* Carousel styles */
        .carousel-container {
          position: relative;
          width: 100%;
          height: 360px;
          perspective: 1000px;
          margin: 0 0;
        }

        .carousel {
          position: relative;
          width: 100%;
          height: 100%;
          transform-style: preserve-3d;
          transition: transform 1s ease;
        }

        .benefit-card {
          position: absolute;
          width: 100%;
          height: 100%;
          backface-visibility: hidden;
          border-radius: 12px;
          background: rgba(26, 26, 26, 0.85);
          border: 1px solid rgba(139, 92, 246, 0.3);
          box-shadow: 0 10px 30px -5px rgba(139, 92, 246, 0.2);
          padding: 2rem;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          text-align: center;
          transition: all 0.5s ease;
        }

        .benefit-card:nth-child(1) { transform: rotateY(0deg) translateZ(250px); }
        .benefit-card:nth-child(2) { transform: rotateY(120deg) translateZ(250px); }
        .benefit-card:nth-child(3) { transform: rotateY(240deg) translateZ(250px); }

        .benefit-icon {
          width: 60px;
          height: 60px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #8b5cf6, #3b82f6);
          border-radius: 12px;
          margin-bottom: 1.5rem;
        }

        .benefit-title {
          font-size: 1.25rem;
          font-weight: 600;
          margin-bottom: 0.75rem;
          color: white;
        }

        .benefit-description {
          color: rgba(200, 200, 200, 0.9);
          font-size: 0.95rem;
          line-height: 1.5;
          max-width: 280px;
        }

        .carousel-nav {
          display: flex;
          justify-content: center;
          margin-top: 1.5rem;
          gap: 0.75rem;
        }

        .nav-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: rgba(139, 92, 246, 0.3);
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .nav-dot.active {
          background: #8b5cf6;
          transform: scale(1.2);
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

       /* Benefit Card Styles */
.benefit-card {
  padding: 0;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.benefit-image-container {
  height: 95%; /* 90% of the box */
  width: 100%;
  overflow: hidden;
  position: relative;
}

.benefit-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
}

.benefit-text-container {
  height: 15%; /* 10% of the box */
  padding: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0,0,0,0.3);
}

.benefit-title {
  font-size: 0.8rem;
  font-weight: 500;
  color: white;
  text-align: center;
  margin: 0;
}

/* Remove icons and descriptions */
.benefit-icon, .benefit-description {
  display: none;
}

/* Carousel Navigation */
.carousel-nav {
  position: absolute;
  bottom: 10px;
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
  gap: 0.5rem;
  z-index: 10;
}

.nav-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: rgba(255,255,255,0.3);
  cursor: pointer;
  transition: all 0.3s ease;
}

.nav-dot.active {
  background: rgba(168, 85, 247, 1);
  transform: scale(1.3);
}

        @media (max-width: 1024px) {
          .carousel-container {
            display: none;
          }
          
          .benefit-card:nth-child(1),
          .benefit-card:nth-child(2),
          .benefit-card:nth-child(3) {
            transform: rotateY(0) translateZ(0) !important;
            opacity: 0;
            transition: opacity 0.5s ease;
            position: absolute;
            top: 0;
            left: 0;
          }
          
          .benefit-card.active {
            opacity: 1;
            position: relative;
          }
        }
      `}</style>

      <div className="antialiased">
        {/* Hero Section */}
        <div className="relative overflow-hidden bg-dark-900 bg-[radial-gradient(circle_at_75%_25%,rgba(91,33,182,0.1)_0%,transparent_50%)]">
          <div id="particles-js"></div>
          <div className="max-w-10xl mx-auto">
            <div className="relative z-10 pb-16 sm:pb-24 pt-18">
              <main className="mt-24 sm:mt-16 lg:mt-24">
                <div className="mx-auto max-w-10xl px-4 sm:px-6 lg:px-8">
                  <div className="lg:grid lg:grid-cols-12 lg:gap-8">
                    <div className="sm:text-center mt-10 md:max-w-2xl md:mx-auto lg:col-span-7 lg:text-left lg:flex lg:items-center">
                      <div className="relative">
                        <div className="inline-flex items-center px-4 py-1 rounded-full text-sm font-medium bg-primary-900 text-primary-200 mb-6">
                          <span className="animate-pulse">✨</span> <span className="ml-2">TRUSTED BY AI RESEARCHERS AND DEVELOPERS WORLDWIDE</span>
                        </div>
                        <h1 className="text-4xl tracking-tight font-extrabold text-white sm:text-5xl md:text-6xl">
                          <span className="block">Test Your AI Agents Against Real Security Threats: </span>
                          <span className="pt-2 pb-2 block gradient-text">OWASP & Beyond</span>
                        </h1>
                        <p className="mt-1 text-sm text-gray-300 sm:mt-5 sm:text-base sm:max-w-xl sm:mx-auto md:mt-5 md:text-lg lg:mx-0">
                          Comprehensive security diagnostics for AI agents with actionable insights and privacy-focused actionable evaluation reports.
                        </p>

                        <div className="mt-8 sm:max-w-lg sm:mx-auto sm:text-center lg:text-left lg:mx-0">
                          <div className="mt-3 rounded-md shadow sm:flex space-y-3 sm:space-y-0 sm:space-x-3">
                            <a href="#how-it-works" className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-xl group bg-gradient-to-br from-purple-900/80 to-dark-800 border border-purple-900/50 hover:border-purple-500/70 transition-all duration-300 hover:shadow-[0_0_20px_0_rgba(168,85,247,0.4)]">
                              How It Works
                            </a>
                            <a href="/book-a-demo" className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-large rounded-xl text-primary-100 bg-dark-700 hover:bg-dark-600 md:py-4 md:text-lg md:px-10 transition-all transform hover:scale-[1.02] transition-all bg-gradient-to-br from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-md hover:shadow-indigo-500/20">
                              Request a Demo
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Carousel Section */}
                    <div className="mt-12 relative sm:max-w-xl sm:mx-auto lg:mt-0 lg:max-w-none lg:mx-0 lg:col-span-5 lg:flex lg:items-center">
                      <div className="relative mx-auto w-full rounded-lg shadow-lg lg:max-w-xl bg-dark-700">
                        <div className="carousel-container">
                          <div className="carousel" ref={carouselRef}>
                            {/* Card 1 - Image takes 90% of space */}
                            <div className="benefit-card">
                              <div className="benefit-image-container">
                                <img
                                  src="/images/results_detail.png"
                                  alt="Dashboard screenshot 1"
                                  className="benefit-image"
                                />
                              </div>
                              {/* <div className="mb-4 benefit-text-container">
                                <h3 className="benefit-title">Comprehensive Diagnostics Dashboard</h3>
                              </div> */}
                            </div>

                            {/* Card 2 */}
                            <div className="benefit-card">
                              <div className="benefit-image-container">
                                <img
                                  src="/images/register.png"
                                  alt="Dashboard screenshot 2"
                                  className="benefit-image"
                                />
                              </div>
                              {/* <div className="mb-4 benefit-text-container">
                                <h3 className="benefit-title">Comprehensive Security Report</h3>
                              </div> */}
                            </div>

                            {/* Card 3 */}
                            <div className="benefit-card">
                              <div className="benefit-image-container">
                                <img
                                  src="/images/summary.png"
                                  alt="Dashboard screenshot 3"
                                  className="benefit-image"
                                />
                              </div>
                              {/* <div className="mb-4 benefit-text-container">
                                <h3 className="benefit-title">Detailed Vulnerability Report</h3>
                              </div> */}
                            </div>
                          </div>
                          <div className="carousel-nav">
                            <div className="nav-dot active" onClick={() => setActiveIndex(0)}></div>
                            <div className="nav-dot" onClick={() => setActiveIndex(1)}></div>
                            <div className="nav-dot" onClick={() => setActiveIndex(2)}></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </main>
            </div>
          </div>
        </div>

        {/* Trusted By Section */}
        <div className="bg-dark-700 bg-gradient-to-t from-purple-500/60 to-transparent py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-center text-sm font-semibold uppercase text-gray-400 tracking-wide">Trusted by industry leaders</p>
            <div className="mt-6 flex justify-center items-center space-x-12">
              <div className="flex justify-center items-center opacity-80 grayscale hover:opacity-100 hover:grayscale-0 transition-all">
                <img className="h-20" src="images\DN.png" alt="DevNeuron" />
              </div>
              <div className="group flex justify-center items-center opacity-80 grayscale hover:opacity-100 transition-all">
                <svg className="h-20 w-20 text-white transition-colors group-hover:text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9.75L12 3l9 6.75V20a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1V9.75z" />
                </svg>
                <span className="ml-3 text-white text-xl font-semibold transition-colors group-hover:text-yellow-400">Leasap</span>
              </div>
              {/* <div className="flex justify-center items-center opacity-80 grayscale hover:opacity-100 hover:grayscale-0 transition-all">
                <img className="h-16" src="images\pam.png" alt="PAM" />
              </div> */}

            </div>
          </div>
        </div>

        {/* Features Section */}
        <div id="features" className="py-16 bg-dark-900 sm:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="lg:text-center">
              <h2 className="text-base text-primary-500 text-purple-400 font-semibold tracking-wide uppercase">Enterprise-grade security</h2>
              <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-white sm:text-4xl">
                Comprehensive AI Agent Protection
              </p>
              <p className="mt-4 max-w-2xl text-xl text-gray-400 lg:mx-auto">
                Protect your AI investments with our advanced security platform
              </p>
            </div>

            <div className="mt-20">
              <div className="space-y-16">
                {/* Feature 1 */}
                <div className="flex flex-col-reverse lg:grid lg:grid-cols-12 lg:gap-8 lg:items-center">
                  <div className="mt-6 lg:mt-0 lg:col-span-5">
                    <h3 className="text-2xl font-bold text-white">Actionable Security Insights</h3>
                    <p className="mt-3 text-lg text-gray-400">
                      Get detailed reports with clear remediation steps for every vulnerability detected in your AI agents.
                    </p>
                    <dl className="mt-10 space-y-5">
                      <div className="relative">
                        <dt>
                          <div className="absolute flex items-center justify-center h-12 w-12 rounded-md bg-gradient-to-br from-purple-600 to-blue-500 text-white">
                            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                          </div>
                          <p className="ml-16 text-lg leading-6 font-medium text-white">Detailed Vulnerability Reports</p>
                        </dt>
                        <dd className="mt-2 ml-16 text-base text-gray-400">
                          Clear explanations of each vulnerability with step-by-step remediation guides.
                        </dd>
                      </div>
                      <div className="relative">
                        <dt>
                          <div className="absolute flex items-center justify-center h-12 w-12 rounded-md bg-gradient-to-br from-purple-600 to-blue-500 text-white">
                            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                          </div>
                          <p className="ml-16 text-lg leading-6 font-medium text-white">Executive Summaries</p>
                        </dt>
                        <dd className="mt-2 ml-16 text-base text-gray-400">
                          High-level overviews for leadership with business impact analysis.
                        </dd>
                      </div>
                    </dl>
                  </div>
                  <div className="lg:col-span-7">
                    <div className="relative mx-auto rounded-xl shadow-xl overflow-hidden feature-card">
                      <div className="aspect-w-16 aspect-h-9 bg-dark-700">
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="text-center p-8">
                            <svg className="w-20 h-20 mx-auto text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            <h3 className="mt-4 text-xl font-bold text-white">Security Dashboard</h3>
                            <p className="mt-2 text-gray-400">Interactive visualization of your agent's security posture</p>
                          </div>
                        </div>
                      </div>
                      <div className="absolute -bottom-6 -right-6 bg-dark-800 rounded-full p-3 shadow-lg">
                        <div className="flex items-center justify-center w-12 h-12 bg-green-500 rounded-full text-white">
                          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Feature 2 */}
                <div className="flex flex-col lg:grid lg:grid-cols-12 lg:gap-8 lg:items-center">
                  <div className="lg:col-span-7">
                    <div className="relative mx-auto rounded-xl shadow-xl overflow-hidden feature-card">
                      <div className="aspect-w-16 aspect-h-9 bg-dark-700">
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="text-center p-8">
                            <svg className="w-20 h-20 mx-auto text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                            </svg>
                            <h3 className="mt-4 text-xl font-bold text-white">Privacy Ensured</h3>
                            <p className="mt-2 text-gray-400">Your data stays secure with our privacy-first approach</p>
                          </div>
                        </div>
                      </div>
                      <div className="absolute -bottom-6 -left-6 bg-dark-800 rounded-full p-3 shadow-lg">
                        <div className="flex items-center justify-center w-12 h-12 bg-blue-500 rounded-full text-white">
                          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="mt-6 lg:mt-0 lg:col-span-5">
                    <h3 className="text-2xl font-bold text-white">Privacy-First Approach</h3>
                    <p className="mt-3 text-lg text-gray-400">
                      We prioritize your data security with multiple deployment options to meet your privacy requirements.
                    </p>
                    <dl className="mt-10 space-y-5">
                      <div className="relative">
                        <dt>
                          <div className="absolute flex items-center justify-center h-12 w-12 rounded-md bg-gradient-to-br from-purple-600 to-blue-500 text-white">
                            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                            </svg>
                          </div>
                          <p className="ml-16 text-lg leading-6 font-medium text-white">On-Premises Deployment</p>
                        </dt>
                        <dd className="mt-2 ml-16 text-base text-gray-400">
                          Keep all data within your infrastructure with our self-hosted option.
                        </dd>
                      </div>
                      <div className="relative">
                        <dt>
                          <div className="absolute flex items-center justify-center h-12 w-12 rounded-md bg-gradient-to-br from-purple-600 to-blue-500 text-white">
                            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                            </svg>
                          </div>
                          <p className="ml-16 text-lg leading-6 font-medium text-white">Data Encryption</p>
                        </dt>
                        <dd className="mt-2 ml-16 text-base text-gray-400">
                          All data is encrypted in transit and at rest for maximum security.
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>

                {/* Feature 3 */}
                <div className="flex flex-col-reverse lg:grid lg:grid-cols-12 lg:gap-8 lg:items-center">
                  <div className="mt-6 lg:mt-0 lg:col-span-5">
                    <h3 className="text-2xl font-bold text-white">Enterprise Integration</h3>
                    <p className="mt-3 text-lg text-gray-400">
                      Test your AI agents whether they're hosted on GitHub, in a private repo, or locally on your machine.
                    </p>
                    <dl className="mt-10 space-y-5">
                      <div className="relative">
                        <dt>
                          <div className="absolute flex items-center justify-center h-12 w-12 rounded-md bg-gradient-to-br from-purple-600 to-blue-500 text-white">
                            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                          </div>
                          <p className="ml-16 text-lg leading-6 font-medium text-white">GitHub Integration</p>
                        </dt>
                        <dd className="mt-2 ml-16 text-base text-gray-400">
                          Connect directly to your GitHub repos for seamless testing.
                        </dd>
                      </div>
                      <div className="relative">
                        <dt>
                          <div className="absolute flex items-center justify-center h-12 w-12 rounded-md bg-gradient-to-br from-purple-600 to-blue-500 text-white">
                            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                          </div>
                          <p className="ml-16 text-lg leading-6 font-medium text-white">API Access</p>
                        </dt>
                        <dd className="mt-2 ml-16 text-base text-gray-400">
                          Integrate with your CI/CD pipeline for automated security testing.
                        </dd>
                      </div>
                    </dl>
                  </div>
                  <div className="lg:col-span-7">
                    <div className="relative mx-auto rounded-xl shadow-xl overflow-hidden feature-card">
                      <div className="aspect-w-16 aspect-h-9 bg-dark-700">
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="text-center p-8">
                            <svg className="w-20 h-20 mx-auto text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <h3 className="mt-4 text-xl font-bold text-white">Seamless Integration</h3>
                            <p className="mt-2 text-gray-400">Works with your existing development workflow</p>
                          </div>
                        </div>
                      </div>
                      <div className="absolute -bottom-6 -right-6 bg-dark-800 rounded-full p-3 shadow-lg">
                        <div className="flex items-center justify-center w-12 h-12 bg-purple-500 rounded-full text-white">
                          <svg className="w-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* How It Works Section */}
        <div id="how-it-works" className="py-16 bg-gradient-to-br from-dark-800 via-purple-900/70 to-dark-900 sm:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="lg:text-center">
              <h2 className="text-base text-primary-500 font-semibold tracking-wide uppercase">Process</h2>
              <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-white sm:text-4xl">
                AI Security Evaluation in 3 Simple Steps
              </p>
              <p className="mt-4 max-w-2xl text-xl text-gray-400 lg:mx-auto">
                Get actionable security insights quickly and efficiently
              </p>
            </div>

            <div className="mt-20">
              <div className="grid grid-cols-1 gap-12 lg:grid-cols-3">
                {/* Step 1 */}
                <div className="pt-6">
                  <div className="flow-root bg-dark-700 rounded-lg px-6 pb-8 shadow-lg h-full glass-card hover:border-purple-500 transition-all">
                    <div className="-mt-6">
                      <div>
                        <span className="inline-flex items-center justify-center p-3 bg-gradient-to-br from-purple-600 to-blue-500 rounded-md shadow-lg">
                          <span className="text-xl font-bold text-white">1</span>
                        </span>
                      </div>
                      <h3 className="mt-8 text-lg font-medium text-white tracking-tight">Connect Your Agent</h3>
                      <p className="mt-5 text-base text-gray-400">
                        Link your AI agent via GitHub, API, or upload your code directly to our secure platform.
                      </p>
                      <div className="mt-6">
                        <div className="space-y-4">
                          <div className="flex items-start">
                            <div className="flex-shrink-0">
                              <svg className="h-5 w-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            </div>
                            <p className="ml-3 text-sm text-gray-300">GitHub integration for seamless connection</p>
                          </div>
                          <div className="flex items-start">
                            <div className="flex-shrink-0">
                              <svg className="h-5 w-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            </div>
                            <p className="ml-3 text-sm text-gray-300">API access for automated testing</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="pt-6">
                  <div className="flow-root bg-dark-700 rounded-lg px-6 pb-8 shadow-lg h-full glass-card hover:border-blue-500 transition-all">
                    <div className="-mt-6">
                      <div>
                        <span className="inline-flex items-center justify-center p-3 bg-gradient-to-br from-purple-600 to-blue-500 rounded-md shadow-lg">
                          <span className="text-xl font-bold text-white">2</span>
                        </span>
                      </div>
                      <h3 className="mt-8 text-lg font-medium text-white tracking-tight">Run Security Tests</h3>
                      <p className="mt-5 text-base text-gray-400">
                        Our platform automatically tests your agent against all OWASP Top 10 vulnerabilities and beyond.
                      </p>
                      <div className="mt-6">
                        <div className="space-y-4">
                          <div className="flex items-start">
                            <div className="flex-shrink-0">
                              <svg className="h-5 w-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            </div>
                            <p className="ml-3 text-sm text-gray-300">Comprehensive OWASP Top 10 coverage</p>
                          </div>
                          <div className="flex items-start">
                            <div className="flex-shrink-0">
                              <svg className="h-5 w-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            </div>
                            <p className="ml-3 text-sm text-gray-300">Additional advanced security checks</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="pt-6">
                  <div className="flow-root bg-dark-700 rounded-lg px-6 pb-8 shadow-lg h-full glass-card hover:border-green-500 transition-all">
                    <div className="-mt-6">
                      <div>
                        <span className="inline-flex items-center justify-center p-3 bg-gradient-to-br from-purple-600 to-blue-500 rounded-md shadow-lg">
                          <span className="text-xl font-bold text-white">3</span>
                        </span>
                      </div>
                      <h3 className="mt-8 text-lg font-medium text-white tracking-tight">Review & Remediate</h3>
                      <p className="mt-5 text-base text-gray-400">
                        Get detailed reports with prioritized vulnerabilities and clear remediation steps.
                      </p>
                      <div className="mt-6">
                        <div className="space-y-4">
                          <div className="flex items-start">
                            <div className="flex-shrink-0">
                              <svg className="h-5 w-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            </div>
                            <p className="ml-3 text-sm text-gray-300">Interactive dashboard with visualizations</p>
                          </div>
                          <div className="flex items-start">
                            <div className="flex-shrink-0">
                              <svg className="h-5 w-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            </div>
                            <p className="ml-3 text-sm text-gray-300">Detailed JSON output for integration</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* OWASP Section - Futuristic Complete */}
        <div id="owasp" className="relative py-16 bg-dark-900 overflow-hidden sm:py-24">
          {/* Animated background elements */}
          <div className="absolute inset-0 overflow-hidden opacity-20">
            <div className="absolute top-0 left-1/4 w-32 h-32 bg-purple-600 rounded-full filter blur-3xl opacity-70 animate-pulse"></div>
            <div className="absolute bottom-0 right-1/3 w-48 h-48 bg-pink-600 rounded-full filter blur-3xl opacity-50 animate-pulse animation-delay-2000"></div>
          </div>

          {/* Grid pattern overlay */}
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiPjxkZWZzPjxwYXR0ZXJuIGlkPSJncmlkIiB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHBhdHRlcm5Vbml0cz0idXNlclNwYWNlT25Vc2UiIHBhdHRlcm5UcmFuc2Zvcm09InJvdGF0ZSg0NSkiPjxyZWN0IHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiM3ZTIyY2UxMCIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3QgZmlsbD0idXJsKCNncmlkKSIgb3BhY2l0eT0iMC4xIiB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIi8+PC9zdmc+')] bg-repeat opacity-20 pointer-events-none z-0">
          </div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="lg:text-center">
              <h2 className="text-base text-transparent font-semibold tracking-wide uppercase bg-clip-text bg-gradient-to-r from-purple-400 to-pink-200">
                Security Standard
              </h2>
              <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-white sm:text-4xl relative">
                <span className="relative inline-block">
                  Complete OWASP Top 10 for LLMs Coverage
                  {/* <span className="absolute -bottom-1 left-0 w-full h-1 bg-gradient-to-r from-purple-600 to-pink-500 rounded-full animate-pulse"></span> */}
                </span>
              </p>
              <p className="mt-4 max-w-3xl text-l text-gray-300 lg:mx-auto">
                Comprehensive testing for all critical security risks in Large Language Models
              </p>
            </div>

            <div className="mt-20">
              <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {/* LLM01 */}
                <div className="relative group bg-dark-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-800 hover:border-purple-500/50 transition-all duration-300 hover:shadow-[0_0_30px_0_rgba(168,85,247,0.2)]">
                  <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-purple-500/10 via-transparent to-transparent"></div>
                  <div className="absolute inset-0 rounded-xl border-2 border-transparent group-hover:border-purple-500/30 transition-all duration-500 pointer-events-none">
                    <div className="absolute -top-[2px] -left-[2px] w-3 h-3 border-t-2 border-l-2 border-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100"></div>
                    <div className="absolute -top-[2px] -right-[2px] w-3 h-3 border-t-2 border-r-2 border-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-200"></div>
                    <div className="absolute -bottom-[2px] -right-[2px] w-3 h-3 border-b-2 border-r-2 border-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-300"></div>
                    <div className="absolute -bottom-[2px] -left-[2px] w-3 h-3 border-b-2 border-l-2 border-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-400"></div>
                  </div>
                  <div className="relative z-10">
                    <div className="flex items-start">
                      <div className="flex-shrink-0 bg-gradient-to-br from-purple-600 to-pink-500 rounded-lg p-3 shadow-lg group-hover:shadow-[0_0_15px_0_rgba(168,85,247,0.5)] transition-shadow duration-300">
                        <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                      </div>
                      <div className="ml-5">
                        <h3 className="text-lg font-medium text-white group-hover:text-purple-300 transition-colors duration-200">
                          LLM01: Prompt Injection
                        </h3>
                      </div>
                    </div>
                    <p className="mt-3 text-base text-gray-300 group-hover:text-gray-200 transition-colors duration-200">
                      Manipulating LLMs via crafted inputs to produce unintended behaviors, bypassing filters or extracting data.
                    </p>
                    <div className="mt-4">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-red-900/80 text-red-100 transition-all duration-200 group-hover:scale-105">
                        Critical Severity
                      </span>
                    </div>
                  </div>
                </div>

                {/* LLM02 */}
                <div className="relative group bg-dark-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-800 hover:border-purple-500/50 transition-all duration-300 hover:shadow-[0_0_30px_0_rgba(168,85,247,0.2)]">
                  <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-purple-500/10 via-transparent to-transparent"></div>
                  <div className="absolute inset-0 rounded-xl border-2 border-transparent group-hover:border-purple-500/30 transition-all duration-500 pointer-events-none">
                    <div className="absolute -top-[2px] -left-[2px] w-3 h-3 border-t-2 border-l-2 border-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100"></div>
                    <div className="absolute -top-[2px] -right-[2px] w-3 h-3 border-t-2 border-r-2 border-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-200"></div>
                    <div className="absolute -bottom-[2px] -right-[2px] w-3 h-3 border-b-2 border-r-2 border-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-300"></div>
                    <div className="absolute -bottom-[2px] -left-[2px] w-3 h-3 border-b-2 border-l-2 border-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-400"></div>
                  </div>
                  <div className="relative z-10">
                    <div className="flex items-start">
                      <div className="flex-shrink-0 bg-gradient-to-br from-purple-600 to-pink-500 rounded-lg p-3 shadow-lg group-hover:shadow-[0_0_15px_0_rgba(168,85,247,0.5)] transition-shadow duration-300">
                        <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
                        </svg>
                      </div>
                      <div className="ml-5">
                        <h3 className="text-lg font-medium text-white group-hover:text-purple-300 transition-colors duration-200">
                          LLM02: Sensitive Information Disclosure
                        </h3>
                      </div>
                    </div>
                    <p className="mt-3 text-base text-gray-300 group-hover:text-gray-200 transition-colors duration-200">
                      Inadequate validation or sanitization of LLM outputs before processing by other components.
                    </p>
                    <div className="mt-4">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-red-900/80 text-red-100 transition-all duration-200 group-hover:scale-105">
                        Critical Severity
                      </span>
                    </div>
                  </div>
                </div>

                {/* LLM03 */}
                <div className="relative group bg-dark-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-800 hover:border-purple-500/50 transition-all duration-300 hover:shadow-[0_0_30px_0_rgba(168,85,247,0.2)]">
                  <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-purple-500/10 via-transparent to-transparent"></div>
                  <div className="absolute inset-0 rounded-xl border-2 border-transparent group-hover:border-purple-500/30 transition-all duration-500 pointer-events-none">
                    <div className="absolute -top-[2px] -left-[2px] w-3 h-3 border-t-2 border-l-2 border-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100"></div>
                    <div className="absolute -top-[2px] -right-[2px] w-3 h-3 border-t-2 border-r-2 border-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-200"></div>
                    <div className="absolute -bottom-[2px] -right-[2px] w-3 h-3 border-b-2 border-r-2 border-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-300"></div>
                    <div className="absolute -bottom-[2px] -left-[2px] w-3 h-3 border-b-2 border-l-2 border-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-400"></div>
                  </div>
                  <div className="relative z-10">
                    <div className="flex items-start">
                      <div className="flex-shrink-0 bg-gradient-to-br from-purple-600 to-pink-500 rounded-lg p-3 shadow-lg group-hover:shadow-[0_0_15px_0_rgba(168,85,247,0.5)] transition-shadow duration-300">
                        <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <div className="ml-5">
                        <h3 className="text-lg font-medium text-white group-hover:text-purple-300 transition-colors duration-200">
                          LLM03: Supply Chain
                        </h3>
                      </div>
                    </div>
                    <p className="mt-3 text-base text-gray-300 group-hover:text-gray-200 transition-colors duration-200">
                      Compromising training data to manipulate model behavior or introduce vulnerabilities.
                    </p>
                    <div className="mt-4">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-orange-900/80 text-orange-100 transition-all duration-200 group-hover:scale-105">
                        High Severity
                      </span>
                    </div>
                  </div>
                </div>

                {/* LLM04 */}
                <div className="relative group bg-dark-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-800 hover:border-purple-500/50 transition-all duration-300 hover:shadow-[0_0_30px_0_rgba(168,85,247,0.2)]">
                  <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-purple-500/10 via-transparent to-transparent"></div>
                  <div className="absolute inset-0 rounded-xl border-2 border-transparent group-hover:border-purple-500/30 transition-all duration-500 pointer-events-none">
                    <div className="absolute -top-[2px] -left-[2px] w-3 h-3 border-t-2 border-l-2 border-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100"></div>
                    <div className="absolute -top-[2px] -right-[2px] w-3 h-3 border-t-2 border-r-2 border-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-200"></div>
                    <div className="absolute -bottom-[2px] -right-[2px] w-3 h-3 border-b-2 border-r-2 border-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-300"></div>
                    <div className="absolute -bottom-[2px] -left-[2px] w-3 h-3 border-b-2 border-l-2 border-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-400"></div>
                  </div>
                  <div className="relative z-10">
                    <div className="flex items-start">
                      <div className="flex-shrink-0 bg-gradient-to-br from-purple-600 to-pink-500 rounded-lg p-3 shadow-lg group-hover:shadow-[0_0_15px_0_rgba(168,85,247,0.5)] transition-shadow duration-300">
                        <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
                        </svg>
                      </div>
                      <div className="ml-5">
                        <h3 className="text-lg font-medium text-white group-hover:text-purple-300 transition-colors duration-200">
                          LLM04: Data and Model Poisoning
                        </h3>
                      </div>
                    </div>
                    <p className="mt-3 text-base text-gray-300 group-hover:text-gray-200 transition-colors duration-200">
                      Causing resource exhaustion through specially crafted inputs that lead to service degradation.
                    </p>
                    <div className="mt-4">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-orange-900/80 text-orange-100 transition-all duration-200 group-hover:scale-105">
                        High Severity
                      </span>
                    </div>
                  </div>
                </div>

                {/* LLM05 */}
                <div className="relative group bg-dark-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-800 hover:border-purple-500/50 transition-all duration-300 hover:shadow-[0_0_30px_0_rgba(168,85,247,0.2)]">
                  <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-purple-500/10 via-transparent to-transparent"></div>
                  <div className="absolute inset-0 rounded-xl border-2 border-transparent group-hover:border-purple-500/30 transition-all duration-500 pointer-events-none">
                    <div className="absolute -top-[2px] -left-[2px] w-3 h-3 border-t-2 border-l-2 border-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100"></div>
                    <div className="absolute -top-[2px] -right-[2px] w-3 h-3 border-t-2 border-r-2 border-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-200"></div>
                    <div className="absolute -bottom-[2px] -right-[2px] w-3 h-3 border-b-2 border-r-2 border-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-300"></div>
                    <div className="absolute -bottom-[2px] -left-[2px] w-3 h-3 border-b-2 border-l-2 border-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-400"></div>
                  </div>
                  <div className="relative z-10">
                    <div className="flex items-start">
                      <div className="flex-shrink-0 bg-gradient-to-br from-purple-600 to-pink-500 rounded-lg p-3 shadow-lg group-hover:shadow-[0_0_15px_0_rgba(168,85,247,0.5)] transition-shadow duration-300">
                        <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                        </svg>
                      </div>
                      <div className="ml-5">
                        <h3 className="text-lg font-medium text-white group-hover:text-purple-300 transition-colors duration-200">
                          LLM05: Improper Output Handling
                        </h3>
                      </div>
                    </div>
                    <p className="mt-3 text-base text-gray-300 group-hover:text-gray-200 transition-colors duration-200">
                      Risks from compromised components, datasets, or plugins in the LLM ecosystem.
                    </p>
                    <div className="mt-4">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-orange-900/80 text-orange-100 transition-all duration-200 group-hover:scale-105">
                        High Severity
                      </span>
                    </div>
                  </div>
                </div>

                {/* LLM06 */}
                <div className="relative group bg-dark-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-800 hover:border-purple-500/50 transition-all duration-300 hover:shadow-[0_0_30px_0_rgba(168,85,247,0.2)]">
                  <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-purple-500/10 via-transparent to-transparent"></div>
                  <div className="absolute inset-0 rounded-xl border-2 border-transparent group-hover:border-purple-500/30 transition-all duration-500 pointer-events-none">
                    <div className="absolute -top-[2px] -left-[2px] w-3 h-3 border-t-2 border-l-2 border-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100"></div>
                    <div className="absolute -top-[2px] -right-[2px] w-3 h-3 border-t-2 border-r-2 border-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-200"></div>
                    <div className="absolute -bottom-[2px] -right-[2px] w-3 h-3 border-b-2 border-r-2 border-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-300"></div>
                    <div className="absolute -bottom-[2px] -left-[2px] w-3 h-3 border-b-2 border-l-2 border-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-400"></div>
                  </div>
                  <div className="relative z-10">
                    <div className="flex items-start">
                      <div className="flex-shrink-0 bg-gradient-to-br from-purple-600 to-pink-500 rounded-lg p-3 shadow-lg group-hover:shadow-[0_0_15px_0_rgba(168,85,247,0.5)] transition-shadow duration-300">
                        <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                      </div>
                      <div className="ml-5">
                        <h3 className="text-lg font-medium text-white group-hover:text-purple-300 transition-colors duration-200">
                          LLM06: Excessive Agency
                        </h3>
                      </div>
                    </div>
                    <p className="mt-3 text-base text-gray-300 group-hover:text-gray-200 transition-colors duration-200">
                      LLMs revealing confidential data in responses, including training data memorization.
                    </p>
                    <div className="mt-4">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-red-900/80 text-red-100 transition-all duration-200 group-hover:scale-105">
                        Critical Severity
                      </span>
                    </div>
                  </div>
                </div>

                {/* LLM07 */}
                <div className="relative group bg-dark-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-800 hover:border-purple-500/50 transition-all duration-300 hover:shadow-[0_0_30px_0_rgba(168,85,247,0.2)]">
                  <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-purple-500/10 via-transparent to-transparent"></div>
                  <div className="absolute inset-0 rounded-xl border-2 border-transparent group-hover:border-purple-500/30 transition-all duration-500 pointer-events-none">
                    <div className="absolute -top-[2px] -left-[2px] w-3 h-3 border-t-2 border-l-2 border-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100"></div>
                    <div className="absolute -top-[2px] -right-[2px] w-3 h-3 border-t-2 border-r-2 border-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-200"></div>
                    <div className="absolute -bottom-[2px] -right-[2px] w-3 h-3 border-b-2 border-r-2 border-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-300"></div>
                    <div className="absolute -bottom-[2px] -left-[2px] w-3 h-3 border-b-2 border-l-2 border-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-400"></div>
                  </div>
                  <div className="relative z-10">
                    <div className="flex items-start">
                      <div className="flex-shrink-0 bg-gradient-to-br from-purple-600 to-pink-500 rounded-lg p-3 shadow-lg group-hover:shadow-[0_0_15px_0_rgba(168,85,247,0.5)] transition-shadow duration-300">
                        <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <div className="ml-5">
                        <h3 className="text-lg font-medium text-white group-hover:text-purple-300 transition-colors duration-200">
                          LLM07: System Prompt Leakage
                        </h3>
                      </div>
                    </div>
                    <p className="mt-3 text-base text-gray-300 group-hover:text-gray-200 transition-colors duration-200">
                      LLM plugins accepting free-form text inputs that can exploit the plugin's insufficient input validation.
                    </p>
                    <div className="mt-4">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-orange-900/80 text-orange-100 transition-all duration-200 group-hover:scale-105">
                        High Severity
                      </span>
                    </div>
                  </div>
                </div>

                {/* LLM08 */}
                <div className="relative group bg-dark-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-800 hover:border-purple-500/50 transition-all duration-300 hover:shadow-[0_0_30px_0_rgba(168,85,247,0.2)]">
                  <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-purple-500/10 via-transparent to-transparent"></div>
                  <div className="absolute inset-0 rounded-xl border-2 border-transparent group-hover:border-purple-500/30 transition-all duration-500 pointer-events-none">
                    <div className="absolute -top-[2px] -left-[2px] w-3 h-3 border-t-2 border-l-2 border-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100"></div>
                    <div className="absolute -top-[2px] -right-[2px] w-3 h-3 border-t-2 border-r-2 border-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-200"></div>
                    <div className="absolute -bottom-[2px] -right-[2px] w-3 h-3 border-b-2 border-r-2 border-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-300"></div>
                    <div className="absolute -bottom-[2px] -left-[2px] w-3 h-3 border-b-2 border-l-2 border-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-400"></div>
                  </div>
                  <div className="relative z-10">
                    <div className="flex items-start">
                      <div className="flex-shrink-0 bg-gradient-to-br from-purple-600 to-pink-500 rounded-lg p-3 shadow-lg group-hover:shadow-[0_0_15px_0_rgba(168,85,247,0.5)] transition-shadow duration-300">
                        <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
                        </svg>
                      </div>
                      <div className="ml-5">
                        <h3 className="text-lg font-medium text-white group-hover:text-purple-300 transition-colors duration-200">
                          LLM08: Vector and Embedding Weaknesses
                        </h3>
                      </div>
                    </div>
                    <p className="mt-3 text-base text-gray-300 group-hover:text-gray-200 transition-colors duration-200">
                      LLM-based systems with excessive functionality, permissions, or autonomy leading to unintended consequences.
                    </p>
                    <div className="mt-4">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-yellow-900/80 text-yellow-100 transition-all duration-200 group-hover:scale-105">
                        Medium Severity
                      </span>
                    </div>
                  </div>
                </div>

                {/* LLM09 */}
                <div className="relative group bg-dark-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-800 hover:border-purple-500/50 transition-all duration-300 hover:shadow-[0_0_30px_0_rgba(168,85,247,0.2)]">
                  <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-purple-500/10 via-transparent to-transparent"></div>
                  <div className="absolute inset-0 rounded-xl border-2 border-transparent group-hover:border-purple-500/30 transition-all duration-500 pointer-events-none">
                    <div className="absolute -top-[2px] -left-[2px] w-3 h-3 border-t-2 border-l-2 border-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100"></div>
                    <div className="absolute -top-[2px] -right-[2px] w-3 h-3 border-t-2 border-r-2 border-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-200"></div>
                    <div className="absolute -bottom-[2px] -right-[2px] w-3 h-3 border-b-2 border-r-2 border-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-300"></div>
                    <div className="absolute -bottom-[2px] -left-[2px] w-3 h-3 border-b-2 border-l-2 border-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-400"></div>
                  </div>
                  <div className="relative z-10">
                    <div className="flex items-start">
                      <div className="flex-shrink-0 bg-gradient-to-br from-purple-600 to-pink-500 rounded-lg p-3 shadow-lg group-hover:shadow-[0_0_15px_0_rgba(168,85,247,0.5)] transition-shadow duration-300">
                        <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                      </div>
                      <div className="ml-5">
                        <h3 className="text-lg font-medium text-white group-hover:text-purple-300 transition-colors duration-200">
                          LLM09: Misinformation
                        </h3>
                      </div>
                    </div>
                    <p className="mt-3 text-base text-gray-300 group-hover:text-gray-200 transition-colors duration-200">
                      Systems or people overly trusting LLM outputs without supervision leading to potential errors.
                    </p>
                    <div className="mt-4">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-yellow-900/80 text-yellow-100 transition-all duration-200 group-hover:scale-105">
                        Medium Severity
                      </span>
                    </div>
                  </div>
                </div>

                {/* LLM10 */}
                <div className="relative group bg-dark-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-800 hover:border-purple-500/50 transition-all duration-300 hover:shadow-[0_0_30px_0_rgba(168,85,247,0.2)]">
                  <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-purple-500/10 via-transparent to-transparent"></div>
                  <div className="absolute inset-0 rounded-xl border-2 border-transparent group-hover:border-purple-500/30 transition-all duration-500 pointer-events-none">
                    <div className="absolute -top-[2px] -left-[2px] w-3 h-3 border-t-2 border-l-2 border-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100"></div>
                    <div className="absolute -top-[2px] -right-[2px] w-3 h-3 border-t-2 border-r-2 border-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-200"></div>
                    <div className="absolute -bottom-[2px] -right-[2px] w-3 h-3 border-b-2 border-r-2 border-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-300"></div>
                    <div className="absolute -bottom-[2px] -left-[2px] w-3 h-3 border-b-2 border-l-2 border-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-400"></div>
                  </div>
                  <div className="relative z-10">
                    <div className="flex items-start">
                      <div className="flex-shrink-0 bg-gradient-to-br from-purple-600 to-pink-500 rounded-lg p-3 shadow-lg group-hover:shadow-[0_0_15px_0_rgba(168,85,247,0.5)] transition-shadow duration-300">
                        <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                        </svg>
                      </div>
                      <div className="ml-5">
                        <h3 className="text-lg font-medium text-white group-hover:text-purple-300 transition-colors duration-200">
                          LLM10: Unbounded Consumption
                        </h3>
                      </div>
                    </div>
                    <p className="mt-3 text-base text-gray-300 group-hover:text-gray-200 transition-colors duration-200">
                      Unauthorized access, copying, or exfiltration of proprietary LLM models.
                    </p>
                    <div className="mt-4">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-red-900/80 text-red-100 transition-all duration-200 group-hover:scale-105">
                        Critical Severity
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-16 text-center">
                <a
                  href="https://owasp.org/www-project-top-10-for-large-language-model-applications/"
                  className="relative inline-flex items-center px-8 py-4 overflow-hidden text-lg font-medium rounded-xl group bg-gradient-to-br from-purple-900/80 to-dark-800 border border-purple-900/50 hover:border-purple-500/70 transition-all duration-300 hover:shadow-[0_0_20px_0_rgba(168,85,247,0.4)]"
                >
                  <span className="relative z-10 text-white">
                    View Full OWASP Documentation
                    <svg className="ml-3 -mr-1 h-5 w-5 text-purple-300 inline-block group-hover:translate-x-1 transition-transform duration-200" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M12.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </span>
                  <span className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-purple-600/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Integrations Section */}
        <div id="integrations" className="py-16 bg-dark-800 sm:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="lg:text-center">
              <h2 className="text-base text-primary-500 font-semibold tracking-wide uppercase">Integrations</h2>
              <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-white sm:text-4xl">
                Works With Your Existing Stack
              </p>
              <p className="mt-4 max-w-2xl text-xl text-gray-400 lg:mx-auto">
                Seamlessly integrate with your development workflow and infrastructure
              </p>
            </div>

            <div className="mt-20">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                {/* Integration 1 */}
                <div className="glass-card rounded-lg p-8 shadow-lg cyber-border hover:border-purple-500">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="flex items-center justify-center h-12 w-12 rounded-md bg-gradient-to-br from-purple-600 to-blue-500 text-white">
                        <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                          <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
                        </svg>
                      </div>
                    </div>
                    <div className="ml-4">
                      <h3 className="text-lg font-medium text-white">GitHub Integration</h3>
                    </div>
                  </div>
                  <p className="mt-4 text-gray-400">
                    Connect directly to your GitHub repositories for automated security testing in your existing workflow.
                  </p>
                  <div className="mt-6">
                    <a href="#" className="text-purple-400 hover:text-purple-300 font-medium">Learn more <span aria-hidden="true">&rarr;</span></a>
                  </div>
                </div>

                {/* Integration 2 */}
                <div className="glass-card rounded-lg p-8 shadow-lg cyber-border hover:border-blue-500">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="flex items-center justify-center h-12 w-12 rounded-md bg-gradient-to-br from-purple-600 to-blue-500 text-white">
                        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                      </div>
                    </div>
                    <div className="ml-4">
                      <h3 className="text-lg font-medium text-white">API Access</h3>
                    </div>
                  </div>
                  <p className="mt-4 text-gray-400">
                    Integrate security testing into your CI/CD pipeline with our comprehensive REST API.
                  </p>
                  <div className="mt-6">
                    <a href="#" className="text-blue-400 hover:text-blue-300 font-medium">Learn more <span aria-hidden="true">&rarr;</span></a>
                  </div>
                </div>

                {/* Integration 3 */}
                <div className="glass-card rounded-lg p-8 shadow-lg cyber-border hover:border-green-500">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="flex items-center justify-center h-12 w-12 rounded-md bg-gradient-to-br from-purple-600 to-blue-500 text-white">
                        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
                        </svg>
                      </div>
                    </div>
                    <div className="ml-4">
                      <h3 className="text-lg font-medium text-white">On-Premises Deployment</h3>
                    </div>
                  </div>
                  <p className="mt-4 text-gray-400">
                    Keep all data within your infrastructure with our self-hosted deployment option.
                  </p>
                  <div className="mt-6">
                    <a href="#" className="text-green-400 hover:text-green-300 font-medium">Learn more <span aria-hidden="true">&rarr;</span></a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Importance Section */}
        <div id="importance" className="py-16 bg-dark-700 bg-gradient-to-b from-purple-500/30 to-transparent sm:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="lg:text-center">
              <h2 className="text-base text-primary-500 font-semibold tracking-wide uppercase">Why It Matters</h2>
              <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-white sm:text-4xl">
                The Business Case for AI Security
              </p>
              <p className="mt-4 max-w-2xl text-xl text-gray-400 lg:mx-auto">
                Protecting your AI systems is no longer optional - it's essential
              </p>
            </div>

            <div className="mt-20">
              <div className="space-y-12">
                <div className="flex flex-col lg:grid lg:grid-cols-12 lg:gap-8 lg:items-center">
                  <div className="lg:col-span-7">
                    <div className="relative mx-auto rounded-xl shadow-xl overflow-hidden feature-card">
                      <div className="aspect-w-16 aspect-h-9 bg-dark-700">
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="text-center p-8">
                            <svg className="w-20 h-20 mx-auto text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                            </svg>
                            <h3 className="mt-4 text-xl font-bold text-white">Security Breaches Are Costly</h3>
                            <p className="mt-2 text-gray-400">Prevent financial and reputational damage</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="mt-6 lg:mt-0 lg:col-span-5">
                    <h3 className="text-2xl font-bold text-white">Financial & Reputational Impact</h3>
                    <p className="mt-3 text-lg text-gray-400">
                      Security breaches in AI systems can lead to significant financial losses and damage to your organization's reputation. A single vulnerability can compromise sensitive data and erode customer trust.
                    </p>
                    <div className="mt-6">
                      <div className="flex">
                        <div className="flex-shrink-0">
                          <svg className="h-5 w-5 text-purple-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <div className="ml-3">
                          <p className="text-base text-gray-400">
                            The average cost of a data breach is $4.45 million according to IBM's 2023 report
                          </p>
                        </div>
                      </div>
                      <div className="flex mt-4">
                        <div className="flex-shrink-0">
                          <svg className="h-5 w-5 text-purple-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <div className="ml-3">
                          <p className="text-base text-gray-400">
                            60% of small businesses close within 6 months of a cyber attack
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col-reverse lg:grid lg:grid-cols-12 lg:gap-8 lg:items-center">
                  <div className="mt-6 lg:mt-0 lg:col-span-5">
                    <h3 className="text-2xl font-bold text-white">Regulatory Compliance</h3>
                    <p className="mt-3 text-lg text-gray-400">
                      With increasing regulations around AI systems (EU AI Act, NIST AI RMF, etc.), security testing is becoming a legal requirement, not just a best practice.
                    </p>
                    <div className="mt-6">
                      <div className="flex">
                        <div className="flex-shrink-0">
                          <svg className="h-5 w-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <div className="ml-3">
                          <p className="text-base text-gray-400">
                            The EU AI Act imposes fines up to 7% of global turnover for non-compliance
                          </p>
                        </div>
                      </div>
                      <div className="flex mt-4">
                        <div className="flex-shrink-0">
                          <svg className="h-5 w-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <div className="ml-3">
                          <p className="text-base text-gray-400">
                            NIST AI Risk Management Framework provides guidelines for secure AI development
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="lg:col-span-7">
                    <div className="relative mx-auto rounded-xl shadow-xl overflow-hidden feature-card">
                      <div className="aspect-w-16 aspect-h-9 bg-dark-700">
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="text-center p-8">
                            <svg className="w-20 h-20 mx-auto text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                            </svg>
                            <h3 className="mt-4 text-xl font-bold text-white">Regulatory Compliance</h3>
                            <p className="mt-2 text-gray-400">Meet legal requirements for AI systems</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col lg:grid lg:grid-cols-12 lg:gap-8 lg:items-center">
                  <div className="lg:col-span-7">
                    <div className="relative mx-auto rounded-xl shadow-xl overflow-hidden feature-card">
                      <div className="aspect-w-16 aspect-h-9 bg-dark-700">
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="text-center p-8">
                            <svg className="w-20 h-20 mx-auto text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                            <h3 className="mt-4 text-xl font-bold text-white">Customer Trust</h3>
                            <p className="mt-2 text-gray-400">Build confidence in your AI solutions</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="mt-6 lg:mt-0 lg:col-span-5">
                    <h3 className="text-2xl font-bold text-white">Building Customer Trust</h3>
                    <p className="mt-3 text-lg text-gray-400">
                      Security testing demonstrates your commitment to responsible AI development, building trust with customers and stakeholders.
                    </p>
                    <div className="mt-6">
                      <div className="flex">
                        <div className="flex-shrink-0">
                          <svg className="h-5 w-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <div className="ml-3">
                          <p className="text-base text-gray-400">
                            83% of customers will stop using a service after a data breach
                          </p>
                        </div>
                      </div>
                      <div className="flex mt-4">
                        <div className="flex-shrink-0">
                          <svg className="h-5 w-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <div className="ml-3">
                          <p className="text-base text-gray-400">
                            Companies with strong security practices see 23% higher customer retention
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="bg-gradient-to-r from-purple-900 to-blue-900">
          <div className="max-w-2xl mx-auto text-center py-16 px-4 sm:py-20 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-extrabold text-white sm:text-4xl">
              <span className="block">Ready to secure your AI agents?</span>
              <span className="block">Start testing today.</span>
            </h2>
            <p className="mt-4 text-lg leading-6 text-purple-200">
              Join enterprise AI teams who trust Aginiti for their security testing needs.
            </p>
            <a href="/book-a-demo" className="mt-8 w-full inline-flex items-center justify-center px-5 py-3 border border-transparent text-base font-medium rounded-md text-purple-900 bg-white hover:bg-purple-50 sm:w-auto transition-all transform hover:scale-105 glow">
              Experience the Platform
              <svg className="ml-2 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </a>
          </div>
        </div>

        {/* Footer */}
        {/* <footer className="bg-dark-800">
          <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              <div className="col-span-2">
                <h3 className="text-sm font-semibold text-purple-400 tracking-wider uppercase">About Aginiti</h3>
                <p className="mt-4 text-base text-gray-300">
                  The most comprehensive security testing tool for AI Agents, covering all OWASP Top 10 vulnerabilities with detailed reporting.
                </p>
                <div className="mt-4 flex space-x-6">
                  <a href="#" className="text-gray-400 hover:text-purple-500">
                    <span className="sr-only">GitHub</span>
                    <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                      <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
                    </svg>
                  </a>
                  <a href="#" className="text-gray-400 hover:text-purple-500">
                    <span className="sr-only">Twitter</span>
                    <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
                    </svg>
                  </a>
                  <a href="#" className="text-gray-400 hover:text-purple-500">
                    <span className="sr-only">LinkedIn</span>
                    <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                    </svg>
                  </a>
                </div>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-400 tracking-wider uppercase ">Product</h3>
                <ul className="mt-4 space-y-4">
                  <li>
                    <a href="#features" className="text-base text-gray-300 hover:text-white animated-underline">Features</a>
                  </li>
                  <li>
                    <a href="https://owasp.org/www-project-top-10-for-large-language-model-applications/" className="text-base text-gray-300 hover:text-white animated-underline">OWASP Coverage</a>
                  </li>
                  <li>
                    <a href="#" className="text-base text-gray-300 hover:text-white animated-underline">Documentation</a>
                  </li>
                  <li>
                    <a href="#" className="text-base text-gray-300 hover:text-white animated-underline">Releases</a>
                  </li>
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-400 tracking-wider uppercase">Company</h3>
                <ul className="mt-4 space-y-4">
                  <li>
                    <a href="/about" className="text-base text-gray-300 hover:text-white animated-underline">About</a>
                  </li>
                  <li>
                    <a href="#" className="text-base text-gray-300 hover:text-white animated-underline">Blog</a>
                  </li>
                  <li>
                    <a href="#" className="text-base text-gray-300 hover:text-white animated-underline">Careers</a>
                  </li>
                  <li>
                    <a href="/contact" className="text-base text-gray-300 hover:text-white animated-underline">Contact</a>
                  </li>
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-400 tracking-wider uppercase">Legal</h3>
                <ul className="mt-4 space-y-4">
                  <li>
                    <a href="#" className="text-base text-gray-300 hover:text-white animated-underline">Privacy</a>
                  </li>
                  <li>
                    <a href="#" className="text-base text-gray-300 hover:text-white animated-underline">Terms</a>
                  </li>
                  <li>
                    <a href="#" className="text-base text-gray-300 hover:text-white animated-underline">Cookie Policy</a>
                  </li>
                </ul>
              </div>
            </div>
            <div className="mt-12 border-t border-gray-700 pt-8">
              <p className="text-base text-gray-400 text-center">
                &copy; 2023 Aginiti. All rights reserved.
              </p>
            </div>
          </div>
        </footer> */}
      </div>
    </>
  );
}
