// app/api/debug-env/route.js
export async function GET() {
    console.log('Debug env check - GMAIL_USER:', process.env.GMAIL_USER ? 'SET' : 'NOT SET');
    console.log('Debug env check - GMAIL_APP_PASSWORD:', process.env.GMAIL_APP_PASSWORD ? 'SET' : 'NOT SET');
    
    return Response.json({
      GMAIL_USER: process.env.GMAIL_USER ? "✅ SET" : "❌ NOT SET",
      GMAIL_APP_PASSWORD: process.env.GMAIL_APP_PASSWORD ? "✅ SET" : "❌ NOT SET", 
      NODE_ENV: process.env.NODE_ENV,
      timestamp: new Date().toISOString()
    });
  }