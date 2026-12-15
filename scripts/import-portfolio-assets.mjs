#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';
import Sharp from 'sharp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration
const MAPPING_FILE = path.join(__dirname, 'portfolio-assets.mapping.json');
const SOURCE_BASE = path.resolve(__dirname, '..', '..', 'first-sense-photos');
const DEST_BASE = path.resolve(__dirname, '..', 'public', 'images', 'projects');

// Parse arguments
const args = process.argv.slice(2);
const isDryRun = !args.includes('--apply');
const projectFilter = args.includes('--project') ? args[args.indexOf('--project') + 1] : null;

let mapping;
try {
  const mappingData = fs.readFileSync(MAPPING_FILE, 'utf-8');
  mapping = JSON.parse(mappingData);
} catch (err) {
  console.error(`Error reading mapping file: ${err.message}`);
  process.exit(1);
}

// Collect all projects
const allProjects = [
  ...Object.values(mapping.projects.png18),
  ...Object.values(mapping.projects.event2),
  ...Object.values(mapping.projects.edm2),
];

// Filter if --project specified
const projectsToProcess = projectFilter
  ? allProjects.filter(p => p.projectId === projectFilter)
  : allProjects;

if (projectFilter && projectsToProcess.length === 0) {
  console.error(`Project not found: ${projectFilter}`);
  process.exit(1);
}

// Results tracking
const results = {
  processed: [],
  failed: [],
  skipped: [],
  startTime: new Date(),
  dryRun: isDryRun,
};

// Utility: Get actual file size in bytes
function getFileSize(filePath) {
  try {
    const stat = fs.statSync(filePath);
    return stat.size;
  } catch (err) {
    return null;
  }
}

// Utility: Check if file exists (case-insensitive on some systems)
function findSourceFile(basePath, relativePath) {
  const fullPath = path.join(basePath, relativePath);
  if (fs.existsSync(fullPath)) {
    return fullPath;
  }

  // Fallback: search case-insensitively
  const dir = path.dirname(fullPath);
  const filename = path.basename(fullPath);
  try {
    const files = fs.readdirSync(dir);
    const match = files.find(f => f.toLowerCase() === filename.toLowerCase());
    if (match) {
      return path.join(dir, match);
    }
  } catch (err) {
    // Ignore
  }
  return null;
}

// Convert HEIC to JPEG using sips (macOS) or Sharp
async function convertHeicToJpeg(inputPath, outputPath, quality = 85) {
  let jpegBuffer = null;

  // Try macOS sips first (most reliable for HEIC format support)
  if (process.platform === 'darwin') {
    try {
      const tempOutput = outputPath + '.tmp.jpg';
      execSync(`sips -s format jpeg -s formatOptions ${quality} "${inputPath}" -o "${tempOutput}"`, {
        stdio: 'pipe',
      });
      jpegBuffer = fs.readFileSync(tempOutput);
      fs.unlinkSync(tempOutput);
    } catch (sipsErr) {
      // Fall through to Sharp if sips fails
    }
  }

  // If sips didn't work, use Sharp
  if (!jpegBuffer) {
    try {
      jpegBuffer = await Sharp(inputPath)
        .autoOrient()
        .jpeg({ quality, progressive: true })
        .toBuffer();
    } catch (err) {
      throw new Error(`HEIC conversion failed (sips and Sharp both unavailable): ${err.message}`);
    }
  }

  // Apply autoOrient to the JPEG buffer to ensure correct orientation
  // This handles both sips and Sharp conversion outputs
  try {
    const orientedBuffer = await Sharp(jpegBuffer)
      .autoOrient()
      .jpeg({ quality, progressive: true })
      .toBuffer();
    return orientedBuffer;
  } catch (err) {
    // If autoOrient fails, return the original buffer
    // (some JPEGs might already be correctly oriented)
    return jpegBuffer;
  }
}

// Convert TIFF to PNG using Sharp
async function convertTiffToPng(inputPath, quality = 9) {
  try {
    const buffer = await Sharp(inputPath)
      .autoOrient()
      .png({ compressionLevel: quality })
      .toBuffer();
    return buffer;
  } catch (err) {
    throw new Error(`TIFF conversion failed: ${err.message}`);
  }
}

