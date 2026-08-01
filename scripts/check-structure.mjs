import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const root = path.resolve(import.meta.dirname, '..');
const checks = [
  ['rotas protegidas', 'src/App.jsx', /<Protected\/>/],
  ['login administrativo', 'src/context/AuthContext.jsx', /role !== 'admin'/],
  ['cliente sem token persistido', 'src/lib/tokenStore.js', /let accessToken = null/],
  ['dashboard', 'src/pages/DashboardPage.jsx', /adminApi\.overview/],
  ['usuários', 'src/pages/UsersPage.jsx', /adminApi\.users/],
  ['compras', 'src/pages/BillingPage.jsx', /adminApi\.billing/],
  ['auditoria', 'src/pages/AuditPage.jsx', /adminApi\.audit/],
  ['sistema', 'src/pages/SystemPage.jsx', /adminApi\.system/],
];
let failed = 0;
for (const [label, relative, pattern] of checks) {
  const source = fs.readFileSync(path.join(root, relative), 'utf8');
  const ok = pattern.test(source);
  console.log(`${ok ? 'OK' : 'FAIL'} ${label}`);
  if (!ok) failed += 1;
}
if (failed) process.exit(1);
console.log('Estrutura do frontend administrativo verificada.');
