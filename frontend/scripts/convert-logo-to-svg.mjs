import Potrace from 'potrace';
import { writeFileSync } from 'fs';
import { join } from 'path';

const logoPath = join(process.cwd(), 'public', 'logo.png');
const outputPath = join(process.cwd(), 'public', 'logo.svg');

Potrace.trace(logoPath, {
  threshold: 128,
  color: 'currentColor',
  background: 'transparent',
}, (err, svg) => {
  if (err) {
    console.error('Erreur:', err);
    process.exit(1);
  }
  writeFileSync(outputPath, svg);
  console.log('Logo converti avec succès:', outputPath);
});
