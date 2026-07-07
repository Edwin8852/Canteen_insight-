const fs = require('fs');
const path = require('path');

function walkSync(dir, filelist = []) {
  fs.readdirSync(dir).forEach(file => {
    const dirFile = path.join(dir, file);
    if (fs.statSync(dirFile).isDirectory()) {
      if (!dirFile.includes('node_modules')) {
        filelist = walkSync(dirFile, filelist);
      }
    } else {
      if (dirFile.endsWith('.jsx')) {
        filelist.push(dirFile);
      }
    }
  });
  return filelist;
}

const files = walkSync('d:/X town/Ai Canteen/Frontend/src');

files.forEach(file => {
  const content = fs.readFileSync(file, 'utf8');
  
  // Find import { ... } from 'lucide-react'
  const importMatch = content.match(/import\s+\{([^}]+)\}\s+from\s+['"]lucide-react['"]/);
  const importedIcons = importMatch 
    ? importMatch[1].split(',').map(i => i.trim()).filter(i => i) 
    : [];

  // Find all <Xxx... tags, assuming they are PascalCase and might be icons
  const tagMatches = [...content.matchAll(/<([A-Z][a-zA-Z0-9]*)/g)];
  const usedPascalTags = [...new Set(tagMatches.map(m => m[1]))];
  
  // Let's find tags used but not imported from anywhere.
  usedPascalTags.forEach(tag => {
    // Check if tag is imported from somewhere
    const isImported = new RegExp(`import\\s+.*?\\b${tag}\\b.*?;?`).test(content) || new RegExp(`import\\s+\\{\\s*.*\\b${tag}\\b.*\\s*\\}\\s+from`).test(content);
    if (!isImported && tag !== 'React' && tag !== 'Fragment' && !['Routes', 'Route', 'Navigate', 'Link'].includes(tag)) {
        console.log(`File: ${file}`);
        console.log(`Possible missing import: ${tag}`);
    }
  });
});
