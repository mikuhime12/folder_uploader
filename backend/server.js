import express from 'express';
import multer from 'multer';
import cors from 'cors';
import path from 'path';
import fs from 'fs';

const app = express();
app.use(cors()); // Mengizinkan React mengakses backend ini

// Pengaturan folder tempat menyimpan file hasil upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = './uploads';
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    // Mempertahankan struktur folder asli jika ada
    const fullPath = req.body.paths ? req.body.paths : file.originalname;
    const targetPath = path.join('./uploads', fullPath);
    const targetDir = path.dirname(targetPath);

    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }
    cb(null, fullPath);
  }
});

const upload = multer({ storage: storage });

// Endpoint Pintu Belakang untuk menerima file dari React Axios
app.post('/upload', upload.array('files[]'), (req, res) => {
  console.log(`Successfully uploaded ${req.files.length} files.`);
  res.status(200).json({ message: 'Upload berhasil disisi server!' });
});

app.listen(3000, () => {
  console.log('🚀 Server berjalan lancar di port 3000');
});