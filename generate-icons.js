import sharp from 'sharp';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const sourceIcon = path.join(__dirname, 'resources', 'icon-v2.png');
const androidResPath = path.join(__dirname, 'android', 'app', 'src', 'main', 'res');

// Definir las resoluciones necesarias
const sizes = [
  { name: 'mdpi', size: 48, folder: 'mipmap-mdpi' },
  { name: 'hdpi', size: 72, folder: 'mipmap-hdpi' },
  { name: 'xhdpi', size: 96, folder: 'mipmap-xhdpi' },
  { name: 'xxhdpi', size: 144, folder: 'mipmap-xxhdpi' },
  { name: 'xxxhdpi', size: 192, folder: 'mipmap-xxxhdpi' },
];

// También generar un icono de 512x512 para Google Play
const googlePlaySize = 512;

async function generateIcons() {
  try {
    console.log('Iniciando generación de iconos...');

    // Generar iconos para diferentes densidades
    for (const { name, size, folder } of sizes) {
      const folderPath = path.join(androidResPath, folder);

      // Asegurarse de que la carpeta existe
      if (!fs.existsSync(folderPath)) {
        fs.mkdirSync(folderPath, { recursive: true });
      }

      const outputPath = path.join(folderPath, 'ic_launcher.png');

      await sharp(sourceIcon)
        .resize(size, size, {
          fit: 'contain',
          background: { r: 255, g: 255, b: 255, alpha: 0 }
        })
        .png()
        .toFile(outputPath);

      console.log(`✓ Generado icono ${name} (${size}x${size}): ${outputPath}`);
    }

    // Generar icono redondeado (ic_launcher_round.png)
    for (const { name, size, folder } of sizes) {
      const folderPath = path.join(androidResPath, folder);
      const outputPath = path.join(folderPath, 'ic_launcher_round.png');

      const buffer = await sharp(sourceIcon)
        .resize(size, size, {
          fit: 'contain',
          background: { r: 255, g: 255, b: 255, alpha: 0 }
        })
        .png()
        .toBuffer();

      await sharp(buffer)
        .toFile(outputPath);

      console.log(`✓ Generado icono redondeado (${size}x${size}): ${outputPath}`);
    }

    // Generar icono de 512x512 para Google Play (en recursos)
    const googlePlayPath = path.join(__dirname, 'resources', 'google-play-icon-512.png');
    await sharp(sourceIcon)
      .resize(googlePlaySize, googlePlaySize, {
        fit: 'contain',
        background: { r: 255, g: 255, b: 255, alpha: 0 }
      })
      .png()
      .toFile(googlePlayPath);

    console.log(`✓ Generado icono para Google Play (512x512): ${googlePlayPath}`);

    console.log('\n✅ Todos los iconos han sido generados correctamente.');
    console.log('\nPróximos pasos:');
    console.log('1. Para Google Play, usa el archivo: resources/google-play-icon-512.png');
    console.log('2. Los iconos de la app en los dispositivos están en: android/app/src/main/res/mipmap-*/');
    console.log('3. Si usas Capacitor, ejecuta: npx cap sync android');

  } catch (error) {
    console.error('Error generando iconos:', error);
    process.exit(1);
  }
}

generateIcons();
