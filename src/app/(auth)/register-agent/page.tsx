"use client";

import { useState, useCallback, useEffect } from 'react';

import Link from 'next/link';
import { Inter } from 'next/font/google';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faUpload,
  faFileArchive,
  faFileCode,
  faCheck,
  faTimes,
  faTrash,
  faCalendarAlt,
  faInfoCircle,
  faDatabase,
  faQuestionCircle,
  faExternalLinkAlt,
  faDownload,
  faEdit,
  faCaretDown,
  faCaretUp,
  faKey,
  faPlusCircle,
  faRobot
} from '@fortawesome/free-solid-svg-icons';
import { faGithub } from '@fortawesome/free-brands-svg-icons';
import { useAgents } from '@/context/agentsContext';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import AuthLayout from '@/components/layout/AuthLayout';

const inter = Inter({ subsets: ['latin'] });

interface Version {
  _id: string;
  version_name: string;
  source_type: 'zip' | 'json' | 'other';
  created_at: string;
  file_id: string;
  file_name: string;
}

interface Agent {
  _id: string;
  name: string;
  description: string;
  github_url?: string;
  github_passkey?: string;
  created_at: string;
  versions: Version[];
}


// Move Modal outside to prevent re-creation
const Modal = ({
  title,
  onClose,
  children,
  actionButton
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  actionButton: React.ReactNode;
}) => (
  <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-center justify-center p-4">
    <div className="rounded-xl p-6 md:p-8 w-full max-w-2xl bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 shadow-2xl">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl md:text-2xl font-bold text-white">
          {title}
        </h2>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-white transition-colors p-1 rounded-full hover:bg-gray-700 cursor-pointer"
        >
          <FontAwesomeIcon icon={faTimes} size="lg" />
        </button>
      </div>

      <div className="space-y-6">
        {children}

        <div className="flex justify-end space-x-3 pt-2">
          <button
            onClick={onClose}
            className="cursor-pointer bg-transparent hover:bg-gray-700 text-white px-6 py-3 rounded-lg font-medium transition duration-200 border border-gray-600"
          >
            Cancel
          </button>
          {actionButton}
        </div>
      </div>
    </div>
  </div>
);

