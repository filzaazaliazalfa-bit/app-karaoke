// ==========================================
// 📁 File: src/components/KaraokePlayer.jsx
// ✅ Versi Sempurna — Responsive, Search AutoSuggest, Drag Resize (Mobile)
// ==========================================
import React, {
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
} from "react";
import {
  FaPlay,
  FaPause,
  FaForward,
  FaBackward,
  FaRandom,
  FaStop,
  FaSearch,
  FaSlidersH,
} from "react-icons/fa";
import MicMixer from "./MicMixer";

// Fungsi bantu: debounce agar pencarian tidak terlalu cepat
const useDebounce = (value, delay) => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
};

const KaraokePlayer = ({ song, songList, onSongSelect, localVideoUrl }) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [isShuffling, setIsShuffling] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showMixer, setShowMixer] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(-1);
  const [listHeight, setListHeight] = useState(37); // default mobile height

  const videoRef = useRef(null);
  const iframeRef = useRef(null);
  const suggestionRef = useRef(null);
  const startY = useRef(0);
  const startHeight = useRef(0);

  const debouncedQuery = useDebounce(searchQuery, 200);

  const isLocalVideo = song?.isLocal && localVideoUrl;

  const filteredSongs = useMemo(() => {
    const q = debouncedQuery.toLowerCase();
    if (q.length < 3) return songList;
    return songList.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        (s.artist && s.artist.toLowerCase().includes(q)) ||
        (s.originalTitle && s.originalTitle.toLowerCase().includes(q))
    );
  }, [songList, debouncedQuery]);

  // Highlight hasil pencarian
  const highlightMatch = (text) => {
    if (debouncedQuery.length < 3) return text;
    const regex = new RegExp(`(${debouncedQuery})`, "gi");
    return text.replace(regex, `<span class="text-yellow-400 font-semibold">$1</span>`);
  };

  useEffect(() => {
    setIsPlaying(true);
    setSearchQuery("");
  }, [song]);

  const handlePlayPause = () => {
    const video = videoRef.current;
    const iframe = iframeRef.current;
    if (isLocalVideo && video) {
      isPlaying ? video.pause() : video.play();
    } else if (iframe) {
      iframe.src = isPlaying
        ? iframe.src.replace("autoplay=1", "autoplay=0")
        : iframe.src.replace("autoplay=0", "autoplay=1");
    }
    setIsPlaying(!isPlaying);
  };

  const handleStop = () => {
    const video = videoRef.current;
    const iframe = iframeRef.current;
    if (isLocalVideo && video) {
      video.pause();
      video.currentTime = 0;
    } else if (iframe) {
      iframe.src = iframe.src.replace("autoplay=1", "autoplay=0");
      iframe.src = iframe.src;
    }
    setIsPlaying(false);
  };

  const handleNext = () => {
    if (!songList.length) return;
    const currentIndex = songList.findIndex((s) => s.id === song?.id);
    let nextIndex;
    if (isShuffling) {
      do {
        nextIndex = Math.floor(Math.random() * songList.length);
      } while (nextIndex === currentIndex);
    } else {
      nextIndex = (currentIndex + 1) % songList.length;
    }
    onSongSelect(songList[nextIndex]);
  };

  const handlePrev = () => {
    if (!songList.length) return;
    const currentIndex = songList.findIndex((s) => s.id === song?.id);
    const prevIndex = (currentIndex - 1 + songList.length) % songList.length;
    onSongSelect(songList[prevIndex]);
  };

  const handleShuffle = () => setIsShuffling((p) => !p);

  // Video selesai → otomatis next
  useEffect(() => {
    const video = videoRef.current;
    if (video && isLocalVideo) {
      const handleEnded = () => handleNext();
      video.addEventListener("ended", handleEnded);
      return () => video.removeEventListener("ended", handleEnded);
    }
  }, [song, isLocalVideo, isShuffling]);

  // ==== FUNGSI DRAG RESIZE MOBILE ====
  const handleTouchStart = (e) => {
    startY.current = e.touches[0].clientY;
    startHeight.current = listHeight;
  };

  const handleTouchMove = (e) => {
    const deltaY = startY.current - e.touches[0].clientY;
    const newHeight = Math.min(80, Math.max(20, startHeight.current + deltaY / 5));
    setListHeight(newHeight);
  };

  const handleTouchEnd = () => {};

  // Navigasi keyboard di dropdown
  const handleKeyDown = (e) => {
    if (!showSuggestions) return;
    if (e.key === "ArrowDown") {
      setHighlightIndex((i) => (i + 1) % filteredSongs.length);
    } else if (e.key === "ArrowUp") {
      setHighlightIndex((i) =>
        i <= 0 ? filteredSongs.length - 1 : i - 1
      );
    } else if (e.key === "Enter" && highlightIndex >= 0) {
      onSongSelect(filteredSongs[highlightIndex]);
      setShowSuggestions(false);
      setSearchQuery("");
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-2 lg:gap-6 h-full min-h-0 relative">
      {/* PLAYER */}
      <div className="w-full lg:w-7/10 flex flex-col gap-2 min-h-0">
        {/* Judul */}
        <div className="sticky top-0 z-20 backdrop-blur-md bg-gray-800/95 px-6 py-2 rounded-md border border-gray-700 overflow-hidden">
          {song?.title ? (
            <div className="relative w-full h-5">
              <div className="absolute whitespace-nowrap animate-marquee text-sm font-medium text-white">
                {song.title} – {song.artist}
                {song?.isLocal && (
                  <span className="ml-1 text-[11px] text-green-400">(Lokal)</span>
                )}
              </div>
            </div>
          ) : (
            <h1 className="text-sm font-medium text-white">Tidak ada lagu</h1>
          )}
        </div>

        {/* Video */}
        <div className="bg-black rounded-lg shadow-lg w-full flex-grow min-h-[300px] max-h-[80vh]">
          {isLocalVideo ? (
            <video
              ref={videoRef}
              className="w-full h-full object-contain"
              src={localVideoUrl}
              controls
              autoPlay
            />
          ) : (
            song?.videoUrl && (
              <iframe
                ref={iframeRef}
                className="w-full h-full"
                src={`${song.videoUrl}?autoplay=1`}
                title={song.title}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            )
          )}
        </div>

        {/* Kontrol */}
        <div className="flex justify-center items-center gap-2 bg-gray-800/90 py-1.5 rounded-lg border border-gray-700 relative">
          <button onClick={handlePrev} className="p-1 hover:bg-gray-700 rounded-full text-gray-300 text-sm">
            <FaBackward />
          </button>
          <button
            onClick={handlePlayPause}
            className="p-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-full text-sm"
          >
            {isPlaying ? <FaPause /> : <FaPlay />}
          </button>
          <button onClick={handleStop} className="p-1 hover:bg-gray-700 rounded-full text-gray-300 text-sm">
            <FaStop />
          </button>
          <button onClick={handleNext} className="p-1 hover:bg-gray-700 rounded-full text-gray-300 text-sm">
            <FaForward />
          </button>
          <button
            onClick={handleShuffle}
            className={`p-1 rounded-full text-sm ${
              isShuffling
                ? "bg-green-600 text-white"
                : "text-gray-300 hover:bg-gray-700"
            }`}
          >
            <FaRandom />
          </button>
          <button
            onClick={() => setShowMixer(true)}
            className="p-1 hover:bg-gray-700 rounded-full text-gray-300 text-sm ml-2"
          >
            <FaSlidersH />
          </button>
        </div>
      </div>

      {/* ================= DAFTAR LAGU ================= */}
      <div className="w-full lg:w-3/10 min-h-0 relative">
        <div
          className="bg-gray-800/80 border border-gray-700 rounded-2xl h-full flex flex-col"
          onTouchStart={(e) => {
            if (window.innerWidth < 768) handleTouchStart(e);
          }}
          onTouchMove={(e) => {
            if (window.innerWidth < 768) handleTouchMove(e);
          }}
          onTouchEnd={(e) => {
            if (window.innerWidth < 768) handleTouchEnd(e);
          }}
        >
          {window.innerWidth < 768 && (
            <div className="flex justify-center items-center py-1 cursor-grab active:cursor-grabbing">
              <div className="w-12 h-1.5 bg-gray-500/60 rounded-full" />
            </div>
          )}

          {/* HEADER */}
          <div className="px-3 py-2 border-b border-gray-700 sticky top-0 bg-gray-800/90">
            <div className="flex justify-between items-center">
              <h2 className="text-sm font-semibold text-white">🎵 Daftar Lagu</h2>
              <span className="text-[11px] text-gray-400">
                {filteredSongs.length}/{songList.length}
              </span>
            </div>

            {/* SEARCH */}
            <div
              className="relative mt-1"
              ref={suggestionRef}
              onKeyDown={handleKeyDown}
            >
              <FaSearch className="absolute left-2 top-3 text-gray-400 text-sm" />
              <input
                type="text"
                placeholder="Cari lagu (min. 3 huruf)..."
                value={searchQuery}
                onFocus={() => setShowSuggestions(true)}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-gray-900/90 text-sm text-white pl-7 pr-3 py-2 rounded-lg border border-gray-700 focus:ring-2 focus:ring-blue-500/60"
              />

              {showSuggestions && debouncedQuery.length >= 3 && (
                <div className="absolute top-11 left-0 right-0 bg-gray-900 border border-gray-700 rounded-lg shadow-xl max-h-[40vh] overflow-y-auto z-50 animate-fadeIn">
                  {filteredSongs.length > 0 ? (
                    filteredSongs.slice(0, 15).map((s, i) => (
                      <div
                        key={s.id || i}
                        onClick={() => {
                          onSongSelect(s);
                          setShowSuggestions(false);
                          setSearchQuery("");
                        }}
                        className={`px-3 py-2 text-sm border-b border-gray-800 cursor-pointer ${
                          highlightIndex === i
                            ? "bg-blue-600 text-white"
                            : "text-gray-200 hover:bg-gray-700"
                        }`}
                        dangerouslySetInnerHTML={{
                          __html: highlightMatch(`${s.title} - ${s.artist || ""}`),
                        }}
                      />
                    ))
                  ) : (
                    <p className="text-gray-400 text-[11px] italic px-3 py-2 text-center">
                      Tidak ada hasil.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* LIST UTAMA */}
          <div
            className="p-2 space-y-1 overflow-y-auto scroll-touch-area transition-all duration-200"
            style={{
              maxHeight: window.innerWidth < 768 ? `${listHeight}vh` : "70vh",
            }}
            onClick={() => setShowSuggestions(false)}
          >
            {filteredSongs.map((s, i) => (
              <div
                key={s.id || i}
                onClick={() => onSongSelect(s)}
                className={`p-2 rounded-lg cursor-pointer text-xs flex items-center gap-2 ${
                  song?.id === s.id
                    ? "bg-blue-500 text-white"
                    : "bg-gray-700 hover:bg-gray-600 text-gray-200"
                }`}
              >
                <span className="w-4">{i + 1}.</span>
                <p className="truncate">{s.title}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* MIXER MODAL */}
      {showMixer && (
        <div
          className="fixed inset-0 z-[9999] bg-black/50 flex items-center justify-center"
          onClick={() => setShowMixer(false)}
        >
          <div
            className="bg-gray-900/95 p-4 rounded-2xl border border-gray-700 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <MicMixer videoRef={videoRef} />
          </div>
        </div>
      )}
    </div>
  );
};

export default KaraokePlayer;
