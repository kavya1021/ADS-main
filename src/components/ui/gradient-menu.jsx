import React from 'react';

export default function GradientMenu({ items, activeId, onSelect }) {
  if (!items) {
    // Default items for standalone usage/demo
    items = [
      { id: '1', label: 'Home', icon: '🏠', from: '#a955ff', to: '#ea51ff' },
      { id: '2', label: 'Video', icon: '📹', from: '#56CCF2', to: '#2F80ED' },
      { id: '3', label: 'Photo', icon: '📸', from: '#FF9966', to: '#FF5E62' },
      { id: '4', label: 'Share', icon: '🔗', from: '#80FF72', to: '#7EE8FA' },
      { id: '5', label: 'Tym', icon: '❤️', from: '#ffa9c6', to: '#f434e2' }
    ];
  }

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[5000]">
      <div className="flex justify-center items-center bg-white/10 backdrop-blur-xl border border-white/20 px-6 py-3 rounded-[40px] shadow-2xl">
        <ul className="flex gap-6 p-0 m-0 list-none">
          {items.map((item, idx) => {
            const isActive = activeId === item.id;
            return (
              <li
                key={item.id || idx}
                onClick={() => onSelect && onSelect(item.id)}
                style={{ '--gradient-from': item.from, '--gradient-to': item.to }}
                className={`relative w-[48px] h-[48px] bg-white/10 rounded-full flex items-center justify-center transition-all duration-500 ease-in-out cursor-pointer group ${isActive ? 'w-[140px]' : 'hover:w-[140px]'}`}
              >
                {/* Gradient background on hover/active */}
                <span className={`absolute inset-0 rounded-full bg-[linear-gradient(45deg,var(--gradient-from),var(--gradient-to))] transition-all duration-500 ${isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}></span>
                
                {/* Blur glow */}
                <span className={`absolute top-[5px] inset-x-0 h-full rounded-full bg-[linear-gradient(45deg,var(--gradient-from),var(--gradient-to))] blur-[12px] -z-10 transition-all duration-500 ${isActive ? 'opacity-50' : 'opacity-0 group-hover:opacity-50'}`}></span>

                {/* Icon */}
                <span className={`relative z-10 transition-all duration-500 ${isActive ? 'scale-0' : 'group-hover:scale-0'}`}>
                  <span className="text-xl text-white/70 flex items-center">{item.icon}</span>
                </span>

                {/* Title */}
                <span className={`absolute text-white uppercase tracking-wider text-[10px] font-black transition-all duration-500 scale-0 ${isActive ? 'scale-100' : 'group-hover:scale-100'} delay-100`}>
                  {item.label}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
