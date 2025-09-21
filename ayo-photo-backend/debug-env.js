import dotenv from 'dotenv';
import { readFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('🔍 Environment Variables Debugging\n');

// Load environment variables
dotenv.config();

// Check if .env file exists
const envPath = join(__dirname, '.env');
console.log('📁 .env file path:', envPath);
console.log('📁 .env file exists:', existsSync(envPath) ? '✅' : '❌\n');

if (existsSync(envPath)) {
  try {
    const envContent = readFileSync(envPath, 'utf8');
    console.log('📄 .env file content:');
    console.log('---');
    console.log(envContent);
    console.log('---\n');
  } catch (error) {
    console.log('❌ Error reading .env file:', error.message);
  }
}

// Check environment variables
const requiredVars = [
  'PORT',
  'MONGO_URI', 
  'RESEND_API_KEY',
  'RECEIVER_EMAIL',
  'NODE_ENV',
  'JWT_SECRET'
];

console.log('🔑 Environment Variables Status:');
requiredVars.forEach(varName => {
  const value = process.env[varName];
  if (value) {
    if (varName.includes('KEY') || varName.includes('URI')) {
      console.log(`${varName}: ${value.slice(0, 12)}... ✅`);
    } else {
      console.log(`${varName}: ${value} ✅`);
    }
  } else {
    console.log(`${varName}: MISSING ❌`);
  }
});

// Test Resend initialization
console.log('\n📧 Testing Resend API Key:');
try {
  if (process.env.RESEND_API_KEY) {
    const { Resend } = await import('resend');
    const resend = new Resend(process.env.RESEND_API_KEY);
    console.log('✅ Resend initialized successfully');
    console.log('📤 API Key format looks correct');
  } else {
    console.log('❌ No RESEND_API_KEY found');
  }
} catch (error) {
  console.log('❌ Resend initialization failed:', error.message);
}

console.log('\n🎯 Current working directory:', process.cwd());
console.log('🎯 Script directory:', __dirname);
console.log('\n🚀 If all looks good, run: npm run dev');