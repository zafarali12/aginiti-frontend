// app/api/test/route.js
export async function GET() {
    return Response.json({
      message: "API is working!",
      gmailUser: process.env.GMAIL_USER || "NOT SET",
      gmailPass: process.env.GMAIL_APP_PASSWORD ? "SET" : "NOT SET",
      nodeEnv: process.env.NODE_ENV,
      timestamp: new Date().toISOString()
    });
  }