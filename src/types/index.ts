// E:\Agentanium Frontend\src\types\index.ts
export interface Test {
    id: string;
    name: string;
    status: 'pending' | 'running' | 'completed' | 'failed';
    progress?: number;
  }
  
  export interface TestRun {
    id: string;
    tests: Test[];
    progress: number;
    isComplete: boolean;
    startTime: string;
    logs?: string[];
  }
  
  export interface RecentTest {
    id: string;
    agentName: string;
    agentVersion: string;
    versionDate: string;
    date: string;
    status: 'completed' | 'failed' | 'running';
  }
  
  export interface WebSocketMessage {
    type: 'status_update' | 'log_update' | 'error';
    status?: string;
    progress?: number;
    log?: string;
    error?: string;
    results?: any;
  }
  
  export interface User {
    firstName: string;
    lastName: string;
    email: string;
    contactNumber: string;
    lastLogin: string;
    accountCreated: string;
  }