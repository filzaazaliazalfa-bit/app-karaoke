// ==========================================
// 📁 File: src/components/Header.jsx
// ✅ Modern + Lucide Icons + Animasi Dropdown Halus (Slide + Blur)
// ==========================================
import React, { useState, useRef, useEffect } from "react";
import {
  Menu,
  Bell,
  PlusCircle,
  Upload,
  FolderUp,
  Search,
  UserCircle2,
} from "lucide-react";

const Header = ({ triggerUploadFile, triggerUploadFolder }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // Tutup dropdown saat klik di luar area
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isFolderSupported =
    !!window.showDirectoryPicker ||
    "webkitdirectory" in document.createElement("input");

  return (
    <header className="fixed top-0 left-0 right-0 flex items-center justify-between py-2 px-4 sm:px-6 bg-gray-900 border-b border-gray-800 z-50 shadow-lg h-[56px] backdrop-blur-md">
      {/* LOGO */}
      <div className="flex items-center space-x-3">
        <Menu
          size={24}
          className="text-gray-400 cursor-pointer hover:text-blue-400 transition-all duration-150"
        />
        <span className="font-extrabold text-lg sm:text-2xl bg-gradient-to-r from-red-500 via-pink-500 to-purple-500 text-transparent bg-clip-text tracking-wider select-none">
          KARAOKE<span className="text-gray-300">TUBE</span>
        </span>
      </div>

      {/* SEARCH BAR (Desktop Only) */}
      <div className="hidden sm:flex w-2/5 max-w-xl relative">
        <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
        <input
          type="text"
          placeholder="Cari lagu karaoke..."
          className="w-full pl-10 pr-4 py-2 border border-gray-700 bg-gray-800/80 text-white rounded-full outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm transition"
        />
      </div>

      {/* AKSI */}
      <div className="flex items-center space-x-4 text-gray-300 relative" ref={menuRef}>
        {/* Notifikasi */}
        <Bell
          size={22}
          className="cursor-pointer hover:text-yellow-400 transition-all duration-150"
        />

        {/* Tombol Upload */}
        <PlusCircle
          size={24}
          onClick={() => setMenuOpen((prev) => !prev)}
          className={`cursor-pointer transition-all duration-150 ${
            menuOpen ? "text-green-400" : "hover:text-green-400"
          }`}
          title="Upload Lagu"
        />

        {/* Dropdown Upload dengan animasi halus */}
        <div
          className={`absolute right-0 top-10 w-44 sm:w-48 text-sm z-50 transform transition-all duration-300 ease-out origin-top-right ${
            menuOpen
              ? "opacity-100 scale-100 translate-y-0"
              : "opacity-0 scale-95 -translate-y-3 pointer-events-none"
          }`}
        >
          <div className="backdrop-blur-md bg-gray-800/90 border border-gray-700 rounded-xl shadow-2xl overflow-hidden">
            <button
              onClick={() => {
                setMenuOpen(false);
                triggerUploadFile();
              }}
              className="flex items-center gap-2 w-full px-4 py-2 hover:bg-gray-700/70 text-white transition-colors duration-150"
            >
              <Upload size={16} /> Upload File
            </button>

            {isFolderSupported && (
              <button
                onClick={() => {
                  setMenuOpen(false);
                  triggerUploadFolder();
                }}
                className="flex items-center gap-2 w-full px-4 py-2 hover:bg-gray-700/70 text-white transition-colors duration-150"
              >
                <FolderUp size={16} /> Upload Folder
              </button>
            )}
          </div>
        </div>

        {/* User */}
        <div className="relative">
          <UserCircle2
            size={30}
            className="text-red-500 cursor-pointer hover:text-red-400 transition-all duration-150"
            title="Profil Pengguna"
          />
        </div>
      </div>
    </header>
  );
};

export default Header;
