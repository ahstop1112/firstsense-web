#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Sharp from 'sharp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PROJECT_DIR = path.resolve(__dirname, '../content/projects');
const IMAGES_DIR = path.resolve(__dirname, '../public/images/projects');

// Map project ID to image format
const projectFormats = {
  b1: 'png', b2: 'png',
  dm1: 'png', dm2: 'png',
  e1: 'jpg', e2: 'jpg',
  f1: 'png', f2: 'png', f3: 'png',
  g1: 'png', g2: 'png', g3: 'png', g4: 'png',
  lg1: 'png', lg2: 'png', lg3: 'png', lg4: 'png', lg5: 'png', lg6: 'png', lg7: 'png',
  w01: 'png', w02: 'png',
};

async function getImageDimensions(imagePath) {
  try {
    const metadata = await Sharp(imagePath).metadata();
    return { width: metadata.width, height: metadata.height };
  } catch (err) {
    console.error(`Error reading dimensions for ${imagePath}: ${err.message}`);
    return null;
  }
}

async function updateProjectJson(projectId, format) {
  const jsonPath = path.join(PROJECT_DIR, `${projectId}.json`);

  if (!fs.existsSync(jsonPath)) {
    console.error(`Project file not found: ${jsonPath}`);
    return false;
  }

  try {
    const content = fs.readFileSync(jsonPath, 'utf-8');
    const project = JSON.parse(content);

    // Get cover image dimensions
    const coverPath = path.join(IMAGES_DIR, projectId, `cover.${format}`);
    const coverDims = await getImageDimensions(coverPath);

    if (!coverDims) {
      console.error(`Could not get dimensions for ${projectId} cover`);
      return false;
    }

    // Update cover
    project.cover.src = `/images/projects/${projectId}/cover.${format}`;
    project.cover.width = coverDims.width;
    project.cover.height = coverDims.height;

    // Update gallery if applicable (e1, e2 event projects)
    if ((projectId === 'e1' || projectId === 'e2') && project.gallery.length === 0) {
      const galleryImages = [];
      for (let i = 0; i < 4; i++) {
        const galleryPath = path.join(IMAGES_DIR, projectId, `gallery-${i}.jpg`);
        if (fs.existsSync(galleryPath)) {
          const dims = await getImageDimensions(galleryPath);
          if (dims) {
            galleryImages.push({
              src: `/images/projects/${projectId}/gallery-${i}.jpg`,
              alt: project.cover.alt,
              width: dims.width,
              height: dims.height,
            });
          }
        }
      }
      if (galleryImages.length > 0) {
        project.gallery = galleryImages;
      }
    }

    // Write back with 2-space indentation
    const updatedContent = JSON.stringify(project, null, 2) + '\n';
    fs.writeFileSync(jsonPath, updatedContent);

    console.log(`✅ Updated ${projectId}: cover.${format} + ${project.gallery.length} gallery images`);
    return true;
  } catch (err) {
    console.error(`Error updating ${projectId}: ${err.message}`);
    return false;
  }
}

async function main() {
  console.log('═'.repeat(80));
  console.log('Updating Project JSON Files');
  console.log('═'.repeat(80));
  console.log('');

  let updated = 0;
  let failed = 0;

  for (const [projectId, format] of Object.entries(projectFormats)) {
    const success = await updateProjectJson(projectId, format);
    if (success) {
      updated++;
    } else {
      failed++;
    }
  }

  console.log('');
  console.log('═'.repeat(80));
  console.log(`Updated: ${updated}/22`);
  console.log(`Failed: ${failed}`);
  console.log('═'.repeat(80));

  process.exit(failed > 0 ? 1 : 0);
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
