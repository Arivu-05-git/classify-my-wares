import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { MongoClient } from "https://deno.land/x/mongo@v0.31.1/mod.ts";
import * as bcrypt from "https://deno.land/x/bcrypt@0.4.1/mod.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Content-Type': 'application/json',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const MONGODB_URI = Deno.env.get('MONGODB_URI');
    const MONGODB_DB = Deno.env.get('MONGODB_DB') || 'classify_my_wares';

    if (!MONGODB_URI) {
      console.error('MONGODB_URI not configured');
      return new Response(JSON.stringify({ error: 'Database not configured' }), { status: 500, headers: corsHeaders });
    }

    const url = new URL(req.url);
    const pathname = url.pathname || '/';

    // connect to MongoDB
    const client = new MongoClient();
    await client.connect(MONGODB_URI);
    const db = client.database(MONGODB_DB);
    const users = db.collection('users');

    if (pathname.endsWith('/signup') && req.method === 'POST') {
      const body = await req.json();
      const { name, email, password } = body;
      if (!email || !password || !name) {
        return new Response(JSON.stringify({ error: 'name, email and password are required' }), { status: 400, headers: corsHeaders });
      }

      const existing = await users.findOne({ email: email.toLowerCase() });
      if (existing) {
        return new Response(JSON.stringify({ error: 'User already exists' }), { status: 409, headers: corsHeaders });
      }

      const hashed = await bcrypt.hash(password);

      const now = new Date();
      const result = await users.insertOne({ name, email: email.toLowerCase(), password: hashed, createdAt: now });

      return new Response(JSON.stringify({ ok: true, id: result }), { status: 201, headers: corsHeaders });
    }

    if (pathname.endsWith('/signin') && req.method === 'POST') {
      const body = await req.json();
      const { email, password } = body;
      if (!email || !password) {
        return new Response(JSON.stringify({ error: 'email and password are required' }), { status: 400, headers: corsHeaders });
      }

      const user = await users.findOne({ email: email.toLowerCase() });
      if (!user) {
        return new Response(JSON.stringify({ error: 'Invalid credentials' }), { status: 401, headers: corsHeaders });
      }

      const match = await bcrypt.compare(password, user.password);
      if (!match) {
        return new Response(JSON.stringify({ error: 'Invalid credentials' }), { status: 401, headers: corsHeaders });
      }

      // For simplicity we return minimal user info. In production return a signed JWT.
      const userSafe = { id: user._id, name: user.name, email: user.email };
      return new Response(JSON.stringify({ ok: true, user: userSafe }), { status: 200, headers: corsHeaders });
    }

    return new Response(JSON.stringify({ error: 'Not found' }), { status: 404, headers: corsHeaders });
  } catch (error) {
    console.error('Auth function error:', error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : String(error) }), { status: 500, headers: corsHeaders });
  }
});
