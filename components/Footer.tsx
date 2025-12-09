import React from 'react';

// Simple icon components
const HomeIcon = () => (
  <svg className="w-8 h-8 text-[#5b9bd5]" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
  </svg>
);

const DocIcon = () => (
    <svg className="w-8 h-8 text-[#5b9bd5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 15l2 2 4-4" stroke="#0ea5e9" />
    </svg>
);

const ClockIcon = () => (
    <svg className="w-8 h-8 text-[#5b9bd5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 2a10 10 0 1010 10H12V2z" />
    </svg>
);

const BookIcon = () => (
    <svg className="w-10 h-10 text-[#5b9bd5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
    </svg>
);

const Footer: React.FC = () => {
  return (
    <div className="absolute bottom-0 left-0 right-0 h-24 bg-white border-t border-slate-200 flex items-center px-10 justify-between">
      <div className="flex items-center gap-4">
        <button className="p-2 hover:bg-blue-50 rounded-lg transition-colors">
            <HomeIcon />
        </button>
        
        <button className="px-6 py-2 border-2 border-[#5b9bd5] text-[#5b9bd5] font-semibold rounded-lg hover:bg-[#5b9bd5] hover:text-white transition-colors">
            La NP en néonatologie
        </button>

        <button className="px-6 py-2 border-2 border-[#5b9bd5] text-[#5b9bd5] font-semibold rounded-lg hover:bg-[#5b9bd5] hover:text-white transition-colors">
            La standardisation
        </button>

        <button className="px-6 py-2 bg-[#1f6ebc] text-white font-semibold rounded-lg shadow-md hover:bg-blue-800 transition-colors">
            Les pratiques &<br/>Recommandations
        </button>
      </div>

      <div className="flex items-center gap-6">
        <button className="p-2 hover:bg-slate-50 rounded-full border border-transparent hover:border-slate-200">
            <DocIcon />
        </button>
        <button className="p-2 hover:bg-slate-50 rounded-full border border-transparent hover:border-slate-200">
            <ClockIcon />
        </button>
        <button className="p-2 hover:bg-slate-50 rounded-full border border-transparent hover:border-slate-200">
            <BookIcon />
        </button>
      </div>
    </div>
  );
};

export default Footer;