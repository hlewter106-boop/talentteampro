import fs from 'fs';
import path from 'path';
import archiver from 'archiver';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create extension package
function packageExtension() {
  const output = fs.createWriteStream('talentteam-breakdown-importer.zip');
  const archive = archiver('zip', {
    zlib: { level: 9 } // Maximum compression
  });

  output.on('close', function() {
    console.log('Extension packaged successfully!');
    console.log('Total bytes: ' + archive.pointer());
    console.log('File: talentteam-breakdown-importer.zip');
  });

  archive.on('error', function(err) {
    throw err;
  });

  archive.pipe(output);

  // Add all extension files
  archive.directory('extension/', false);
  
  archive.finalize();
}

packageExtension();