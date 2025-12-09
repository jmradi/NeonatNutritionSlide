import React from 'react';
import { ChartData } from '../types';

interface Props {
  data: ChartData[];
  onUpdate: (id: string, newValue: number) => void;
}

const Controls: React.FC<Props> = ({ data, onUpdate }) => {
  return (
    <div className="flex flex-col gap-8 w-full max-w-sm">
      {data.map((item) => (
        <div key={item.id} className="relative flex items-center gap-4 bg-white p-3 rounded-lg shadow-sm border border-slate-100">
            
            {/* Color Indicator */}
            <div 
                className="w-12 h-12 rounded-md shadow-inner shrink-0"
                style={{ backgroundColor: item.color }}
            ></div>

            <div className="flex-1">
                <div className="flex justify-between mb-1">
                    <span className="text-sm font-semibold text-slate-700 w-40 leading-tight">{item.name}</span>
                    <span className="text-lg font-bold" style={{ color: item.darkColor }}>{Math.round(item.value)}%</span>
                </div>
                
                {/* Custom Slider */}
                <div className="relative h-6 flex items-center">
                    <input
                        type="range"
                        min="0"
                        max="100"
                        step="1"
                        value={item.value}
                        onChange={(e) => onUpdate(item.id, parseInt(e.target.value))}
                        className="w-full h-2 rounded-lg appearance-none cursor-pointer z-20"
                        style={{
                            background: `linear-gradient(to right, ${item.color} 0%, ${item.color} ${item.value}%, #e2e8f0 ${item.value}%, #e2e8f0 100%)`
                        }}
                    />
                    {/* Thumb style override for webkit is in index.html, but we can't easily style the thumb in inline styles. 
                        The track gradient above gives the visual fill effect.
                    */}
                    <div 
                        className="absolute h-5 w-5 bg-white border-2 rounded-full shadow-md z-10 pointer-events-none transition-all duration-75 ease-out"
                        style={{ 
                            left: `calc(${item.value}% - 10px)`,
                            borderColor: item.darkColor
                        }}
                    />
                </div>
            </div>
        </div>
      ))}
    </div>
  );
};

export default Controls;