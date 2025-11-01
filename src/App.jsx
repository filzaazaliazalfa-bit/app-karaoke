// ==========================================
// 📁 File: src/App.jsx
// ✅ Versi stabil — Integrasi mixer popup, tanpa scroll
// ==========================================
import React, { useState, useRef } from "react";
import Header from "./components/Header";
import KaraokePlayer from "./components/KaraokePlayer";

function App() {
  const fileInputRef = useRef(null);
  const folderInputRef = useRef(null);
  const [localVideoUrl, setLocalVideoUrl] = useState(null);

  // =============================
  // 🎵 State Daftar Lagu & Lagu Aktif
  // =============================
  const initialSongList = [];
  const [songList, setSongList] = useState(initialSongList);
  const [currentSong, setCurrentSong] = useState({
    ...initialSongList[0],
    videoUrl: "https://www.youtube.com/embed/g3jQ5f7oM7I?autoplay=1",
    lyrics: [],
  });

  // =============================
  // 🔉 State Mixer Popup
  // =============================
  const [showMixer, setShowMixer] = useState(false);
  const [micVolume, setMicVolume] = useState(0.7);
  const [musicVolume, setMusicVolume] = useState(0.8);

  // =============================
  // 📁 Upload Lagu / Folder Lokal
  // =============================
  const handleFilesUpload = (files) => {
    if (!files || files.length === 0) return;

    const newSongs = [];
    for (const file of files) {
      if (file.type.startsWith("video/")) {
        newSongs.push({
          id: Date.now() + Math.random(),
          title: file.name.replace(/\.[^/.]+$/, ""), // hilangkan ekstensi
          artist: "Upload Anda",
          isLocal: true,
          fileObject: file,
        });
      }
    }

    if (newSongs.length > 0) {
      setSongList((prev) => [...newSongs, ...prev]);
      handleSongSelect(newSongs[0]);
    }
  };

  const handleFileUpload = (e) => handleFilesUpload(e.target.files);
  const handleFolderUpload = (e) => handleFilesUpload(e.target.files);

  // =============================
  // ▶️ Ganti Lagu
  // =============================
  const handleSongSelect = (song) => {
    if (song.isLocal && song.fileObject) {
      const url = URL.createObjectURL(song.fileObject);
      setLocalVideoUrl(url);
      setCurrentSong({ ...song, videoUrl: null, lyrics: [] });
    } else {
      setLocalVideoUrl(null);
      setCurrentSong({
        ...song,
        videoUrl: "https://www.youtube.com/embed/g3jQ5f7oM7I?autoplay=1",
        lyrics: [],
      });
    }
  };

  // =============================
  // 📂 Trigger Upload Input
  // =============================
  const triggerFileInput = () => fileInputRef.current?.click();
  const triggerFolderInput = () => folderInputRef.current?.click();

  // =============================
  // 🎚️ Mixer Logic (tidak ganggu playback)
  // =============================
  const toggleMixer = () => setShowMixer((prev) => !prev);

  return (
    <div className="flex flex-col bg-gray-900 text-white h-screen overflow-hidden select-none">
      {/* ================= HEADER ================= */}
      <Header
        triggerUploadFile={triggerFileInput}
        triggerUploadFolder={triggerFolderInput}
        onOpenMixer={toggleMixer}
      />

      {/* ================= KONTEN UTAMA ================= */}
      <main className="flex-grow px-2 pt-[56px] pb-4 overflow-hidden relative">
        <KaraokePlayer
          song={currentSong}
          songList={songList}
          onSongSelect={handleSongSelect}
          localVideoUrl={localVideoUrl}
          micVolume={micVolume}
          musicVolume={musicVolume}
        />

        {/* ================= MIXER POPUP ================= */}
        {showMixer && (
          <div className="mixer-popup animate-popup absolute bottom-24 left-1/2 transform -translate-x-1/2 bg-gray-800/90 border border-gray-700 rounded-2xl p-4 shadow-lg backdrop-blur-lg w-[320px]">
            <h3 className="text-center text-lg font-semibold mb-3">
              🎛️ Audio Mixer
            </h3>

            {/* 🎤 MIC */}
            <div className="mb-3">
              <label className="text-sm font-medium">Mic Volume</label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={micVolume}
                onChange={(e) => setMicVolume(parseFloat(e.target.value))}
                className="mixer-slider mt-1"
              />
            </div>

            {/* 🎵 MUSIC */}
            <div className="mb-4">
              <label className="text-sm font-medium">Music Volume</label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={musicVolume}
                onChange={(e) => setMusicVolume(parseFloat(e.target.value))}
                className="mixer-slider mt-1"
              />
            </div>

            {/* ❌ TUTUP */}
            <button
              onClick={() => setShowMixer(false)}
              className="w-full py-2 bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors"
            >
              Tutup Mixer
            </button>
          </div>
        )}
      </main>

      {/* ================= INPUT FILE TERSEMBUNYI ================= */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUpload}
        className="hidden"
        accept="video/*"
        multiple
      />
      <input
        type="file"
        ref={folderInputRef}
        onChange={handleFolderUpload}
        className="hidden"
        webkitdirectory="true"
        directory="true"
        multiple
      />
    </div>
  );
}

export default App;
