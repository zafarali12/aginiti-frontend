// In-memory storage with TTL cleanup and request context persistence
interface OtpData {
    otp: string;
    expiresAt: Date;
    verified: boolean;
  }
  
  class OtpStore {
    private store: Map<string, OtpData>;
    private cleanupInterval: NodeJS.Timeout | null;
  
    constructor() {
      this.store = new Map();
      this.cleanupInterval = null;
      this.startCleanup();
    }
  
    saveOtp(email: string, data: OtpData): boolean {
      this.store.set(email, data);
      return true;
    }
  
    getOtp(email: string): OtpData | undefined {
      const data = this.store.get(email);
      
      // Check if OTP is expired
      if (data && new Date() > data.expiresAt) {
        this.store.delete(email);
        return undefined;
      }
      
      return data;
    }
  
    clearOtp(email: string): boolean {
      return this.store.delete(email);
    }
  
    verifyOtp(email: string, otp: string): boolean {
      const data = this.getOtp(email);
      
      if (!data || data.verified) {
        return false;
      }
  
      if (data.otp === otp && new Date() <= data.expiresAt) {
        // Mark as verified and update
        data.verified = true;
        this.saveOtp(email, data);
        return true;
      }
  
      return false;
    }
  
    private startCleanup(): void {
      // Clean up expired OTPs every 5 minutes
      this.cleanupInterval = setInterval(() => {
        const now = new Date();
        let deletedCount = 0;
        
        this.store.forEach((value, key) => {
          if (now > value.expiresAt) {
            this.store.delete(key);
            deletedCount++;
          }
        });
        
        if (deletedCount > 0) {
          console.log(`Cleaned up ${deletedCount} expired OTPs`);
        }
      }, 5 * 60 * 1000); // 5 minutes
    }
  
    stopCleanup(): void {
      if (this.cleanupInterval) {
        clearInterval(this.cleanupInterval);
        this.cleanupInterval = null;
      }
    }
  
    // Get stats for monitoring
    getStats(): { total: number; expired: number } {
      const now = new Date();
      let expired = 0;
      
      this.store.forEach((value) => {
        if (now > value.expiresAt) {
          expired++;
        }
      });
      
      return { total: this.store.size, expired };
    }
  }
  
  // Global instance - persists across Lambda invocations in the same container
  // Will reset on cold starts, but that's acceptable for OTPs
  const globalOtpStore = new OtpStore();
  
  // Handle Lambda container cleanup
  if (typeof process !== 'undefined' && process.env.NODE_ENV === 'production') {
    process.on('SIGTERM', () => {
      globalOtpStore.stopCleanup();
    });
  }
  
  export const saveOtp = (email: string, data: OtpData) => globalOtpStore.saveOtp(email, data);
  export const getOtp = (email: string) => globalOtpStore.getOtp(email);
  export const clearOtp = (email: string) => globalOtpStore.clearOtp(email);
  export const verifyOtp = (email: string, otp: string) => globalOtpStore.verifyOtp(email, otp);
  export const getOtpStats = () => globalOtpStore.getStats();