// Optimize PNG using Sharp
async function optimizePng(inputPath, maxWidth = null, maxHeight = null, quality = 9) {
  try {
    let transform = Sharp(inputPath)
      .autoOrient()
      .png({ compressionLevel: quality, adaptiveFiltering: true });

    // Get metadata first (after autoOrient to get correct dimensions)
    const metadata = await Sharp(inputPath).autoOrient().metadata();

    // Calculate resize dimensions
    if (maxWidth || maxHeight) {
      const maxDim = maxWidth || maxHeight;
      const currentMax = Math.max(metadata.width, metadata.height);

      if (currentMax > maxDim) {
        if (metadata.width > metadata.height) {
          transform = transform.resize(maxDim, null, { withoutEnlargement: true });
        } else {
          transform = transform.resize(null, maxDim, { withoutEnlargement: true });
        }
      }
    }

    const buffer = await transform.toBuffer();
    return buffer;
  } catch (err) {
    throw new Error(`PNG optimization failed: ${err.message}`);
  }
}

// Optimize JPEG
async function optimizeJpeg(inputPath, maxWidth = null, maxHeight = null, quality = 85) {
  try {
    let transform = Sharp(inputPath)
      .autoOrient()
      .jpeg({ quality, progressive: true });

    const metadata = await Sharp(inputPath).autoOrient().metadata();

    if (maxWidth || maxHeight) {
      const maxDim = maxWidth || maxHeight;
      const currentMax = Math.max(metadata.width, metadata.height);

      if (currentMax > maxDim) {
        if (metadata.width > metadata.height) {
          transform = transform.resize(maxDim, null, { withoutEnlargement: true });
        } else {
          transform = transform.resize(null, maxDim, { withoutEnlargement: true });
        }
      }
    }

    const buffer = await transform.toBuffer();
    return buffer;
  } catch (err) {
    throw new Error(`JPEG optimization failed: ${err.message}`);
  }
}

