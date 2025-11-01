import React, { useEffect, useRef, useState } from "react";

const MicMixer = ({ videoRef }) => {
  const [micOn, setMicOn] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [gainVal, setGainVal] = useState(1);
  const [lowVal, setLowVal] = useState(0);
  const [midVal, setMidVal] = useState(0);
  const [highVal, setHighVal] = useState(0);
  const [reverbVal, setReverbVal] = useState(0.25);

  const acRef = useRef(null);
  const micNodes = useRef({});
  const streamRef = useRef(null);

  // 🔊 Reverb sederhana
  const createImpulse = (ac, dur = 0.35) => {
    const len = ac.sampleRate * dur;
    const buf = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) {
      const ch = buf.getChannelData(c);
      for (let i = 0; i < len; i++) {
        ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
      }
    }
    return buf;
  };

  // 🔧 Inisialisasi AudioContext global
  useEffect(() => {
    acRef.current =
      acRef.current ||
      new (window.AudioContext || window.webkitAudioContext)({
        latencyHint: "interactive",
      });

    // Pastikan video juga tersambung
    try {
      if (videoRef?.current && !videoRef.current._attached) {
        const vsrc = acRef.current.createMediaElementSource(videoRef.current);
        vsrc.connect(acRef.current.destination);
        videoRef.current._attached = true;
      }
    } catch (e) {
      console.warn("Video audio node sudah tersambung atau gagal:", e);
    }

    return () => {
      // Jangan close context agar tidak ganggu playback
    };
  }, [videoRef]);

  const startMic = async () => {
    try {
      await acRef.current.resume();

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const ac = acRef.current;
      const src = ac.createMediaStreamSource(stream);

      const low = ac.createBiquadFilter();
      low.type = "lowshelf";
      low.frequency.value = 250;

      const mid = ac.createBiquadFilter();
      mid.type = "peaking";
      mid.frequency.value = 1000;
      mid.Q.value = 1;

      const high = ac.createBiquadFilter();
      high.type = "highshelf";
      high.frequency.value = 4000;

      const gain = ac.createGain();

      const dry = ac.createGain();
      const wet = ac.createGain();
      const convolver = ac.createConvolver();
      convolver.buffer = createImpulse(ac, 0.35);

      // 🔗 Hubungkan
      src.connect(low).connect(mid).connect(high).connect(gain);
      gain.connect(dry).connect(ac.destination);
      gain.connect(convolver).connect(wet).connect(ac.destination);

      micNodes.current = { low, mid, high, gain, wet, dry };
      setMicOn(true);
      setErrorMsg("");
    } catch (err) {
      console.error("Mic error:", err);
      setErrorMsg(
        err.name === "NotAllowedError"
          ? "Izin mikrofon diblokir. Aktifkan mic di pengaturan browser."
          : "Gagal mengakses mikrofon. Gunakan HTTPS dan izinkan akses audio."
      );
    }
  };

  const stopMic = () => {
    // Hentikan stream tapi jangan tutup AudioContext
    streamRef.current?.getTracks().forEach((t) => t.stop());
    Object.values(micNodes.current).forEach((n) => n.disconnect());
    micNodes.current = {};
    setMicOn(false);
  };

  // 🔁 Update parameter
  useEffect(() => {
    let frame;
    const loop = () => {
      const n = micNodes.current;
      if (n.gain) {
        n.low.gain.value = lowVal * 15;
        n.mid.gain.value = midVal * 15;
        n.high.gain.value = highVal * 15;
        n.gain.gain.value = gainVal;
        if (n.wet && n.dry) {
          n.wet.gain.value = reverbVal;
          n.dry.gain.value = 1 - reverbVal;
        }
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [lowVal, midVal, highVal, gainVal, reverbVal]);

  return (
    <div className="p-3 bg-gray-900/90 border border-gray-700 rounded-xl shadow-lg">
      <div className="flex items-center justify-between mb-3">
        <span className="font-semibold text-sm text-white">🎤 Mic Mixer</span>
        <button
          onClick={micOn ? stopMic : startMic}
          className={`px-3 py-1 rounded-md text-xs font-medium transition ${
            micOn
              ? "bg-red-600 hover:bg-red-700"
              : "bg-green-600 hover:bg-green-700"
          }`}
        >
          {micOn ? "Matikan Mic" : "Aktifkan Mic"}
        </button>
      </div>

      {errorMsg && (
        <p className="text-red-400 text-xs mb-2 leading-tight">{errorMsg}</p>
      )}

      {/* 🎚️ Horizontal sliders */}
      <div className="flex flex-col space-y-3">
        {[["Gain", gainVal, setGainVal, 0, 2],
          ["Low", lowVal, setLowVal, -1, 1],
          ["Mid", midVal, setMidVal, -1, 1],
          ["High", highVal, setHighVal, -1, 1],
          ["Reverb", reverbVal, setReverbVal, 0, 1],
        ].map(([label, val, setter, min, max]) => (
          <div key={label} className="flex items-center justify-between space-x-3">
            <span className="w-14 text-xs text-gray-300 text-right">{label}</span>
            <input
              type="range"
              min={min}
              max={max}
              step="0.01"
              value={val}
              onChange={(e) => setter(parseFloat(e.target.value))}
              className="w-full accent-blue-400 cursor-pointer appearance-none h-2 rounded-lg bg-gray-700"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default MicMixer;
