// agentsContext.tsx
'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext'; // Assuming you have an auth context
import axios from 'axios';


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

interface AgentsContextType {
  agents: Agent[];
  loading: boolean;
  error: string | null;
  fetchAgents: () => Promise<void>;
  createAgent: (agentData: {
    name: string;
    description: string;
    githubUrl?: string;
    githubPasskey?: string;
  }) => Promise<Agent>;
  updateAgent: (
    agentId: string,
    agentData: {
      name?: string;
      description?: string;
      githubUrl?: string;
      githubPasskey?: string;
    }
  ) => Promise<void>;
  deleteAgent: (agentId: string) => Promise<void>;
  addVersion: (
    agentId: string,
    versionData: {
      versionName: string;
      sourceType: 'zip' | 'json' | 'other';
      file: File;
    }
  ) => Promise<Version>;
  deleteVersion: (agentId: string, versionId: string) => Promise<void>;
  downloadVersionFile: (agentId: string, versionId: string) => Promise<void>;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://agentanium-backend-production.up.railway.app';

const AgentsContext = createContext<AgentsContextType | undefined>(undefined);

export const AgentsProvider = ({ children }: { children: React.ReactNode }) => {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user, getAccessToken } = useAuth();

  const fetchAgents = async () => {
    try {
      const token = await getAccessToken();
      if (!token) {
        console.log(token);
        console.error("No token found in localStorage");
        throw new Error("No token found");
      }
  
      const response = await axios.get(`${API_BASE_URL}/agents/`, {
        headers: {
          "Authorization": `Bearer ${token}`,

        },
      });
  
      console.log(response.data);
      setAgents(response.data); 
      return response.data;

    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error("API Error:", error.response?.data || error.message);
      } else if (error instanceof Error) {
        console.error("Unexpected Error:", error.message);
      } else {
        console.error("Unknown error", error);
      }
  
      throw error; // Re-throw to handle in components
    }
  };


  const createAgent = async (agentData: {
    name: string;
    description: string;
    githubUrl?: string;
    githubPasskey?: string;
  }) => {
    setLoading(true);
    setError(null);
    try {
      const token = await getAccessToken();
      if (!token) {
        const errorMsg = "No authentication token found. Please log in again.";
        setError(errorMsg);
        console.error(errorMsg);
        throw new Error(errorMsg);
      }

      console.log('Creating agent with data:', {
        name: agentData.name,
        description: agentData.description,
        github_url: agentData.githubUrl,
        github_passkey: agentData.githubPasskey ? '***' : undefined,
      });
      console.log('API URL:', `${API_BASE_URL}/agents/`);

      const response = await axios.post(
        `${API_BASE_URL}/agents/`,
        {
          name: agentData.name,
          description: agentData.description,
          github_url: agentData.githubUrl,
          github_passkey: agentData.githubPasskey,
        },
        {
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      
      console.log('Agent created successfully:', response.data);
      await fetchAgents(); // Refresh the list
      return response.data.agent || response.data;
    } catch (err) {
      let errorMessage = 'Failed to create agent';
      
      if (axios.isAxiosError(err)) {
        if (err.response) {
          // Server responded with error status
          errorMessage = err.response.data?.detail || err.response.data?.message || `Server error: ${err.response.status} ${err.response.statusText}`;
          console.error('API Error Response:', {
            status: err.response.status,
            statusText: err.response.statusText,
            data: err.response.data,
          });
        } else if (err.request) {
          // Request was made but no response received
          errorMessage = 'No response from server. Please check if the backend is running.';
          console.error('Network Error - No response:', err.request);
        } else {
          // Error in request setup
          errorMessage = err.message || 'Error setting up request';
          console.error('Request Error:', err.message);
        }
      } else if (err instanceof Error) {
        errorMessage = err.message;
        console.error('Unexpected Error:', err.message);
      } else {
        console.error('Unknown error:', err);
      }
      
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateAgent = async (
    agentId: string,
    agentData: {
      name?: string;
      description?: string;
      githubUrl?: string;
      githubPasskey?: string;
    }
  ) => {
    setLoading(true);
    setError(null);
    try {
      const token = await getAccessToken();
      await axios.put(
        `${API_BASE_URL}/agents/${agentId}`,
        {
          name: agentData.name,
          description: agentData.description,
          github_url: agentData.githubUrl,
          github_passkey: agentData.githubPasskey,
        },
        {
          headers: {
            "Authorization": `Bearer ${token}`,
          },
        }
      );
      await fetchAgents(); // Refresh the list
    } catch (err) {
      setError('Failed to update agent');
      console.error(err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteAgent = async (agentId: string) => {
    setLoading(true);
    setError(null);
    try {
      const token = await getAccessToken();
      await axios.delete(`${API_BASE_URL}/agents/${agentId}`, {
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      });
      await fetchAgents(); // Refresh the list
    } catch (err) {
      setError('Failed to delete agent');
      console.error(err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const addVersion = async (
    agentId: string,
    versionData: {
      versionName: string;
      sourceType: 'zip' | 'json' | 'other';
      file: File;
    }
  ) => {
    setLoading(true);
    setError(null);
    try {
      const token = await getAccessToken();
      const formData = new FormData();
      formData.append('version_name', versionData.versionName);
      formData.append('source_type', versionData.sourceType);
      formData.append('file', versionData.file);

      const response = await axios.post(
        `${API_BASE_URL}/agents/${agentId}/versions`,
        formData,
        {
          headers: {
            "Authorization": `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      await fetchAgents(); // Refresh the list
      return response.data;
    } catch (err) {
      setError('Failed to add version');
      console.error(err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteVersion = async (agentId: string, versionId: string) => {
    setLoading(true);
    setError(null);
    try {
      const token = await getAccessToken();
      await axios.delete(`${API_BASE_URL}/agents/${agentId}/versions/${versionId}`, {
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      });
      await fetchAgents(); // Refresh the list
    } catch (err) {
      setError('Failed to delete version');
      console.error(err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const downloadVersionFile = async (agentId: string, versionId: string) => {
    try {
      const token = await getAccessToken();
      const response = await axios.get(
        `${API_BASE_URL}/agents/${agentId}/versions/${versionId}/download`,
        {
          headers: {
            "Authorization": `Bearer ${token}`,
          },
          responseType: 'blob',
        }
      );

      // Create a download link and trigger it
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      
      // Extract filename from content-disposition header
      const contentDisposition = response.headers['content-disposition'];
      let filename = 'download';
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename=(.+)/);
        if (filenameMatch && filenameMatch.length === 2) {
          filename = filenameMatch[1];
        }
      }
      
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      setError('Failed to download file');
      console.error(err);
      throw err;
    }
  };

  useEffect(() => {
    if (user) {
      fetchAgents();
    }
  }, [user]);

  return (
    <AgentsContext.Provider
      value={{
        agents,
        loading,
        error,
        fetchAgents,
        createAgent,
        updateAgent,
        deleteAgent,
        addVersion,
        deleteVersion,
        downloadVersionFile,
      }}
    >
      {children}
    </AgentsContext.Provider>
  );
};

export const useAgents = () => {
  const context = useContext(AgentsContext);
  if (context === undefined) {
    throw new Error('useAgents must be used within an AgentsProvider');
  }
  return context;
};