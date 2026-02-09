
import React from 'react';
import { HEADSHOT_STYLES } from '../constants';
import { HeadshotStyle } from '../types';

interface StyleGridProps {
  selectedStyleId: string | null;
  onSelect: (style: HeadshotStyle) => void;
}

const StyleGrid: React.FC<StyleGridProps> = ({ selectedStyleId, onSelect }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {HEADSHOT_STYLES.map((style) => (
        <button
          key={style.id}
          onClick={() => onSelect(style)}
          className={`relative overflow-hidden rounded-2xl border-2 transition-all group ${
            selectedStyleId === style.id
              ? 'border-indigo-600 ring-2 ring-indigo-600 ring-offset-2'
              : 'border-gray-200 hover:border-indigo-300'
          }`}
        >
          <img
            src={style.previewUrl}
            alt={style.name}
            className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="p-4 text-left">
            <h3 className={`font-semibold ${selectedStyleId === style.id ? 'text-indigo-600' : 'text-gray-900'}`}>
              {style.name}
            </h3>
            <p className="text-xs text-gray-500 mt-1 line-clamp-1">{style.description}</p>
          </div>
          {selectedStyleId === style.id && (
            <div className="absolute top-2 right-2 bg-indigo-600 rounded-full p-1 shadow-lg">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            </div>
          )}
        </button>
      ))}
    </div>
  );
};

export default StyleGrid;
