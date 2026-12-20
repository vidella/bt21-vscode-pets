// Fails packaging if any sprite is missing, so a pet never ships with broken or wrong images.
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '..', 'media', 'images');
const need = ["chimmy-back.png", "chimmy-idle.png", "chimmy-sleep.png", "chimmy-walk-1.png", "chimmy-walk-2.png", "chimmy-worry.png", "chimmy-yay.png", "cooky-back.png", "cooky-idle.png", "cooky-sit.png", "cooky-sleep.png", "cooky-walk.png", "cooky-worry.png", "cooky-yay.png", "koya-back.png", "koya-idle.png", "koya-sleep.png", "koya-walk-1.png", "koya-walk-2.png", "koya-worry.png", "koya-yay.png", "mang-back.png", "mang-idle.png", "mang-sleep.png", "mang-walk-1.png", "mang-walk-2.png", "mang-worry.png", "mang-yay.png", "rj-back.png", "rj-idle.png", "rj-sleep.png", "rj-walk-1.png", "rj-walk-2.png", "rj-worry.png", "rj-yay.png", "shooky-back.png", "shooky-idle.png", "shooky-sleep.png", "shooky-walk-1.png", "shooky-walk-2.png", "shooky-worry.png", "shooky-yay.png", "tata-back.png", "tata-idle.png", "tata-sleep.png", "tata-walk-1.png", "tata-walk-2.png", "tata-worry.png", "tata-yay.png"];
const missing = need.filter(f => !fs.existsSync(path.join(dir, f)));
if (!fs.existsSync(path.join(__dirname, '..', 'icon.png'))) missing.push('icon.png (project root)');
if (missing.length) {
  console.error('Missing art:\n  ' + missing.join('\n  '));
  process.exit(1);
}
console.log('All sprites present.');
