import { useState, useRef } from "react";
import axios from 'axios';

function App() {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [progress, setProgress] = useState(0);
  const [uploadStats, setUploadStats] = useState({
    speed: '',
    eta: '',
    uploaded: '',
    total: ''
  });

  const [isUploading, setIsUploading] = useState(false);
  const [message, setMessage] = useState('');

  const fileInputRef = useRef(null);
  const folderInputRef = useRef(null);

  const formatBytes = (bytes, decimals = 2) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes','KB','MB','GB','TB'];
    const i = Math.floor(Math.log(bytes)/ Math.log(k));
    return parseFloat((bytes / Math.pow(k,i)).toFixed(dm)) + ' ' + sizes[i];
  };

  const formatETA = (seconds) => {
    if(seconds === Infinity || isNaN(seconds) || seconds <= 0)
      return 'Menghitung estimasi...';
    if(seconds < 60)
      return `File akan selesai terupload dalam ${Math.round(seconds)} detik`;


    const minutes = Math.floor(seconds / 60 );
    const remSeconds = Math.round(seconds % 60);
    return `File akan selesai terupload dalam ${minutes} menit ${remSeconds} detik`;
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setSelectedFiles(files);
    setMessage('');
    setProgress(0);
  };

  const handleUpload = async () => {
    if(selectedFiles.length === 0)
      return;

    const formData = new FormData();
    selectedFiles.forEach((file) => {
      const path = file.webkitRelativePath || file.name;
      formData.append('files[]', file,path);
    });

    setIsUploading(true);
    const startTime = Date.now();

    try {
      await axios.post('http://localhost:3000/upload', formData, {
        onUploadProgress: (progressEvent) => {
          const{loaded,total} = progressEvent;
          const percent = Math.floor((loaded * 100)/ total);
          setProgress(percent);

          const elapsedTime = (Date.now() - startTime) / 1000;
          const currentSpeed = elapsedTime > 0 ? loaded / elapsedTime : 0;
          const remainingBytes = total - loaded;
          const remainingTime = currentSpeed > 0 ? remainingBytes / currentSpeed : 0;

          setUploadStats({
            speed:formatBytes(currentSpeed) + '/detik',
            eta: formatETA(remainingTime),
            uploaded: formatBytes(loaded),
            total: formatBytes(total) 
          });
        },
      });

      setMessage('Upload Berhasil');
    } catch (error) {
      setMessage('❌ Upload Gagal pastikan server. Backend Node.js anda sudah berjalan.');
      console.error(error);
    } finally {
      setIsUploading(false);
    }
  };

  return(
    <div className="min-h-screen bg-gray-900 text-gray-100 flex items-center justify-center p-6">
      <div className="bg-gray-800 p-8 rounded-2xl shadow-xl w-full max-w-lg border border-gray-700">
        <h1 className="text-2xl font-bold mb-6 text-center text-blue-400">File & Folder Uploader</h1>
        
        {/* Pilihan Tombol Input */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <button 
            onClick={() => fileInputRef.current.click()}
            className="flex flex-col items-center justify-center p-4 bg-gray-700 rounded-xl cursor-pointer hover:bg-gray-600 transition border border-dashed border-gray-500 text-sm font-semibold"
          >
            <span>📁 Pilih File</span>
            <input type="file" multiple className="hidden" ref={fileInputRef} onChange={handleFileChange} />
          </button>
          
          <button 
            onClick={() => folderInputRef.current.click()}
            className="flex flex-col items-center justify-center p-4 bg-gray-700 rounded-xl cursor-pointer hover:bg-gray-600 transition border border-dashed border-gray-500 text-sm font-semibold"
          >
            <span>📂 Pilih Folder</span>
            <input 
              type="file" 
              webkitdirectory="true" 
              directory="true" 
              multiple 
              className="hidden" 
              ref={folderInputRef} 
              onChange={handleFileChange} 
            />
          </button>
        </div>

        {/* Info File Terpilih */}
        {selectedFiles.length > 0 && (
          <div className="mb-6 p-4 bg-gray-700/50 rounded-xl text-sm">
            <p className="font-medium text-gray-300">Terpilih: <span className="text-blue-400 font-bold">{selectedFiles.length}</span> item</p>
            <p className="text-xs text-gray-400 mt-1">Total Ukuran: {formatBytes(selectedFiles.reduce((acc, f) => acc + f.size, 0))}</p>
          </div>
        )}

        {/* Tombol Jalankan Upload */}
        <button 
          onClick={handleUpload}
          disabled={isUploading || selectedFiles.length === 0}
          className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-xl transition shadow-lg shadow-blue-600/20 mb-6"
        >
          {isUploading ? 'Sedang Mengunggah...' : 'Mulai Unggah'}
        </button>

        {/* Progress & Statistik Live */}
        {(isUploading || progress > 0) && (
          <div className="space-y-4 border-t border-gray-700 pt-6">
            <div>
              <div className="flex justify-between text-sm font-medium mb-1">
                <span className="text-blue-400">Mengunggah...</span>
                <span className="text-gray-300">{progress}%</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-3 overflow-hidden">
                <div 
                  className="bg-blue-500 h-full transition-all duration-100 rounded-full"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>

            {/* Kotak Informasi Waktu & Kecepatan */}
            <div className="grid grid-cols-2 gap-4 bg-gray-950 p-4 rounded-xl text-xs font-mono border border-gray-800">
              <div>
                <p className="text-gray-500">KECEPATAN</p>
                <p className="text-sm font-bold text-green-400 mt-0.5">{uploadStats.speed || '-'}</p>
              </div>
              <div>
                <p className="text-gray-500">SISA WAKTU (ETA)</p>
                <p className="text-sm font-bold text-yellow-400 mt-0.5">{uploadStats.eta || '-'}</p>
              </div>
              <div className="col-span-2 border-t border-gray-800 pt-2 mt-1">
                <p className="text-gray-500">TERKIRIM</p>
                <p className="text-sm font-bold text-gray-300 mt-0.5">
                  {uploadStats.uploaded && uploadStats.total ? `${uploadStats.uploaded} dari ${uploadStats.total}` : '-'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Pesan Berhasil / Gagal */}
        {message && <p className="text-center text-sm font-medium mt-4">{message}</p>}
      </div>
    </div>
  );
}

export default App;