// Writes src/environments/environment.prod.ts from the API_URL environment variable
// (set it in Vercel > Project Settings > Environment Variables).
// Example: API_URL=https://your-api.onrender.com npm run build
const fs = require('fs');
const path = require('path');

const target = path.join(__dirname, '..', 'src', 'environments', 'environment.prod.ts');
const apiUrl = (process.env.API_URL || '').trim().replace(/\/+$/, '');

if (!apiUrl) {
  const current = fs.readFileSync(target, 'utf8');
  if (/localhost|127\.0\.0\.1/.test(current) && process.env.VERCEL) {
    console.error('API_URL is not set. Add it in Vercel project settings (your deployed API URL) and redeploy.');
    process.exit(1);
  }
  console.log('API_URL not set, keeping environment.prod.ts as is.');
  process.exit(0);
}
if (!/^https?:\/\//.test(apiUrl)) {
  console.error('API_URL must start with http:// or https://');
  process.exit(1);
}
fs.writeFileSync(target, `export const environment = {\n  production: true,\n  apiUrl: '${apiUrl}'\n};\n`);
console.log('environment.prod.ts apiUrl =', apiUrl);
