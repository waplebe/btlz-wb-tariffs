const fs = require('fs');
const path = require('path');

const src = path.join(__dirname, '..', 'migrations');
const dest = path.join(__dirname, '..', 'dist', 'migrations');

if (!fs.existsSync(src)) {
  console.warn('migrations folder not found');
  process.exit(0);
}

fs.mkdirSync(dest, { recursive: true });
for (const name of fs.readdirSync(src)) {
  fs.copyFileSync(path.join(src, name), path.join(dest, name));
}
console.log('Migrations copied to dist/migrations');
