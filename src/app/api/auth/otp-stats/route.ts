import { NextResponse } from 'next/server';
import { getOtpStats } from '@/lib/otpStore';

export async function GET() {
  try {
    const stats = getOtpStats();
    return NextResponse.json({
      success: true,
      stats,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to get OTP stats' },
      { status: 500 }
    );
  }
}