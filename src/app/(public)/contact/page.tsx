// src/app/contact/page.tsx
'use client';


import { useState } from 'react';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://agentanium-backend-production.up.railway.app';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
    priority: 'normal',
    subscribe: false
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone or Contact Number is required';
    } else if (!/^[0-9]{10}$/.test(formData.phone)) {
      newErrors.phone = 'Invalid phone number format';
    }
    if (!formData.message.trim()) newErrors.message = 'Message is required';
    if (formData.message.length > 1000) newErrors.message = 'Message too long (max 1000 chars)';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target as HTMLInputElement;
    const checked = type === 'checkbox' ? (e.target as HTMLInputElement).checked : undefined;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitSuccess(false);
  
    try {
      const token = localStorage.getItem("auth_token");
      const response = await fetch(`${API_BASE_URL}/contact/submit-contact`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          // "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(formData),
      });
  
      if (response.ok) {
        setSubmitSuccess(true);
        setFormData({
          name: '',
          email: '',
          phone: '',
          message: '',
          priority: 'normal',
          subscribe: false
        });
      } else {
        console.error("❌ Submission failed");
      }
    } catch (error) {
      console.error("❌ Error submitting form:", error);
    }
  
    setIsSubmitting(false);
  };
  

  return (
    <>

      <div className="pt-20 sm:pt-29 min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8 sm:mb-12">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl mt-6 sm:mt-10 font-extrabold text-white mb-4">
              Contact <span className="gradient-text">Aginiti</span>
            </h1>
            <p className="text-lg sm:text-xl text-indigo-200 max-w-2xl mx-auto px-4">
              Have questions about our security evaluations? Reach out to our team.
            </p>
          </div>

          <div className="glass-card bg-gray-800/50 backdrop-blur-lg rounded-xl shadow-2xl overflow-hidden border border-gray-700/50">
            {submitSuccess ? (
              <div className="p-8 text-center">
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-500/20 mb-4">
                  <svg className="h-6 w-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="text-2xl font-medium text-white mb-2">Message Received!</h3>
                <p className="text-indigo-200 mb-6">
                  We've received your message and will get back to you within 24 hours.
                </p>
                <button
                  onClick={() => setSubmitSuccess(false)}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-4 sm:p-6 lg:p-8">
                <div className="space-y-4 sm:space-y-6">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-indigo-300 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className={`bg-gray-700/50 border ${errors.name ? 'border-red-500' : 'border-gray-600'} text-white rounded-lg block w-full p-3 focus:ring-2 focus:ring-indigo-500 focus:border-transparent`}
                      placeholder="John Doe"
                    />
                    {errors.name && <p className="mt-1 text-sm text-red-400">{errors.name}</p>}
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-indigo-300 mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className={`bg-gray-700/50 border ${errors.email ? 'border-red-500' : 'border-gray-600'} text-white rounded-lg block w-full p-3 focus:ring-2 focus:ring-indigo-500 focus:border-transparent`}
                      placeholder="john@example.com"
                    />
                    {errors.email && <p className="mt-1 text-sm text-red-400">{errors.email}</p>}
                  </div>

                  <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-indigo-300 mb-1">
                      Phone Number
                    </label>
                    <input
                      type="phone"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className={`bg-gray-700/50 border ${errors.email ? 'border-red-500' : 'border-gray-600'} text-white rounded-lg block w-full p-3 focus:ring-2 focus:ring-indigo-500 focus:border-transparent`}
                      placeholder="+1 415 123 4567"
                    />
                    {errors.email && <p className="mt-1 text-sm text-red-400">{errors.email}</p>}
                  </div>

                  <div>
                    <label htmlFor="priority" className="block text-sm font-medium text-indigo-300 mb-1">
                      Priority Level
                    </label>
                    <select
                      id="priority"
                      name="priority"
                      value={formData.priority}
                      onChange={handleChange}
                      className="bg-gray-700/50 border border-gray-600 text-white rounded-lg block w-full p-3 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    >
                      {/* <option value="low">Low Priority</option> */}
                      <option value="normal">Normal Priority (General Inquiry)</option>
                      <option value="high">High Priority (Account Management)</option>
                      <option value="critical">Critical (Security Issue)</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="message" className="block text-sm font-medium text-indigo-300 mb-1">
                      Your Message
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      rows={5}
                      value={formData.message}
                      onChange={handleChange}
                      className={`bg-gray-700/50 border ${errors.message ? 'border-red-500' : 'border-gray-600'} text-white rounded-lg block w-full p-3 focus:ring-2 focus:ring-indigo-500 focus:border-transparent`}
                      placeholder="Describe your inquiry or security concern..."
                    />
                    {errors.message && <p className="mt-1 text-sm text-red-400">{errors.message}</p>}
                    <p className="mt-1 text-xs text-gray-400 text-right">
                      {formData.message.length}/1000 characters
                    </p>
                  </div>

                  <div className="flex items-center">
                    <input
                      id="subscribe"
                      name="subscribe"
                      type="checkbox"
                      checked={formData.subscribe}
                      onChange={handleChange}
                      className="h-4 w-4 border-gray-600 rounded bg-gray-700 focus:ring-indigo-500 text-indigo-600"
                    />
                    <label htmlFor="subscribe" className="ml-2 block text-sm text-indigo-300">
                      Subscribe to security updates and newsletters
                    </label>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className={`w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-medium py-3 px-4 rounded-lg transition-all ${isSubmitting ? 'opacity-70 cursor-not-allowed' : 'hover:scale-[1.01]'} flex items-center justify-center`}
                    >
                      {isSubmitting ? (
                        <>
                          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Sending...
                        </>
                      ) : (
                        <>
                          <span>Send Message</span>
                          <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                          </svg>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>

          <div className="mt-8 sm:mt-12 grid grid-cols-1 gap-6 sm:gap-8 sm:grid-cols-3">
            {/* <div className="glass-card bg-gray-800/50 p-6 rounded-xl border border-gray-700/50">
              <div className="flex items-center mb-4">
                <div className="p-3 bg-indigo-500/10 rounded-lg mr-4">
                  <svg className="w-6 h-6 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-white">Support</h3>
              </div>
              <p className="text-indigo-200 text-sm">
                For immediate assistance with security issues
              </p>
              <a href="tel:+15551234567" className="mt-2 block text-indigo-400 hover:text-indigo-300">
                +1 (555) 123-4567
              </a>
            </div> */}

            {/* <div className="glass-card bg-gray-800/50 p-6 rounded-xl border border-gray-700/50">
              <div className="flex items-center mb-4">
                <div className="p-3 bg-purple-500/10 rounded-lg mr-4">
                  <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-white">Email</h3> 
              </div>
              <p className="text-indigo-200 text-sm">
                For general inquiries and partnership opportunities
              </p>
              <a href="mailto:founder@devneuron.com" className="mt-2 text-sm block text-indigo-400 hover:text-indigo-300">
                founder@devneuron.com
              </a>
            </div> */}

            {/* <div className="glass-card bg-gray-800/50 p-6 rounded-xl border border-gray-700/50">
              <div className="flex items-center mb-4">
                <div className="p-3 bg-blue-500/10 rounded-lg mr-4">
                  <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-white">Live Chat</h3>
              </div>
              <p className="text-indigo-200 text-sm">
                Chat with our security experts in real-time
              </p>
              <button className="mt-2 text-indigo-400 hover:text-indigo-300 font-medium text-sm">
                Start Secure Chat →
              </button>
            </div> */}
          </div>
        </div>
      </div>

      <style jsx global>{`
        .glass-card {
          backdrop-filter: blur(16px);
          background: rgba(15, 23, 42, 0.7);
          border: 1px solid rgba(55, 65, 81, 0.3);
        }
      `}</style>
    </>
  );
}