// Process a single project
async function processProject(project) {
  const projectResult = {
    projectId: project.projectId,
    category: project.category,
    sourceFiles: [],
  };

  for (const sourceFile of project.sourceFiles) {
    const sourcePath = findSourceFile(SOURCE_BASE, sourceFile.path);
    if (!sourcePath) {
      projectResult.sourceFiles.push({
        path: sourceFile.path,
        status: 'NOT_FOUND',
        error: `File not found in source directory`,
      });
      results.failed.push(projectResult);
      continue;
    }

    const originalSize = getFileSize(sourcePath);
    if (originalSize === null) {
      projectResult.sourceFiles.push({
        path: sourceFile.path,
        status: 'ERROR',
        error: `Cannot read file size`,
      });
      continue;
    }

    const destPath = path.join(DEST_BASE, sourceFile.destinationPath);
    const destDir = path.dirname(destPath);

    let optimizedBuffer = null;
    let optimizedSize = 0;
    let conversionError = null;

    try {
      const format = sourceFile.format.toLowerCase();

      // Determine max dimensions based on asset type
      let maxWidth = null;
      let maxHeight = null;
      if (sourceFile.type === 'cover' || sourceFile.destinationPath.includes('cover')) {
        maxWidth = 1600;
      } else if (sourceFile.type === 'gallery') {
        maxWidth = 2560;
      }

      // Process by format
      if (format === 'png') {
        optimizedBuffer = await optimizePng(sourcePath, maxWidth, maxHeight, 9);
      } else if (format === 'jpg' || format === 'jpeg') {
        optimizedBuffer = await optimizeJpeg(sourcePath, maxWidth, maxHeight, 85);
      } else if (format === 'heic') {
        // Convert HEIC to JPEG first (autoOrient is handled in convertHeicToJpeg)
        optimizedBuffer = await convertHeicToJpeg(sourcePath, destPath, 85);
        // Resize the converted buffer if needed (don't re-autoOrient to avoid double rotation)
        if (maxWidth) {
          optimizedBuffer = await Sharp(optimizedBuffer)
            .jpeg({ quality: 85, progressive: true })
            .resize(maxWidth, null, { withoutEnlargement: true })
            .toBuffer();
        }
      } else if (format === 'tif' || format === 'tiff') {
        optimizedBuffer = await convertTiffToPng(sourcePath, 9);
        // Resize the converted buffer if needed (don't re-autoOrient to avoid double rotation)
        if (maxWidth) {
          optimizedBuffer = await Sharp(optimizedBuffer)
            .png({ compressionLevel: 9, adaptiveFiltering: true })
            .resize(maxWidth, null, { withoutEnlargement: true })
            .toBuffer();
        }
      } else {
        throw new Error(`Unsupported format: ${format}`);
      }

      optimizedSize = optimizedBuffer.length;
    } catch (err) {
      conversionError = err.message;
      projectResult.sourceFiles.push({
        path: sourceFile.path,
        format: sourceFile.format,
        originalSize,
        status: 'CONVERSION_FAILED',
        error: conversionError,
      });
      results.failed.push(projectResult);
      continue;
    }

    // Validate optimized output
    if (optimizedSize === 0) {
      projectResult.sourceFiles.push({
        path: sourceFile.path,
        format: sourceFile.format,
        originalSize,
        status: 'VALIDATION_FAILED',
        error: 'Optimized buffer is empty',
      });
      results.failed.push(projectResult);
      continue;
    }

    const savings = originalSize - optimizedSize;
    const savingsPercent = ((savings / originalSize) * 100).toFixed(1);

    projectResult.sourceFiles.push({
      path: sourceFile.path,
      format: sourceFile.format,
      destinationPath: sourceFile.destinationPath,
      originalSize,
      optimizedSize,
      savings,
      savingsPercent: parseFloat(savingsPercent),
      status: 'READY',
      dryRun: isDryRun,
    });

    // Write to destination if not dry-run
    if (!isDryRun) {
      try {
        if (!fs.existsSync(destDir)) {
          fs.mkdirSync(destDir, { recursive: true });
        }
        fs.writeFileSync(destPath, optimizedBuffer);
      } catch (err) {
        projectResult.sourceFiles.push({
          path: sourceFile.path,
          status: 'WRITE_FAILED',
          error: err.message,
        });
        results.failed.push(projectResult);
        continue;
      }
    }
  }

  // Calculate project summary
  const fileResults = projectResult.sourceFiles.filter(f => f.status === 'READY');
  if (fileResults.length === project.sourceFiles.length) {
    projectResult.status = 'SUCCESS';
    projectResult.totalOriginal = fileResults.reduce((sum, f) => sum + f.originalSize, 0);
    projectResult.totalOptimized = fileResults.reduce((sum, f) => sum + f.optimizedSize, 0);
    projectResult.totalSavings = projectResult.totalOriginal - projectResult.totalOptimized;
    projectResult.savingsPercent = ((projectResult.totalSavings / projectResult.totalOriginal) * 100).toFixed(1);
    results.processed.push(projectResult);
  } else {
    projectResult.status = 'PARTIAL_FAILURE';
    results.failed.push(projectResult);
  }

  return projectResult;
}

