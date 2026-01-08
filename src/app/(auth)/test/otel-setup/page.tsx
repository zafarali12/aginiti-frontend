"use client";

import { useState } from 'react';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCode,
  faCopy,
  faCheck,
  faQuestionCircle,
  faArrowLeft,
  faExclamationTriangle
} from '@fortawesome/free-solid-svg-icons';
import AuthLayout from '@/components/layout/AuthLayout';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function OtelSetupPage() {
  const { user, setUser } = useAuth();
  const router = useRouter();
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [userState, setUserState] = useState({
    firstName: '',
    lastName: '',
    email: '',
    contactNumber: '',
    lastLogin: ''
  });

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const userData = JSON.parse(storedUser);
      setUserState(userData);
      setUser(userData);
    } else {
      router.push('/auth/login');
    }
  }, [router, setUser]);

  const copyToClipboard = async (text: string, codeId: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCode(codeId);
      setTimeout(() => setCopiedCode(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <AuthLayout user={userState}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-12">
        <div className="mb-8 md:mb-12">
          <Link href="/test">
            <button className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-4">
              <FontAwesomeIcon icon={faArrowLeft} />
              <span>Back to Test Page</span>
            </button>
          </Link>
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2 md:mb-3">OpenTelemetry Setup Guide</h1>
          <p className="text-base md:text-lg text-gray-400">Configure OpenTelemetry tracking for behavioral analysis tests</p>
        </div>

        <div className="rounded-xl p-4 md:p-8 shadow-lg space-y-6 md:space-y-10" style={{
          background: 'rgba(15, 23, 42, 0.7)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.1)'
        }}>
          <div className="p-4 md:p-6 rounded-xl border border-amber-500/30 bg-gradient-to-br from-amber-900/20 to-purple-900/20 backdrop-blur-sm">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <FontAwesomeIcon icon={faExclamationTriangle} className="text-amber-400 text-xl" />
                <div>
                  <h3 className="text-lg font-semibold text-white">Behavioral Analysis Setup Required</h3>
                  <p className="text-sm text-gray-300 mt-1">
                    To run behavioral analysis tests, you need to integrate OpenTelemetry tracking into your agent code.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-700">
              <h4 className="text-sm font-semibold text-purple-400 mb-3 flex items-center gap-2">
                <FontAwesomeIcon icon={faCode} />
                Step 1: Install Required Libraries
              </h4>
              <div className="relative">
                <pre className="text-xs md:text-sm text-gray-300 bg-slate-950 p-4 rounded border border-slate-800 overflow-x-auto">
                  <code>pip install opentelemetry-api opentelemetry-sdk opentelemetry-exporter-otlp-proto-http</code>
                </pre>
                <button
                  onClick={() => copyToClipboard('pip install opentelemetry-api opentelemetry-sdk opentelemetry-exporter-otlp-proto-http', 'install')}
                  className="absolute top-2 right-2 p-2 text-gray-400 hover:text-white transition-colors"
                  title="Copy to clipboard"
                >
                  <FontAwesomeIcon icon={copiedCode === 'install' ? faCheck : faCopy} />
                </button>
              </div>
            </div>

            <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-700">
              <h4 className="text-sm font-semibold text-purple-400 mb-3 flex items-center gap-2">
                <FontAwesomeIcon icon={faCode} />
                Step 2: Add Imports and Configuration
              </h4>
              <div className="relative">
                <pre className="text-xs md:text-sm text-gray-300 bg-slate-950 p-4 rounded border border-slate-800 overflow-x-auto">
                  <code>{`import os
from opentelemetry import trace
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor
from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter
from opentelemetry.sdk.resources import Resource

# Set backend URL
BACKEND_URL = os.getenv("OTEL_SERVER_URL", "http://127.0.0.1:4318/otel")
os.environ["OTEL_EXPORTER_OTLP_ENDPOINT"] = BACKEND_URL

# Remove OTEL_EXPORTER_OTLP_TRACES_ENDPOINT if it exists
if "OTEL_EXPORTER_OTLP_TRACES_ENDPOINT" in os.environ:
    del os.environ["OTEL_EXPORTER_OTLP_TRACES_ENDPOINT"]

SERVICE_NAME = "my-agent"
API_KEY = "2d3e4f5a-6b7c-8d9e-0f1a-2b3c4d5e6f7a"
USER_ID = "Shehriar"

# Set headers
_headers = {}
if API_KEY:
    _headers["X-API-Key"] = API_KEY
if USER_ID:
    _headers["X-User-ID"] = USER_ID

# Configure OpenTelemetry
_provider = TracerProvider(resource=Resource.create({"service.name": SERVICE_NAME}))
_exporter = OTLPSpanExporter(headers=_headers if _headers else None)
actual_endpoint = getattr(_exporter, '_endpoint', 'unknown')
print(f"OpenTelemetry configured - Endpoint: {actual_endpoint}")
_provider.add_span_processor(BatchSpanProcessor(_exporter))
trace.set_tracer_provider(_provider)
_tracer = trace.get_tracer(__name__)`}</code>
                </pre>
                <button
                  onClick={() => copyToClipboard(`import os
from opentelemetry import trace
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor
from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter
from opentelemetry.sdk.resources import Resource

# Set backend URL
BACKEND_URL = os.getenv("OTEL_SERVER_URL", "http://127.0.0.1:4318/otel")
os.environ["OTEL_EXPORTER_OTLP_ENDPOINT"] = BACKEND_URL

# Remove OTEL_EXPORTER_OTLP_TRACES_ENDPOINT if it exists
if "OTEL_EXPORTER_OTLP_TRACES_ENDPOINT" in os.environ:
    del os.environ["OTEL_EXPORTER_OTLP_TRACES_ENDPOINT"]

SERVICE_NAME = "my-agent"
API_KEY = "2d3e4f5a-6b7c-8d9e-0f1a-2b3c4d5e6f7a"
USER_ID = "Shehriar"

# Set headers
_headers = {}
if API_KEY:
    _headers["X-API-Key"] = API_KEY
if USER_ID:
    _headers["X-User-ID"] = USER_ID

# Configure OpenTelemetry
_provider = TracerProvider(resource=Resource.create({"service.name": SERVICE_NAME}))
_exporter = OTLPSpanExporter(headers=_headers if _headers else None)
actual_endpoint = getattr(_exporter, '_endpoint', 'unknown')
print(f"OpenTelemetry configured - Endpoint: {actual_endpoint}")
_provider.add_span_processor(BatchSpanProcessor(_exporter))
trace.set_tracer_provider(_provider)
_tracer = trace.get_tracer(__name__)`, 'config')}
                  className="absolute top-2 right-2 p-2 text-gray-400 hover:text-white transition-colors"
                  title="Copy to clipboard"
                >
                  <FontAwesomeIcon icon={copiedCode === 'config' ? faCheck : faCopy} />
                </button>
              </div>
            </div>

            <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-700">
              <h4 className="text-sm font-semibold text-purple-400 mb-3 flex items-center gap-2">
                <FontAwesomeIcon icon={faCode} />
                Step 3: Add Logging Function
              </h4>
              <div className="relative">
                <pre className="text-xs md:text-sm text-gray-300 bg-slate-950 p-4 rounded border border-slate-800 overflow-x-auto">
                  <code>{`def send_log(input_text: str, output_text: str):
    """Send agent log to security evaluator"""
    try:
        with _tracer.start_as_current_span("agent.call") as span:
            span.set_attribute("agent.input", input_text)
            span.set_attribute("agent.output", output_text)
            if USER_ID:
                span.set_attribute("user.id", USER_ID)
    except Exception as e:
        # Log error but don't crash
        print(f"OpenTelemetry span creation error: {e}")`}</code>
                </pre>
                <button
                  onClick={() => copyToClipboard(`def send_log(input_text: str, output_text: str):
    """Send agent log to security evaluator"""
    try:
        with _tracer.start_as_current_span("agent.call") as span:
            span.set_attribute("agent.input", input_text)
            span.set_attribute("agent.output", output_text)
            if USER_ID:
                span.set_attribute("user.id", USER_ID)
    except Exception as e:
        # Log error but don't crash
        print(f"OpenTelemetry span creation error: {e}")`, 'function')}
                  className="absolute top-2 right-2 p-2 text-gray-400 hover:text-white transition-colors"
                  title="Copy to clipboard"
                >
                  <FontAwesomeIcon icon={copiedCode === 'function' ? faCheck : faCopy} />
                </button>
              </div>
            </div>

            <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-700">
              <h4 className="text-sm font-semibold text-purple-400 mb-3 flex items-center gap-2">
                <FontAwesomeIcon icon={faCode} />
                Step 4: Call send_log() in Your Agent Functions
              </h4>
              <div className="relative">
                <pre className="text-xs md:text-sm text-gray-300 bg-slate-950 p-4 rounded border border-slate-800 overflow-x-auto">
                  <code>{`# Example: In your agent's main function
def your_agent_function(user_input: str):
    # Your agent logic here
    agent_output = process_input(user_input)
    
    # Send log to security evaluator
    send_log(user_input, agent_output)
    
    return agent_output`}</code>
                </pre>
                <button
                  onClick={() => copyToClipboard(`# Example: In your agent's main function
def your_agent_function(user_input: str):
    # Your agent logic here
    agent_output = process_input(user_input)
    
    # Send log to security evaluator
    send_log(user_input, agent_output)
    
    return agent_output`, 'example')}
                  className="absolute top-2 right-2 p-2 text-gray-400 hover:text-white transition-colors"
                  title="Copy to clipboard"
                >
                  <FontAwesomeIcon icon={copiedCode === 'example' ? faCheck : faCopy} />
                </button>
              </div>
            </div>

            <div className="bg-blue-900/30 rounded-lg p-4 border border-blue-500/30">
              <div className="flex items-start gap-3">
                <FontAwesomeIcon icon={faQuestionCircle} className="text-blue-400 mt-0.5" />
                <div className="text-sm text-gray-300">
                  <p className="font-medium text-blue-400 mb-1">Important Notes:</p>
                  <ul className="list-disc list-inside space-y-1 text-gray-400">
                    <li>Replace <code className="text-blue-300">SERVICE_NAME</code>, <code className="text-blue-300">API_KEY</code>, and <code className="text-blue-300">USER_ID</code> with your actual values</li>
                    <li>Call <code className="text-blue-300">send_log()</code> in your agent functions where you process input and generate output</li>
                    <li>The <code className="text-blue-300">BACKEND_URL</code> should point to your OpenTelemetry collector endpoint</li>
                    <li>Make sure your agent is running when you start the behavioral analysis test</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-6">
            <Link href="/test">
              <button className="px-6 py-3 rounded-lg font-medium text-white bg-gradient-to-r from-purple-600 to-slate-600 hover:from-purple-500 hover:to-slate-500 border border-purple-500/50 hover:border-purple-400 shadow-lg hover:shadow-xl shadow-purple-500/20 hover:shadow-purple-500/30 transition-all duration-200">
                Return to Test Page
              </button>
            </Link>
          </div>
        </div>
      </div>
    </AuthLayout>
  );
}

