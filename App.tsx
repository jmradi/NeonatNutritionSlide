import React, { useState } from 'react';
import VolumetricPieChart from './components/VolumetricPieChart';
import Controls from './components/Controls';
import Footer from './components/Footer';
import { ChartData } from './types';

function App() {
  // Initial state totals 100%
  const [data, setData] = useState<ChartData[]>([
    {
      id: 'amm',
      name: 'Mélange de NP avec AMM',
      value: 33,
      color: '#4F81BD', // Muted Blue
      darkColor: '#2b5285',
    },
    {
      id: 'standard',
      name: 'Mélange de NP standardisé',
      value: 33,
      color: '#D96BC0', // Orchid Pink
      darkColor: '#963a81',
    },
    {
      id: 'carte',
      name: 'Mélange de NP à la carte',
      value: 34,
      color: '#9BBB59', // Olive Green
      darkColor: '#637a34',
    },
  ]);

  // Logic to handle slider updates while keeping total at 100%
  const handleUpdate = (id: string, newValue: number) => {
    setData((prevData) => {
      // 1. Clamp new value between 0 and 100
      const clampedValue = Math.max(0, Math.min(100, newValue));
      
      // 2. Find the item being changed and the others
      const activeItemIndex = prevData.findIndex((item) => item.id === id);
      const otherItems = prevData.filter((item) => item.id !== id);
      
      // 3. Calculate how much space is left for the other items
      const remainingTotal = 100 - clampedValue;
      
      // 4. Calculate current total of other items to determine proportions
      const currentOthersTotal = otherItems.reduce((sum, item) => sum + item.value, 0);

      const newData = [...prevData];
      
      // Update the active item
      newData[activeItemIndex] = { ...newData[activeItemIndex], value: clampedValue };

      // Distribute remaining total proportionally among others
      otherItems.forEach((otherItem) => {
        const index = newData.findIndex((item) => item.id === otherItem.id);
        let newOtherValue = 0;
        
        if (currentOthersTotal === 0) {
            // If others were 0, split evenly
            newOtherValue = remainingTotal / otherItems.length;
        } else {
            // Proportional split
            const ratio = otherItem.value / currentOthersTotal;
            newOtherValue = remainingTotal * ratio;
        }
        
        newData[index] = { ...newData[index], value: newOtherValue };
      });

      return newData;
    });
  };

  // Logic for direct chart interaction: Trades value between two specific adjacent slices
  const handleTrade = (indexA: number, indexB: number, delta: number) => {
    setData((prev) => {
      const newData = [...prev];
      let valA = newData[indexA].value + delta;
      let valB = newData[indexB].value - delta;

      // Safety clamps to prevent negative values
      // If A goes below 0, B takes the remainder back
      if (valA < 0) {
        valB += valA; 
        valA = 0; 
      }
      // If B goes below 0, A takes the remainder back
      if (valB < 0) { 
        valA += valB; 
        valB = 0; 
      }
      
      // Rounding to avoid floating point drift over time, though Recharts handles floats fine
      // We'll keep full precision in state for smooth dragging
      
      newData[indexA] = { ...newData[indexA], value: valA };
      newData[indexB] = { ...newData[indexB], value: valB };
      
      return newData;
    });
  };

  return (
    // Fixed resolution container as requested (scaled down via CSS transform if screen is smaller, logically)
    // Here we strictly set the container size to 1024x768 and center it.
    <div className="w-[1024px] h-[768px] bg-white shadow-2xl relative overflow-hidden flex flex-col font-sans text-slate-800">
      
      {/* Header */}
      <header className="pt-8 px-12 pb-4">
        <div className="flex items-start gap-6">
            {/* Tablet Icon */}
            <div className="mt-1 p-3 bg-teal-50 border-2 border-teal-600 rounded-lg shrink-0">
                <svg className="w-10 h-10 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 11l-2-2m0 0l2-2m-2 2h8" />
                </svg>
            </div>
            
            <div>
                <h1 className="text-3xl text-gray-700 leading-tight mb-3">
                    Dans votre service, comment se répartissent les 3 types de mélange de nutrition parentérale ?
                </h1>
                <p className="text-xl text-[#1f6ebc] font-bold italic">
                    Faites varier les curseurs pour représenter la répartition des mélanges de NP de votre service.
                </p>
            </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex px-12 relative">
        
        {/* Left: 3D Chart */}
        <div className="flex-1 relative -ml-10 mt-8 z-0">
             {/* Hand Icon Decoration (Top) */}
             <div className="absolute top-0 right-20 z-10 animate-bounce delay-700 pointer-events-none">
                <svg className="w-16 h-16 text-white drop-shadow-md stroke-slate-500 fill-white" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 0V11m0-5.5a1.5 1.5 0 013 0v3m0 0V11" />
                </svg>
             </div>

             <VolumetricPieChart data={data} onTrade={handleTrade} />
             
             {/* Hand Icon Decoration (Bottom) */}
             <div className="absolute bottom-10 right-10 z-10 rotate-180 animate-pulse pointer-events-none">
                <svg className="w-16 h-16 text-white drop-shadow-md stroke-slate-500 fill-white" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 0V11m0-5.5a1.5 1.5 0 013 0v3m0 0V11" />
                </svg>
             </div>
        </div>

        {/* Right: Controls & Legend */}
        <div className="w-[380px] flex flex-col justify-center items-end pr-8 z-10">
          
          <Controls data={data} onUpdate={handleUpdate} />

          <div className="mt-12 w-full flex justify-end">
            <button 
                className="bg-amber-400 hover:bg-amber-500 text-black text-2xl font-bold py-3 px-12 rounded-lg shadow-lg transform transition-transform active:scale-95"
                onClick={() => alert(`Validation:\n${data.map(d => `${d.name}: ${Math.round(d.value)}%`).join('\n')}`)}
            >
                VALIDER
            </button>
          </div>
        </div>
      </main>

      {/* Footer Instructions */}
      <div className="absolute bottom-28 left-12 text-xs text-gray-500 font-semibold">
        NP : nutrition parentérale ; AMM : autorisation de mise sur le marché.
      </div>

      <Footer />
    </div>
  );
}

export default App;