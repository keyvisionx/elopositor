import sharp from 'sharp';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const sourceIcon = path.join(__dirname, 'resources', 'icon-v2.png');
const androidResPath = path.join(__dirname, 'android', 'app', 'src', 'main', 'res');

// Resoluciones para el icono adaptativo foreground
const sizes = [
  { name: 'mdpi', size: 81, folder: 'mipmap-mdpi' },
  { name: 'hdpi', size: 108, folder: 'mipmap-hdpi' },
  { name: 'xhdpi', size: 144, folder: 'mipmap-xhdpi' },
  { name: 'xxhdpi', size: 216, folder: 'mipmap-xxhdpi' },
  { name: 'xxxhdpi', size: 288, folder: 'mipmap-xxxhdpi' },
];

async function updateAdaptiveIcon() {
  try {
    console.log('Actualizando iconos adaptativos...');

    // Actualizar el foreground del icono adaptativo
    for (const { name, size, folder } of sizes) {
      const folderPath = path.join(androidResPath, folder);

      if (!fs.existsSync(folderPath)) {
        fs.mkdirSync(folderPath, { recursive: true });
      }

      const outputPath = path.join(folderPath, 'ic_launcher_foreground.png');

      // El foreground debe ser más grande que el icono regular para los iconos adaptativos
      // Usamos un tamaño más grande y con fondo transparente
      await sharp(sourceIcon)
        .resize(size, size, {
          fit: 'contain',
          background: { r: 255, g: 255, b: 255, alpha: 0 } // Transparente
        })
        .png()
        .toFile(outputPath);

      console.log(`✓ Actualizado foreground ${name} (${size}x${size}): ${outputPath}`);
    }

    console.log('\n✅ Iconos adaptativos actualizados correctamente.');
    console.log('\nPróximos pasos:');
    console.log('1. En Android Studio: Build → Rebuild Project');
    console.log('2. Invalida cache: File → Invalidate Caches → Invalidate and Restart');

  } catch (error) {
    console.error('Error actualizando iconos:', error);
    process.exit(1);
  }
}

updateAdaptiveIcon();
