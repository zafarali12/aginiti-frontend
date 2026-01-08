// app/api/auth/send-otp/route.js
import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { saveOtp } from '@/lib/otpStore';

// Rate limiting configuration
const rateLimitMap = new Map<string, { timestamps: number[]; emailCounts: Map<string, number> }>();
const RATE_LIMIT_WINDOW = 15 * 60 * 1000; // 15 minutes window
const MAX_REQUESTS_PER_WINDOW = 5; // Max 5 requests per window
const MAX_REQUESTS_PER_EMAIL = 3; // Max 3 requests per email per window

// Disposable email domains check
const DISPOSABLE_DOMAINS = [
  'tempmail', 'fake', 'throwaway', 'guerrillamail', 'mailinator',
  '10minutemail', 'disposable', 'yopmail', 'temp', 'trashmail'
];

export async function POST(request: Request) {
  const requestId = Math.random().toString(36).substring(7);
  const startTime = Date.now();
  
  console.log(`[${requestId}] OTP request started`, {
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV
  });

  try {
    const clientIP = request.headers.get('x-forwarded-for') || 
                    request.headers.get('x-real-ip') || 
                    'unknown-ip';
    
    const now = Date.now();

    console.log(`[${requestId}] Client IP: ${clientIP}`);
    console.log(`[${requestId}] Environment check:`, {
      GMAIL_USER: process.env.GMAIL_USER ? 'SET' : 'NOT SET',
      GMAIL_APP_PASSWORD: process.env.GMAIL_APP_PASSWORD ? 'SET' : 'NOT SET',
      NODE_ENV: process.env.NODE_ENV
    });

    // 🔐 IP-Based Rate Limiting
    const ipRequests = rateLimitMap.get(clientIP) ?? { timestamps: [] as number[], emailCounts: new Map<string, number>() };
    const recentIpRequests = ipRequests.timestamps.filter(time => now - time < RATE_LIMIT_WINDOW);
    
    if (recentIpRequests.length >= MAX_REQUESTS_PER_WINDOW) {
      const timeUntilReset = Math.ceil((recentIpRequests[0] + RATE_LIMIT_WINDOW - now) / 60000);
      console.log(`[${requestId}] Rate limited - IP: ${clientIP}, Requests: ${recentIpRequests.length}`);
      return NextResponse.json(
        { 
          error: `Too many requests from your IP. Please try again in ${timeUntilReset} minutes.`,
          retryAfter: timeUntilReset
        },
        { status: 429, headers: { 'Retry-After': String(timeUntilReset * 60) } }
      );
    }

    const { email } = await request.json();
    console.log(`[${requestId}] Received email: ${email}`);

    // 🛡️ Enhanced Input Validation
    if (!email || typeof email !== 'string') {
      console.log(`[${requestId}] Invalid email format: ${email}`);
      return NextResponse.json(
        { error: 'Email is required and must be a valid string' },
        { status: 400 }
      );
    }

    // Clean and validate email
    const cleanEmail = email.trim().toLowerCase();
    
    if (cleanEmail.length === 0) {
      console.log(`[${requestId}] Empty email received`);
      return NextResponse.json(
        { error: 'Email cannot be empty' },
        { status: 400 }
      );
    }

    if (cleanEmail.length > 254) {
      console.log(`[${requestId}] Email too long: ${cleanEmail.length} chars`);
      return NextResponse.json(
        { error: 'Email address is too long' },
        { status: 400 }
      );
    }

    // Enhanced email format validation
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(cleanEmail)) {
      console.log(`[${requestId}] Invalid email format: ${cleanEmail}`);
      return NextResponse.json(
        { error: 'Invalid email format. Please provide a valid email address.' },
        { status: 400 }
      );
    }

    // Check for disposable emails
    const isDisposable = DISPOSABLE_DOMAINS.some(domain => 
      cleanEmail.includes(domain) || cleanEmail.split('@')[1]?.includes(domain)
    );
    
    if (isDisposable) {
      console.log(`[${requestId}] Disposable email detected: ${cleanEmail}`);
      return NextResponse.json(
        { error: 'Disposable email addresses are not allowed for security reasons.' },
        { status: 400 }
      );
    }

    // 🔐 Email-Based Rate Limiting
    const emailRequestCount = ipRequests.emailCounts.get(cleanEmail) || 0;
    if (emailRequestCount >= MAX_REQUESTS_PER_EMAIL) {
      console.log(`[${requestId}] Rate limited - Email: ${cleanEmail}, Count: ${emailRequestCount}`);
      return NextResponse.json(
        { 
          error: 'Too many OTP requests for this email address. Please try again later.'
        },
        { status: 429 }
      );
    }

    // Update rate limiting
    recentIpRequests.push(now);
    ipRequests.timestamps = recentIpRequests;
    ipRequests.emailCounts.set(cleanEmail, emailRequestCount + 1);
    rateLimitMap.set(clientIP, ipRequests);

    console.log(`[${requestId}] Rate limiting updated - IP: ${clientIP}, Email: ${cleanEmail}`);

    // Verify environment variables
    if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
      console.error(`[${requestId}] Missing email configuration:`, {
        GMAIL_USER: !!process.env.GMAIL_USER,
        GMAIL_APP_PASSWORD: !!process.env.GMAIL_APP_PASSWORD,
        allEnvVars: Object.keys(process.env).filter(key => key.includes('GMAIL'))
      });
      
      // In development, return mock response
      if (process.env.NODE_ENV !== 'production') {
        console.log(`[${requestId}] Mock OTP sent to: ${cleanEmail}`);
        return NextResponse.json({ 
          success: true, 
          message: 'OTP would be sent in production (email service not configured)',
          mock: true
        });
      }
      throw new Error('Email service not configured');
    }

    // Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000);
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    console.log(`[${requestId}] Generated OTP: ${otp} for email: ${cleanEmail}`);

    // Configure email transporter
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD,
      },
      tls: {
        rejectUnauthorized: false
      }
    });

    // Log SMTP configuration (mask password for security)
    console.log(`[${requestId}] SMTP Configuration:`, {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD ? '***' + process.env.GMAIL_APP_PASSWORD.slice(-4) : 'NOT SET',
      service: 'gmail'
    });

    // Verify SMTP connection
    try {
      console.log(`[${requestId}] Testing SMTP connection...`);
      await transporter.verify();
      console.log(`[${requestId}] SMTP connection successful for email: ${cleanEmail}`);
    } catch (smtpError: unknown) {
      const smtpMessage = smtpError instanceof Error ? smtpError.message : String(smtpError);
      console.error(`[${requestId}] SMTP connection error:`, {
        message: smtpMessage,
        stack: smtpError instanceof Error ? smtpError.stack : undefined,
        email: cleanEmail
      });
      throw new Error(`SMTP connection failed: ${smtpMessage}`);
    }

    // Send email
    console.log(`[${requestId}] Sending email to: ${cleanEmail}`);
    const info = await transporter.sendMail({
      from: `"Aginiti" <${process.env.GMAIL_USER}>`,
      to: cleanEmail,
      subject: 'Your Password Reset OTP',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Password Reset Request</h2>
          <p>Your OTP code is: <strong style="font-size: 24px; color: #007bff;">${otp}</strong></p>
          <p style="color: #666;">This code will expire in 10 minutes. Please don't share this code with anyone. </p>
          <p style="color: #999; font-size: 12px;">If you didn't request this, please ignore this email.</p>
          <p style="color: #999; font-size: 12px;">Thank you for using Aginiti.</p>
          
        </div>
      `,
    });

    console.log(`[${requestId}] OTP email sent successfully to: ${cleanEmail}`, {
      messageId: info.messageId,
      response: info.response,
      accepted: info.accepted,
      rejected: info.rejected
    });

    // ✅ STORE OTP for verification
    saveOtp(cleanEmail, {
      otp: otp.toString(),
      expiresAt: otpExpiry,
      verified: false,
    });

    const endTime = Date.now();
    console.log(`[${requestId}] OTP request completed successfully`, {
      duration: `${endTime - startTime}ms`,
      email: cleanEmail
    });

    return NextResponse.json({
      success: true,
      message: 'OTP sent successfully to your email address'
    });

  } catch (error: unknown) {
    const endTime = Date.now();
    const errMessage = error instanceof Error ? error.message : String(error);
    const errStack = error instanceof Error ? error.stack : undefined;
    
    console.error(`[${requestId}] OTP sending error:`, {
      message: errMessage,
      stack: errStack,
      timestamp: new Date().toISOString(),
      duration: `${endTime - startTime}ms`,
      environment: {
        GMAIL_USER: process.env.GMAIL_USER ? 'set' : 'not set',
        GMAIL_APP_PASSWORD: process.env.GMAIL_APP_PASSWORD ? 'set' : 'not set',
        NODE_ENV: process.env.NODE_ENV
      },
      errorType: error instanceof Error ? error.constructor.name : 'Unknown'
    });

    const errorMessage = process.env.NODE_ENV === 'development' 
      ? errMessage 
      : 'Failed to send OTP. Please try again later.';

    return NextResponse.json(
      {
        error: errorMessage,
        ...(process.env.NODE_ENV === 'development' && {
          details: errStack,
          requestId: requestId
        })
      },
      { status: 500 }
    );
  }
}