export default function AgentsPage() {
  // Use the agents context
  const {
    agents,
    loading,
    error,
    createAgent,
    updateAgent,
    deleteAgent,
    addVersion,
    deleteVersion,
    downloadVersionFile,
  } = useAgents();

  // Use auth context
  const { user } = useAuth();

  // State declarations
  const [isRegistering, setIsRegistering] = useState(false);
  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [isAddingVersion, setIsAddingVersion] = useState<string | null>(null);
  const [agentName, setAgentName] = useState('');
  const [agentDescription, setAgentDescription] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [githubPasskey, setGithubPasskey] = useState('');
  const [githubError, setGithubError] = useState('');
  const [isValidatingGithub, setIsValidatingGithub] = useState(false);
  const [showFileTypeInfo, setShowFileTypeInfo] = useState(false);
  const [expandedAgents, setExpandedAgents] = useState<Record<string, boolean>>({});
  const [versionInputMethod, setVersionInputMethod] = useState<'zip' | 'json' | 'other'>('zip');
  const [versionName, setVersionName] = useState('');
  const [file, setFile] = useState<File | null>(null);

  const validateGithubUrl = useCallback(async () => {
    if (!githubUrl) {
      setGithubError('GitHub URL is required if you want to validate');
      return false;
    }

    try {
      setIsValidatingGithub(true);
      setGithubError('');

      if (!githubUrl.match(/^https:\/\/github\.com\/[^/]+\/[^/]+/)) {
        throw new Error('Invalid GitHub repository URL format');
      }

      // Only validate passkey if provided
      if (githubPasskey && githubPasskey.length < 8) {
        throw new Error('Passkey must be at least 8 characters if provided');
      }

      await new Promise(resolve => setTimeout(resolve, 1000));
      return true;
    } catch (error) {
      setGithubError(error instanceof Error ? error.message : 'Invalid GitHub repository');
      return false;
    } finally {
      setIsValidatingGithub(false);
    }
  }, [githubUrl, githubPasskey]);

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  }, []);

  const registerNewAgent = useCallback(async () => {
    if (!agentName || !agentDescription) {
      console.error('Agent name and description are required');
      return;
    }

    try {
      if (githubUrl) {
        const isValid = await validateGithubUrl();
        if (!isValid) return;
      }

      await createAgent({
        name: agentName,
        description: agentDescription,
        githubUrl: githubUrl,
        githubPasskey: githubPasskey,
      });

      console.log('Agent created successfully');
      setIsRegistering(false);
      resetForm();
    } catch (err) {
      console.error('Failed to create agent');
    }
  }, [agentName, agentDescription, githubUrl, githubPasskey, validateGithubUrl, createAgent]);

  const addVersionToAgent = useCallback(async (agentId: string) => {
    if (!versionName || !file) {
      console.error('Please provide version name and upload a file');
      return;
    }

    try {
      await addVersion(agentId, {
        versionName: versionName,
        sourceType: versionInputMethod,
        file: file,
      });

      console.log('Version added successfully');
      setIsAddingVersion(null);
      resetVersionForm();
    } catch (err) {
      console.error('Failed to add version');
    }
  }, [versionName, file, versionInputMethod, addVersion]);

  const editAgent = useCallback((agentId: string) => {
    const agent = agents.find(a => a._id === agentId);
    if (!agent) return;

    setIsEditing(agentId);
    setAgentName(agent.name);
    setAgentDescription(agent.description);
    setGithubUrl(agent.github_url || '');
    setGithubPasskey(agent.github_passkey || '');
  }, [agents]);

  const saveAgentEdit = useCallback(async (agentId: string) => {
    if (!agentName || !agentDescription) {
      console.error('Agent name and description are required');
      return;
    }

    try {
      if (githubUrl) {
        const isValid = await validateGithubUrl();
        if (!isValid) return;
      }

      await updateAgent(agentId, {
        name: agentName,
        description: agentDescription,
        githubUrl: githubUrl,
        githubPasskey: githubPasskey,
      });

      console.log('Agent updated successfully');
      setIsEditing(null);
      resetForm();
    } catch (err) {
      console.error('Failed to update agent');
    }
  }, [agentName, agentDescription, githubUrl, githubPasskey, validateGithubUrl, updateAgent]);

  const resetForm = useCallback(() => {
    setAgentName('');
    setAgentDescription('');
    setGithubUrl('');
    setGithubPasskey('');
    setGithubError('');
    setFile(null);
    setVersionName('');
  }, []);

  const resetVersionForm = useCallback(() => {
    setFile(null);
    setVersionName('');
  }, []);

  const handleDeleteVersion = useCallback(async (agentId: string, versionId: string) => {
    if (!confirm('Are you sure you want to delete this version?')) return;

    try {
      await deleteVersion(agentId, versionId);
      console.log('Version deleted successfully');
    } catch (err) {
      console.error('Failed to delete version');
    }
  }, [deleteVersion]);

  const handleDeleteAgent = useCallback(async (agentId: string) => {
    if (!confirm('Are you sure you want to delete this agent and all its versions?')) return;

    try {
      await deleteAgent(agentId);
      console.log('Agent deleted successfully');
    } catch (err) {
      console.error('Failed to delete agent');
    }
  }, [deleteAgent]);

  const toggleAgentExpansion = useCallback((agentId: string) => {
    setExpandedAgents(prev => ({
      ...prev,
      [agentId]: !prev[agentId]
    }));
  }, []);

  const getSourceIcon = useCallback((sourceType: string) => {
    switch (sourceType) {
      case 'zip': return faFileArchive;
      case 'json': return faFileCode;
      default: return faDatabase;
    }
  }, []);

  const getSourceColor = useCallback((sourceType: string) => {
    switch (sourceType) {
      case 'zip': return 'text-blue-400';
      case 'json': return 'text-green-400';
      default: return 'text-purple-400';
    }
  }, []);

  const getFileTypeInfo = useCallback(() => {
    switch (versionInputMethod) {
      case 'zip': return 'Upload a ZIP file containing your agent code and dependencies';
      case 'json': return 'Upload a JSON configuration file for your agent';
      default: return 'Upload any other data file required by your agent';
    }
  }, [versionInputMethod]);

  const handleDownloadVersion = useCallback(async (agentId: string, versionId: string) => {
    try {
      await downloadVersionFile(agentId, versionId);
    } catch (err) {
      console.error('Failed to download file');
    }
  }, [downloadVersionFile]);

  // Redirect if no user (after all hooks)
  if (!user) return null;

  return (
    <AuthLayout user={user as any}>
    <div className={`min-h-screen ${inter.className}`} style={{ backgroundColor: '#0f0f17', color: '#e2e8f0' }}>
        <main className="min-h-screen">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 pt-16 space-y-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0">
            <div className="space-y-2">
              <h1 className="text-2xl md:text-3xl font-bold text-white bg-gradient-to-r from-purple-400 to-indigo-300 bg-clip-text text-transparent">
                Agent Registry
              </h1>
              <p className="text-base text-gray-400">
                Manage your AI agents and their versions
              </p>
            </div>
            <button
              onClick={() => setIsRegistering(true)}
              className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white px-6 py-3 rounded-lg font-medium transition duration-200 flex items-center space-x-2 shadow-lg hover:shadow-purple-500/20 cursor-pointer"
            >
              <FontAwesomeIcon icon={faPlusCircle} />
              <span>New Agent</span>
            </button>
          </div>

          {error && (
            <div className="bg-red-900/30 border border-red-700 text-red-300 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          {loading && (
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
            </div>
          )}

          {isRegistering && (
            <Modal
              title="Register New Agent"
              onClose={() => {
                setIsRegistering(false);
                resetForm();
              }}
              actionButton={
                <button
                  onClick={registerNewAgent}
                  disabled={!agentName || !agentDescription}
                  className={`px-6 py-3 rounded-lg font-medium transition duration-200 flex items-center space-x-2 ${!agentName || !agentDescription
                    ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white cursor-pointer'
                    }`}
                >
                  <FontAwesomeIcon icon={faRobot} />
                  <span>Register Agent</span>
                </button>
              }
            >
              <div>
                <label htmlFor="agent-name" className="block text-sm font-medium text-gray-300 mb-2">
                  Agent Name *
                </label>
                <input
                  type="text"
                  id="agent-name"
                  className="w-full bg-gray-800 border border-gray-700 text-white text-sm md:text-base rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  placeholder="My AI Agent"
                  value={agentName}
                  onChange={(e) => setAgentName(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="agent-description" className="block text-sm font-medium text-gray-300 mb-2">
                  Description *
                </label>
                <textarea
                  id="agent-description"
                  rows={4}
                  className="w-full bg-gray-800 border border-gray-700 text-white text-sm md:text-base rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  placeholder="Describe your agent's purpose and functionality..."
                  value={agentDescription}
                  onChange={(e) => setAgentDescription(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <h3 className="text-sm font-medium text-gray-300">
                    GitHub Integration (Optional)
                  </h3>
                  <button
                    onClick={() => setShowFileTypeInfo(!showFileTypeInfo)}
                    className="text-gray-400 hover:text-purple-300 cursor-pointer"
                    aria-label="GitHub integration information"
                  >
                    <FontAwesomeIcon icon={faQuestionCircle} />
                  </button>
                </div>

                {showFileTypeInfo && (
                  <div className="p-3 bg-gray-800 rounded-lg text-sm text-gray-300">
                    Link to your GitHub repository (optional). For private repositories, you must provide a Personal Access Token (PAT) with appropriate permissions.
                  </div>
                )}

                <div>
                  <label htmlFor="github-url" className="block text-sm font-medium text-gray-300 mb-2">
                    GitHub Repository URL
                  </label>
                  <input
                    type="text"
                    id="github-url"
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 text-white text-sm md:text-base rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all mb-2"
                    placeholder="https://github.com/username/repo"
                  />
                </div>

                {githubUrl && (
                  <div>
                    <label htmlFor="github-passkey" className="block text-sm font-medium text-gray-300 mb-2">
                      GitHub Passkey (Optional)
                      <span className="text-xs text-gray-500 ml-1">- Required for private repositories</span>
                    </label>
                    <div className="flex rounded-lg shadow-sm">
                      <input
                        type="password"
                        id="github-passkey"
                        value={githubPasskey}
                        onChange={(e) => setGithubPasskey(e.target.value)}
                        className="flex-1 min-w-0 bg-gray-800 border border-gray-700 text-white text-sm md:text-base rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                        placeholder="Personal Access Token (PAT)"
                      />
                      <button
                        onClick={validateGithubUrl}
                        disabled={isValidatingGithub || !githubUrl}
                        className="bg-gray-700 hover:bg-gray-600 text-white px-4 md:px-6 py-3 rounded-lg text-sm font-medium transition flex items-center disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ml-2"
                      >
                        {isValidatingGithub ? 'Validating...' : 'Validate'}
                      </button>
                    </div>
                    <p className="mt-1 text-xs text-gray-400">
                      Provide a Personal Access Token (PAT) with repo scope for private repositories
                    </p>
                  </div>
                )}
                {githubError && (
                  <p className="mt-1 text-sm text-red-400">{githubError}</p>
                )}
              </div>
            </Modal>
          )}

          {isEditing && (
            <Modal
              title="Edit Agent"
              onClose={() => {
                setIsEditing(null);
                resetForm();
              }}
              actionButton={
                <button
                  onClick={() => saveAgentEdit(isEditing)}
                  disabled={!agentName || !agentDescription}
                  className={`px-6 py-3 rounded-lg font-medium transition duration-200 flex items-center space-x-2 ${!agentName || !agentDescription
                    ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white cursor-pointer'
                    }`}
                >
                  <FontAwesomeIcon icon={faCheck} />
                  <span>Save Changes</span>
                </button>
              }
            >
              <div>
                <label htmlFor="edit-agent-name" className="block text-sm font-medium text-gray-300 mb-2">
                  Agent Name *
                </label>
                <input
                  type="text"
                  id="edit-agent-name"
                  className="w-full bg-gray-800 border border-gray-700 text-white text-sm md:text-base rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  placeholder="My AI Agent"
                  value={agentName}
                  onChange={(e) => setAgentName(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="edit-agent-description" className="block text-sm font-medium text-gray-300 mb-2">
                  Description *
                </label>
                <textarea
                  id="edit-agent-description"
                  rows={4}
                  className="w-full bg-gray-800 border border-gray-700 text-white text-sm md:text-base rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  placeholder="Describe your agent's purpose and functionality..."
                  value={agentDescription}
                  onChange={(e) => setAgentDescription(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <h3 className="text-sm font-medium text-gray-300">
                    GitHub Integration (Optional)
                  </h3>
                  <button
                    onClick={() => setShowFileTypeInfo(!showFileTypeInfo)}
                    className="text-gray-400 hover:text-purple-300 cursor-pointer"
                    aria-label="GitHub integration information"
                  >
                    <FontAwesomeIcon icon={faQuestionCircle} />
                  </button>
                </div>

                {showFileTypeInfo && (
                  <div className="p-3 bg-gray-800 rounded-lg text-sm text-gray-300">
                    You can add, update, or remove GitHub integration here. For private repositories, you must provide a Personal Access Token (PAT) with appropriate permissions.
                  </div>
                )}

                <div>
                  <label htmlFor="edit-github-url" className="block text-sm font-medium text-gray-300 mb-2">
                    GitHub Repository URL
                  </label>
                  <input
                    type="text"
                    id="edit-github-url"
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 text-white text-sm md:text-base rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all mb-2"
                    placeholder="https://github.com/username/repo"
                  />
                </div>

                {githubUrl && (
                  <div>
                    <label htmlFor="edit-github-passkey" className="block text-sm font-medium text-gray-300 mb-2">
                      GitHub Passkey (Optional)
                      <span className="text-xs text-gray-500 ml-1">- Required for private repositories</span>
                    </label>
                    <div className="flex rounded-lg shadow-sm">
                      <input
                        type="password"
                        id="edit-github-passkey"
                        value={githubPasskey}
                        onChange={(e) => setGithubPasskey(e.target.value)}
                        className="flex-1 min-w-0 bg-gray-800 border border-gray-700 text-white text-sm md:text-base rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                        placeholder="Personal Access Token (PAT)"
                      />
                      <button
                        onClick={validateGithubUrl}
                        disabled={isValidatingGithub || !githubUrl}
                        className="bg-purple-700 hover:bg-purple-600 text-white px-3 ml-2 md:px-4 py-1 rounded-lg text-sm font-medium transition flex items-center disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                      >
                        {isValidatingGithub ? 'Validating...' : 'Validate'}
                      </button>
                    </div>
                    <p className="mt-1 text-xs text-gray-400">
                      Provide a Personal Access Token (PAT) with repo scope for private repositories
                    </p>
                  </div>
                )}
                {githubError && (
                  <p className="mt-1 text-sm text-red-400">{githubError}</p>
                )}
              </div>
            </Modal>
          )}

          {isAddingVersion && (
            <Modal
              title={`Add New Version to ${agents.find(a => a._id === isAddingVersion)?.name || 'Agent'}`}
              onClose={() => {
                setIsAddingVersion(null);
                resetVersionForm();
              }}
              actionButton={
                <button
                  onClick={() => addVersionToAgent(isAddingVersion)}
                  disabled={!versionName || !file}
                  className={`px-6 py-3 rounded-lg font-medium transition duration-200 flex items-center space-x-2 ${!versionName || !file
                    ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700 text-white cursor-pointer'
                    }`}
                >
                  <FontAwesomeIcon icon={faUpload} />
                  <span>Upload Version</span>
                </button>
              }
            >
              <div className="space-y-6">
                <div>
                  <label htmlFor="version-name" className="block text-sm font-medium text-gray-300 mb-2">
                    Version Name *
                  </label>
                  <input
                    type="text"
                    id="version-name"
                    className="w-full bg-gray-800 border border-gray-700 text-white text-sm md:text-base rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                    placeholder="e.g. v1.0.0, beta-1.2, etc."
                    value={versionName}
                    onChange={(e) => setVersionName(e.target.value)}
                  />
                </div>

                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <h3 className="text-sm font-medium text-gray-300">
                      Upload Method *
                    </h3>
                    <button
                      onClick={() => setShowFileTypeInfo(!showFileTypeInfo)}
                      className="text-gray-400 hover:text-purple-300 cursor-pointer"
                      aria-label="Upload method information"
                    >
                      <FontAwesomeIcon icon={faQuestionCircle} />
                    </button>
                  </div>

                  {showFileTypeInfo && (
                    <div className="p-3 bg-gray-800 rounded-lg text-sm text-gray-300">
                      {getFileTypeInfo()}
                    </div>
                  )}

                  <div className="flex gap-2">
                    <button
                      onClick={() => setVersionInputMethod('zip')}
                      className={`px-4 py-2 rounded-lg font-medium transition-colors flex-1 ${versionInputMethod === 'zip'
                        ? 'bg-purple-600 text-white cursor-default'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600 cursor-pointer'
                        }`}
                    >
                      <FontAwesomeIcon icon={faFileArchive} className="mr-2" />
                      Zip
                    </button>
                    <button
                      onClick={() => setVersionInputMethod('json')}
                      className={`px-4 py-2 rounded-lg font-medium transition-colors flex-1 ${versionInputMethod === 'json'
                        ? 'bg-purple-600 text-white cursor-default'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600 cursor-pointer'
                        }`}
                    >
                      <FontAwesomeIcon icon={faFileCode} className="mr-2" />
                      JSON
                    </button>
                    <button
                      onClick={() => setVersionInputMethod('other')}
                      className={`px-4 py-2 rounded-lg font-medium transition-colors flex-1 ${versionInputMethod === 'other'
                        ? 'bg-purple-600 text-white cursor-default'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600 cursor-pointer'
                        }`}
                    >
                      <FontAwesomeIcon icon={faDatabase} className="mr-2" />
                      Other
                    </button>
                  </div>

                  <div className="border-2 border-dashed border-gray-700 rounded-lg p-8 text-center transition-all hover:border-purple-500 hover:bg-purple-900/10">
                    <input
                      type="file"
                      id="file-input"
                      className="hidden"
                      onChange={handleFileUpload}
                      accept={versionInputMethod === 'json' ? '.json' : versionInputMethod === 'zip' ? '.zip' : '*'}
                    />
                    <label htmlFor="file-input" className="cursor-pointer">
                      <div className="pointer-events-none">
                        <FontAwesomeIcon
                          icon={getSourceIcon(versionInputMethod)}
                          className="text-4xl mb-4 text-purple-400"
                        />
                        <h3 className="text-lg font-medium text-white mb-2">
                          {versionInputMethod === 'json' ? 'Upload JSON File' :
                            versionInputMethod === 'zip' ? 'Upload Zip Archive' : 'Upload Data File'}
                        </h3>
                        <p className="text-sm text-gray-400 mb-4">
                          Click to select a file
                        </p>
                        {file && (
                          <div className="mt-3 flex items-center justify-center text-green-400 text-sm">
                            <FontAwesomeIcon icon={faCheck} className="mr-2" />
                            {file.name}
                          </div>
                        )}
                      </div>
                    </label>
                  </div>
                </div>
              </div>
            </Modal>
          )}

          <div className="grid grid-cols-1 gap-6">
            {agents.length === 0 && !loading ? (
              <div className="rounded-xl p-8 text-center border-2 border-dashed border-gray-700">
                <FontAwesomeIcon icon={faRobot} className="text-4xl text-gray-500 mb-4" />
                <h3 className="text-xl font-medium text-gray-400 mb-2">No Agents Registered</h3>
                <p className="text-gray-500 mb-4">Get started by registering your first AI agent</p>
                <button
                  onClick={() => setIsRegistering(true)}
                  className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white px-6 py-3 rounded-lg font-medium transition duration-200 inline-flex items-center space-x-2 cursor-pointer"
                >
                  <FontAwesomeIcon icon={faPlusCircle} />
                  <span>Register Agent</span>
                </button>
              </div>
            ) : (
              agents.map(agent => (
                <div
                  key={agent._id}
                  className="rounded-xl p-6 border border-gray-700 hover:border-purple-500/30 bg-gray-800/20 shadow-lg transition-all cursor-default"
                >
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <h3 className="text-xl font-bold text-purple-400">{agent.name}</h3>
                        {agent.github_url && (
                          <a
                            href={agent.github_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-gray-400 hover:text-purple-400 transition-colors cursor-pointer"
                            title="View on GitHub"
                          >
                            <FontAwesomeIcon icon={faGithub} />
                          </a>
                        )}
                      </div>
                      <p className="text-gray-300">{agent.description}</p>
                      <div className="flex items-center text-xs text-gray-500">
                        <FontAwesomeIcon icon={faCalendarAlt} className="mr-1" />
                        <span>
                          Registered: {
                            new Date(agent.created_at).toLocaleString('en-US', {
                              timeZoneName: 'short'
                            })
                          }
                        </span>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => editAgent(agent._id)}
                        className="px-4 py-2 rounded-lg text-sm font-medium bg-gray-700 text-gray-300 hover:bg-gray-600 hover:text-white transition-colors cursor-pointer"
                        title="Edit Agent"
                      >
                        <FontAwesomeIcon icon={faEdit} />
                      </button>
                      <button
                        onClick={() => setIsAddingVersion(agent._id)}
                        className="px-4 py-2 rounded-lg text-sm font-medium bg-green-900/50 text-green-400 hover:bg-green-900/70 hover:text-green-300 transition-colors cursor-pointer"
                        title="Add Version"
                      >
                        <FontAwesomeIcon icon={faUpload} />
                      </button>
                      <button
                        onClick={() => handleDeleteAgent(agent._id)}
                        className="px-4 py-2 rounded-lg text-sm font-medium bg-red-900/50 text-red-400 hover:bg-red-900/70 hover:text-red-300 transition-colors cursor-pointer"
                        title="Delete Agent"
                      >
                        <FontAwesomeIcon icon={faTrash} />
                      </button>
                    </div>
                  </div>

                  {agent.versions.length > 0 && (
                    <div className="mt-6 pt-6 border-t border-gray-700">
                      <h4 className="text-sm font-medium text-gray-300 mb-4">
                        Versions
                      </h4>

                      <div className="space-y-4">
                        {agent.versions.map((version) => (
                          <div
                            key={version._id}
                            className="flex flex-col sm:flex-row items-start sm:items-center justify-between rounded-lg p-4 bg-gray-800/50 hover:bg-gray-700/50 transition-colors"
                          >
                            <div className="flex items-center space-x-4 mb-2 sm:mb-0">
                              <div className={`w-10 h-10 rounded-full ${getSourceColor(version.source_type)} bg-gray-800 flex items-center justify-center`}>
                                <FontAwesomeIcon icon={getSourceIcon(version.source_type)} />
                              </div>
                              <div>
                                <div className="font-medium text-white">{version.version_name}</div>
                                <div className="text-xs text-gray-400 flex items-center">
                                  <FontAwesomeIcon icon={faCalendarAlt} className="mr-1" />
                                  {new Date(version.created_at).toLocaleString()}
                                </div>
                                <div className="text-xs text-gray-500 mt-1">
                                  {version.file_name}
                                </div>
                              </div>
                            </div>
                            <div className="flex space-x-2 self-end sm:self-auto">
                              <button
                                onClick={() => handleDownloadVersion(agent._id, version._id)}
                                className="px-3 py-1 rounded text-xs font-medium bg-blue-900/50 text-blue-400 hover:bg-blue-900/70 hover:text-blue-300 transition-colors cursor-pointer"
                                title="Download Version"
                              >
                                <FontAwesomeIcon icon={faDownload} />
                              </button>
                              <button
                                onClick={() => handleDeleteVersion(agent._id, version._id)}
                                className="px-3 py-1 rounded text-xs font-medium bg-red-900/50 text-red-400 hover:bg-red-900/70 hover:text-red-300 transition-colors cursor-pointer"
                                title="Delete Version"
                              >
                                <FontAwesomeIcon icon={faTrash} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {agent.versions.length === 0 && (
                    <div className="mt-6 pt-6 border-t border-gray-700 text-center">
                      <p className="text-gray-500 mb-4">No versions added yet</p>
                      <button
                        onClick={() => setIsAddingVersion(agent._id)}
                        className="bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition duration-200 inline-flex items-center space-x-2 cursor-pointer"
                      >
                        <FontAwesomeIcon icon={faUpload} />
                        <span>Upload First Version</span>
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
    </AuthLayout>
  );
}