// Main execution
async function main() {
  console.log('═'.repeat(80));
  console.log('Portfolio Asset Import — Dry Run Report');
  console.log('═'.repeat(80));
  console.log(`Mode: ${isDryRun ? 'DRY RUN (no changes)' : 'APPLY'}`);
  console.log(`Projects to process: ${projectsToProcess.length}/${allProjects.length}`);
  console.log(`Source: ${SOURCE_BASE}`);
  console.log(`Destination: ${DEST_BASE}`);
  console.log('═'.repeat(80));
  console.log('');

  for (const project of projectsToProcess) {
    try {
      await processProject(project);
    } catch (err) {
      console.error(`Error processing project ${project.projectId}: ${err.message}`);
      results.failed.push({
        projectId: project.projectId,
        status: 'FATAL_ERROR',
        error: err.message,
      });
    }
  }

  // Generate report
  const endTime = new Date();
  const duration = ((endTime - results.startTime) / 1000).toFixed(2);

  console.log('═'.repeat(80));
  console.log('DRY RUN RESULTS');
  console.log('═'.repeat(80));
  console.log('');

  // Summary statistics
  const totalOriginal = results.processed.reduce((sum, p) => sum + (p.totalOriginal || 0), 0);
  const totalOptimized = results.processed.reduce((sum, p) => sum + (p.totalOptimized || 0), 0);
  const totalSavings = totalOriginal - totalOptimized;
  const savingsPercent = totalOriginal > 0 ? ((totalSavings / totalOriginal) * 100).toFixed(1) : 0;

  console.log('STATISTICS:');
  console.log(`  Projects processed: ${results.processed.length}`);
  console.log(`  Projects failed: ${results.failed.length}`);
  console.log(`  Total original size: ${(totalOriginal / 1024 / 1024).toFixed(2)} MB`);
  console.log(`  Total optimized size: ${(totalOptimized / 1024 / 1024).toFixed(2)} MB`);
  console.log(`  Total savings: ${(totalSavings / 1024 / 1024).toFixed(2)} MB (${savingsPercent}%)`);
  console.log(`  Processing time: ${duration}s`);
  console.log('');

  // Projects by group
  const pngProjects = results.processed.filter(p => p.sourceFiles.some(f => f.format === 'png'));
  const jpgProjects = results.processed.filter(p => p.sourceFiles.some(f => f.format === 'jpg' || f.format === 'jpeg'));
  const heicProjects = results.processed.filter(p => p.sourceFiles.some(f => f.format === 'heic'));
  const tiffProjects = results.processed.filter(p => p.sourceFiles.some(f => f.format === 'tif' || f.format === 'tiff'));

  console.log('PROJECT GROUP SUMMARY:');
  console.log(`  PNG-based projects: ${pngProjects.length}/18`);
  console.log(`  Event photography projects: ${jpgProjects.length + heicProjects.length}/2`);
  console.log(`  TIFF-based projects: ${tiffProjects.length}/2`);
  console.log('');

  // Detailed project table
  console.log('PROJECT DETAILS:');
  console.log('');
  console.log(
    'ProjectId | Category        | Files | Original | Optimized | Savings | % Saved | Status'
  );
  console.log('-'.repeat(90));

  for (const project of results.processed) {
    const fileCount = project.sourceFiles.filter(f => f.status === 'READY').length;
    const origMB = (project.totalOriginal / 1024 / 1024).toFixed(1);
    const optMB = (project.totalOptimized / 1024 / 1024).toFixed(1);
    const saveMB = (project.totalSavings / 1024 / 1024).toFixed(1);
    console.log(
      `${project.projectId.padEnd(9)} | ${project.category.padEnd(15)} | ${String(fileCount).padEnd(5)} | ` +
        `${origMB.padEnd(8)}MB | ${optMB.padEnd(9)}MB | ${saveMB.padEnd(7)}MB | ` +
        `${project.savingsPercent.padEnd(6)}% | ${project.status}`
    );
  }

  if (results.failed.length > 0) {
    console.log('');
    console.log('FAILED PROJECTS:');
    console.log('');
    for (const failed of results.failed) {
      console.log(`${failed.projectId}: ${failed.status}`);
      if (failed.error) {
        console.log(`  Error: ${failed.error}`);
      }
      if (failed.sourceFiles) {
        for (const file of failed.sourceFiles) {
          if (file.status !== 'READY') {
            console.log(`  ${file.path}: ${file.status}`);
            if (file.error) {
              console.log(`    ${file.error}`);
            }
          }
        }
      }
    }
  }

  console.log('');
  console.log('═'.repeat(80));
  console.log(`Mode: ${isDryRun ? 'DRY RUN — No changes applied' : 'APPLY — Changes written to production'}`);
  console.log('═'.repeat(80));

  // Write JSON report
  const reportPath = path.join(__dirname, '.dry-run-report.json');
  fs.writeFileSync(reportPath, JSON.stringify(results, null, 2));
  console.log(`\nFull report saved to: ${reportPath}`);

  process.exit(results.failed.length > 0 ? 1 : 0);
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
