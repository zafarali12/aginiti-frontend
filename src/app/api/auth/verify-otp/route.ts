import { NextResponse } from 'next/server';
import { verifyOtp, clearOtp } from '@/lib/otpStore'; // Use the new in-memory store

export async function POST(request: Request) {
  const requestId = Math.random().toString(36).substring(7);
  
  try {
    const { email, otp } = await request.json();
    const cleanEmail = email?.trim().toLowerCase();

    console.log(`[${requestId}] OTP verification request for: ${cleanEmail}`);

    if (!cleanEmail || !otp || otp.length !== 6) {
      console.log(`[${requestId}] Invalid request data:`, { email: cleanEmail, otpLength: otp?.length });
      return NextResponse.json({ error: 'Invalid request data' }, { status: 400 });
    }

    console.log(`[${requestId}] Verifying OTP for email: ${cleanEmail}`);

    // Use the new verifyOtp function which handles expiration and verification checks
    const isValid = verifyOtp(cleanEmail, otp);

    if (!isValid) {
      console.log(`[${requestId}] ❌ OTP verification failed for: ${cleanEmail}`);
      return NextResponse.json({ error: 'Invalid or expired OTP' }, { status: 400 });
    }

    console.log(`[${requestId}] ✅ OTP verified successfully for: ${cleanEmail}`);

    // Optional: Clear the OTP after successful verification to prevent reuse
    clearOtp(cleanEmail);
    console.log(`[${requestId}] OTP cleared for: ${cleanEmail}`);

    return NextResponse.json({ 
      success: true, 
      message: 'OTP verified successfully' 
    });

  } catch (error) {
    console.error(`[${requestId}] Error verifying OTP:`, error);
    return NextResponse.json(
      {
        error: 'Failed to verify OTP',
        details: process.env.NODE_ENV === 'development' && error instanceof Error ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}