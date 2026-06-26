import express from 'express';
import fs from 'fs';
import path from 'path';
import cors from 'cors';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());

// Serve static assets from newspapers directory
app.use('/newspapers', express.static(path.join(__dirname, 'newspapers')));

// API endpoint to list all available newspapers (with robust file date parsing)
app.get('/api/newspapers', (req, res) => {
  const dirPath = path.join(__dirname, 'newspapers');
  if (!fs.existsSync(dirPath)) {
    return res.json([]);
  }

  fs.readdir(dirPath, (err, files) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to read newspapers directory' });
    }

    const newspapers = files
      .filter(file => file.toLowerCase().endsWith('.pdf'))
      .map(file => {
        try {
          const fullPath = path.join(dirPath, file);
          const stats = fs.statSync(fullPath);
          let dateStr = null;

          // Clean filename by replacing dividers (- _ .) with spaces
          const cleanName = file.replace(/\.pdf$/i, '').replace(/[-_.]/g, ' ');

          // 1. Look for DD MM YYYY (e.g. "24 06 2026")
          const pattern1 = /\b(\d{1,2})\s+(\d{1,2})\s+(\d{4})\b/;
          const match1 = cleanName.match(pattern1);
          if (match1) {
            const [_, d, m, y] = match1;
            dateStr = `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
          }
          // 2. Look for YYYY MM DD (e.g. "2026 06 24")
          else {
            const pattern2 = /\b(\d{4})\s+(\d{1,2})\s+(\d{1,2})\b/;
            const match2 = cleanName.match(pattern2);
            if (match2) {
              const [_, y, m, d] = match2;
              dateStr = `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
            }
            // 3. Look for DD MM YY (e.g. "24 06 26")
            else {
              const pattern3 = /\b(\d{1,2})\s+(\d{1,2})\s+(\d{2})\b/;
              const match3 = cleanName.match(pattern3);
              if (match3) {
                const [_, d, m, y] = match3;
                const fullYear = Number(y) < 50 ? `20${y}` : `19${y}`;
                dateStr = `${fullYear}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
              }
            }
          }

          // Fallback to file creation/modification date if no date in filename
          if (!dateStr) {
            const mtime = stats.mtime;
            const y = mtime.getFullYear();
            const m = String(mtime.getMonth() + 1).padStart(2, '0');
            const d = String(mtime.getDate()).padStart(2, '0');
            dateStr = `${y}-${m}-${d}`;
          }

          const [y, m, d] = dateStr.split('-');
          return {
            filename: file,
            date: dateStr,
            url: `/newspapers/${encodeURIComponent(file)}`,
            displayName: `Rajasthan Live - ${d}/${m}/${y}`
          };
        } catch (e) {
          console.error(`Error parsing file ${file}:`, e);
          return null;
        }
      })
      .filter(Boolean)
      // Sort by date descending (newest first)
      .sort((a, b) => b.date.localeCompare(a.date));

    res.json(newspapers);
  });
});

// Serve frontend dist assets in production
app.use(express.static(path.join(__dirname, 'dist')));

// Fallback to index.html for React routing
app.use((req, res) => {
  const indexPath = path.join(__dirname, 'dist', 'index.html');
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.status(404).send('Frontend not built yet. Run npm run build.');
  }
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
