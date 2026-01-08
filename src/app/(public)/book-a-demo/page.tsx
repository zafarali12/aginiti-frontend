'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://agentanium-backend-production.up.railway.app';

export default function ContactPage() {
  const [currentRoleIndex, setCurrentRoleIndex] = useState(0);
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    role: '',
    needs: '',
    preferredContactMethod: 'email',
    phone: '',
    contactNumber: '' // Added contact number field
  });
  const [status, setStatus] = useState({ success: '', error: '', loading: false });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const roles = ["Enterprise Security Teams", "AI Researchers", "DevOps Teams", "CTOs", "Compliance Officers"];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentRoleIndex((prev) => (prev + 1) % roles.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitSuccess(false);
    setStatus({ success: '', error: '', loading: true });

    try {
      const token = localStorage.getItem("auth_token");
      const res = await fetch(`${API_BASE_URL}/contact/submit-demo`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Failed to submit demo request');

      setStatus({ success: 'Demo request sent successfully!', error: '', loading: false });
      setSubmitSuccess(true);
    } catch (err) {
      setStatus({
        success: '',
        error: err instanceof Error ? err.message : 'Something went wrong.',
        loading: false,
      });
    }
    setIsSubmitting(false);
  };

  const isSubmitDisabled = !formData.name || !formData.email || !formData.company || formData.needs.length < 20;

  return (
    <div className="min-h-screen dark">
      <style jsx global>{`
        .input-field {
          background-color: #000000 !important;
          color: #ffffff !important;
          border: 1px solid #4f46e5;
        }
        
        .input-field::placeholder {
          color: #a1a1aa !important;
        }
        
        .input-field:focus {
          outline: none;
          border-color: #818cf8;
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.3);
        }
        
        .glass-card {
          background: rgba(15, 15, 15, 0.7);
          backdrop-filter: blur(10px);
        }
        
        .gradient-text {
          background: linear-gradient(90deg, #8b5cf6, #ec4899);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
      `}</style>

      {/* Hero Section */}
      <div className="bg-gradient-to-br from-gray-900 to-indigo-900 pt-32 pb-24 text-center px-4">
        <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">Let's Talk About <span className="gradient-text">Your Needs</span></h1>
        <p className="text-xl text-indigo-200 max-w-2xl mx-auto">Share your details and we'll reach out to schedule a personalized demo.</p>

        {/* AI Recommendation Badge */}
        <div className="mt-8 inline-flex items-center bg-black/30 backdrop-blur-sm border border-indigo-400/30 rounded-full px-4 py-2 animate-pulse">
          <span className="relative flex h-3 w-3 mr-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-purple-500"></span>
          </span>
          <span className="text-sm font-medium text-indigo-100">AI Suggested: <span id="demo-recommendation">{roles[currentRoleIndex]}</span></span>
        </div>
      </div>

      {/* Contact Form */}
      <div className="max-w-4xl mx-auto p-6">
        <div className="glass-card rounded-xl overflow-hidden border border-gray-700/50 hover:border-gray-600/50 transition-colors">
          {submitSuccess ? (
            <div className="p-8 text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-500/20 mb-4">
                <svg className="h-6 w-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Thank You!</h3>
              <p className="text-indigo-200 mb-6">We've received your information. Our team will contact you within 24 hours to schedule your personalized demo.</p>
              <button
                onClick={() => setSubmitSuccess(false)}
                className="inline-flex items-center px-6 py-3 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 transition-colors hover:scale-[1.02]"
              >
                Submit Another Request
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="p-8">
              <div className="grid md:grid-cols-2 gap-6 mb-8">
                {/* Left Column */}
                <div className="space-y-6">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-indigo-300 mb-1">Full Name *</label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className="input-field w-full px-4 py-3 rounded-lg text-white placeholder-gray-500 focus:placeholder-gray-400"
                      placeholder="John Smith"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-indigo-300 mb-1">Work Email *</label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="input-field w-full px-4 py-3 rounded-lg text-white placeholder-gray-500 focus:placeholder-gray-400"
                      placeholder="john@company.com"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="company" className="block text-sm font-medium text-indigo-300 mb-1">Company *</label>
                    <input
                      type="text"
                      id="company"
                      name="company"
                      value={formData.company}
                      onChange={handleChange}
                      className="input-field w-full px-4 py-3 rounded-lg text-white placeholder-gray-500 focus:placeholder-gray-400"
                      placeholder="Acme Inc."
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="contactNumber" className="block text-sm font-medium text-indigo-300 mb-1">Contact Number</label>
                    <input
                      type="tel"
                      id="contactNumber"
                      name="contactNumber"
                      value={formData.contactNumber}
                      onChange={handleChange}
                      className="input-field w-full px-4 py-3 rounded-lg text-white placeholder-gray-500 focus:placeholder-gray-400"
                      placeholder="+1 (123) 456-7890"
                    />
                  </div>
                </div>

                {/* Right Column */}
                <div className="space-y-6">
                  <div>
                    <label htmlFor="role" className="block text-sm font-medium text-indigo-300 mb-1">Your Role</label>
                    <input
                      type="text"
                      id="role"
                      name="role"
                      value={formData.role}
                      onChange={handleChange}
                      className="input-field w-full px-4 py-3 rounded-lg text-white placeholder-gray-500 focus:placeholder-gray-400"
                      placeholder="e.g., Security Engineer, CTO, etc."
                    />
                  </div>

                  <div>
                    <label htmlFor="needs" className="block text-sm font-medium text-indigo-300 mb-1">What are you looking to solve? *</label>
                    <textarea
                      id="needs"
                      name="needs"
                      value={formData.needs}
                      onChange={handleChange}
                      rows={5}
                      className="input-field w-full px-4 py-3 rounded-lg text-white placeholder-gray-500 focus:placeholder-gray-400"
                      placeholder="Tell us about your security challenges, AI implementation, or specific needs..."
                      required
                    ></textarea>
                    <p className="text-xs text-gray-500 mt-1">Minimum 20 characters</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-indigo-300 mb-3">Preferred Contact Method</label>
                    <div className="flex space-x-4">
                      <div className="flex items-center">
                        <input
                          type="radio"
                          id="contact-email"
                          name="preferredContactMethod"
                          value="email"
                          checked={formData.preferredContactMethod === 'email'}
                          onChange={handleChange}
                          className="sr-only radio-btn"
                        />
                        <label htmlFor="contact-email" className={`radio-label flex items-center px-4 py-2 border rounded-lg cursor-pointer transition-colors ${formData.preferredContactMethod === 'email' ? 'border-indigo-500 bg-indigo-900/20' : 'border-gray-700'}`}>
                          <svg className="w-5 h-5 mr-2 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                          </svg>
                          <span className="text-white">Email</span>
                        </label>
                      </div>
                      <div className="flex items-center">
                        <input
                          type="radio"
                          id="contact-phone"
                          name="preferredContactMethod"
                          value="phone"
                          checked={formData.preferredContactMethod === 'phone'}
                          onChange={handleChange}
                          className="sr-only radio-btn"
                        />
                        <label htmlFor="contact-phone" className={`radio-label flex items-center px-4 py-2 border rounded-lg cursor-pointer transition-colors ${formData.preferredContactMethod === 'phone' ? 'border-indigo-500 bg-indigo-900/20' : 'border-gray-700'}`}>
                          <svg className="w-5 h-5 mr-2 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path>
                          </svg>
                          <span className="text-white">Phone</span>
                        </label>
                      </div>
                    </div>

                    {/* Selection indicator text */}
                    <p className="text-sm text-indigo-300 mt-2">
                      {formData.preferredContactMethod === 'email' ?
                        "✓ You've selected to be contacted via Email" :
                        formData.preferredContactMethod === 'phone' ?
                          "✓ You've selected to be contacted via Phone" :
                          "Please select your preferred contact method"}
                    </p>
                  </div>

                  {/* {formData.preferredContactMethod === 'phone' && (
                    <div>
                      <label htmlFor="phone" className="block text-sm font-medium text-indigo-300 mb-1">Best number to reach you at:</label>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        className="input-field w-full px-4 py-3 rounded-lg text-white placeholder-gray-500 focus:placeholder-gray-400"
                        placeholder="+1 (123) 456-7890"
                      />
                    </div>
                  )} */}
                </div>
              </div>

              {/* AI Assistant Preview */}
              <div className="glass-card p-4 rounded-lg flex items-start mb-8 transition-all hover:bg-gray-800/50 border border-gray-700/50 hover:border-gray-600/50">
                <div className="bg-indigo-600 p-2 rounded-full mr-3">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                  </svg>
                </div>
                <div>
                  <p className="text-sm text-white font-medium">Our Team will analyze your input and:</p>
                  <ul className="text-xs text-indigo-300 mt-1 list-disc list-inside">
                  <li>Arrange optimal meeting times based on your timezone within 24 hours</li>
                    <li>Customize the demo content specifically for you</li>
                    <li>Prepare relevant case studies and examples</li>
                    <li>Match you with the right specialist on our team</li>
                  </ul>
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center text-xs text-indigo-300">
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  <span>All data is encrypted and secure</span>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitDisabled || isSubmitting}
                  className={`px-8 py-3 rounded-lg font-medium text-white transition-all hover:scale-[1.02] ${isSubmitDisabled ? 'bg-gray-700 cursor-not-allowed border border-gray-600' : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 border border-indigo-500/30 hover:border-indigo-400/50'
                    } ${isSubmitting ? 'opacity-80' : ''}`}
                >
                  {isSubmitting ? (
                    <span className="flex items-center">
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Processing...
                    </span>
                  ) : (
                    "Submit & Get Contacted"
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* How It Works Section */}
      <div className="max-w-7xl mb-12 mx-auto py-16 px-4">
        <h2 className="text-3xl font-bold text-center text-white mb-12">How Our <span className="gradient-text">Personalized Demo</span> Works</h2>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="glass-card p-6 rounded-xl border border-gray-700/50 hover:border-indigo-500/30 transition-colors">
            <div className="bg-purple-600/70 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
              <span className="text-2xl">1</span>
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Share Your Details</h3>
            <p className="text-indigo-200">Tell us about your challenges and what you're looking to solve.</p>
          </div>

          <div className="glass-card p-6 rounded-xl border border-gray-700/50 hover:border-indigo-500/30 transition-colors">
            <div className="bg-purple-600/70 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
              <span className="text-2xl">2</span>
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">We Contact You</h3>
            <p className="text-indigo-200">Our specialist will reach out within 24 hours to understand your needs.</p>
          </div>

          <div className="glass-card p-6 rounded-xl border border-gray-700/50 hover:border-indigo-500/30 transition-colors">
            <div className="bg-purple-600/70 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
              <span className="text-2xl">3</span>
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Custom Demo</h3>
            <p className="text-indigo-200">We schedule a tailored demo that addresses your specific requirements.</p>
          </div>
        </div>
      </div>
    </div>
  );
}