// src/components/Sidebar.jsx
import React from 'react';

const Sidebar = ({ onSelect }) => {
  const menuItems = [
    { name: 'Beranda', icon: '🏠', action: () => onSelect({title: 'Beranda', artist: ''}) },
    { name: 'Trending', icon: '🔥', action: () => onSelect({title: 'Trending', artist: ''}) },
    { name: 'Koleksi', icon: '📚', action: () => onSelect({title: 'Koleksi', artist: ''}) },
  ];

  const libraryItems = [
    { title: 'Favoritku', icon: '❤️', action: () => onSelect({title: 'Favoritku', artist: ''}) },
    { title: 'Tonton Nanti', icon: '🕒', action: () => onSelect({title: 'Tonton Nanti', artist: ''}) },
    { title: 'Playlist Pop', icon: '🎵', action: () => onSelect({title: 'Playlist Pop', artist: ''}) },
  ];

  return (
    <aside className="w-60 bg-gray-900 pt-4 px-3 shadow-xl border-r border-gray-800 flex-shrink-0 sticky top-[56px] h-[calc(100vh-56px)] overflow-y-auto">
      
      <nav className="border-b border-gray-700 pb-4 mb-4">
        {menuItems.map((item, index) => (
          <div
            key={index}
            onClick={item.action}
            className="flex items-center p-3 my-1 rounded-lg text-lg cursor-pointer text-gray-300 hover:bg-gray-800 hover:text-white transition duration-150"
          >
            <span className="mr-4 text-xl">{item.icon}</span>
            <span>{item.name}</span>
          </div>
        ))}
      </nav>

      <div className="mt-4">
        <h3 className="text-sm font-semibold text-gray-400 uppercase mb-3 px-3">Koleksi</h3>
        {libraryItems.map((item, index) => (
          <div
            key={index}
            onClick={item.action}
            className="flex items-center p-3 my-1 rounded-lg text-base cursor-pointer text-gray-300 hover:bg-gray-800 hover:text-white transition duration-150"
          >
            <span className="mr-4 text-lg">{item.icon}</span>
            <span>{item.title}</span>
          </div>
        ))}
      </div>
    </aside>
  );
};

export default Sidebar;