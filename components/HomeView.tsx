
import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import type { View, AnalysisResult, Prediction, AbacaGrade, AbacaDetails } from '../types';
import BottomNav from './BottomNav';
import CameraView from './CameraView';
import ResultsView from './ResultsView';
import AllGradesView from './AllGradesView'; // Import the new component
import TermsAndConditionsModal from './TermsAndConditionsModal'; // New import
import SearchResultsView from './SearchResultsView'; // New import for search results view
import { getFiberDetails } from '../services/mockFiberService'; // Changed to use mockFiberService
// Add TranslateIcon to the import list
import { InformationCircleIcon, SearchIcon, UploadIcon, CameraIcon, ChevronDownIcon, WrenchScrewdriverIcon, PhotoIcon, TranslateIcon, DocumentTextIcon } from './Icons'; // Removed CaptureIcon
// Import useTranslation and I18nProvider
import { useTranslation, I18nProvider } from '../i18n/i18nContext';
// Import LanguageKey
import { LanguageKey } from '../i18n/translations';
// Fix: Import db for Firebase interactions in AppContent
// Removed `db` import as it's not used directly in `HomeView`, only in `AppContent` in `App.tsx`
// import { db } from '../index'; // db is not used directly in HomeView, but kept if other changes were to happen.

interface GradeItem {
  grade: string;
  price: string;
  imageUrl: string;
}

interface HomeViewProps {
  onCameraClick: () => void;
  onViewAllGradesClick: () => void;
  abacaGrades: GradeItem[];
  pinaGrades: GradeItem[];
  onOpenTermsModal: () => void;
  onViewGradeDetails: (fiberType: 'abaca' | 'pina', grade: string, imageUrl: string) => void; // Changed from onSearchGradeClick
}

// Data is now defined outside HomeView to be accessible by AppContent
// This data is now initial data, managed by App.tsx state and Firebase listeners
// Removed redundant initial data definitions, as they are managed in App.tsx
// const abacaGradesData: GradeItem[] = [
//     { grade: 'S2', price: '$2.80 - $3.10', imageUrl: 'https://placehold.co/300x300/18181b/4ade80/png?text=S2' },
//     { grade: 'G', price: '$2.10 - $2.45', imageUrl: 'https://placehold.co/300x300/18181b/4ade80/png?text=G' },
//     { grade: 'M1', price: '$1.90 - $2.20', imageUrl: 'https://placehold.co/300x300/18181b/4ade80/png?text=M1' },
//     { grade: 'JK', price: '$1.65 - $1.95', imageUrl: 'https://placehold.co/300x300/18181b/4ade80/png?text=JK' },
//     { grade: 'EF', price: '$1.50 - $1.75', imageUrl: 'https://placehold.co/300x300/18181b/4ade80/png?text=EF' },
//     { grade: 'S3', price: '$2.50 - $2.80', imageUrl: 'https://placehold.co/300x300/18181b/4ade80/png?text=S3' },
// ];

// const pinaGradesData: GradeItem[] = [
//     { grade: 'Lino', price: '$20 - $25 /m', imageUrl: 'https://placehold.co/300x300/18181b/facc15/png?text=Lino' },
//     { grade: 'Bastos', price: '$15 - $20 /m', imageUrl: 'https://placehold.co/300x300/18181b/facc15/png?text=Bastos' },
//     { grade: 'Seda', price: '$25 - $30 /m', imageUrl: 'https://placehold.co/300x300/18181b/facc15/png?text=Seda' },
//     { grade: 'Jusi', price: '$18 - $22 /m', imageUrl: 'https://placehold.co/300x300/18181b/facc15/png?text=Jusi' }
// ];


const HomeView: React.FC<HomeViewProps> = ({ onCameraClick, onViewAllGradesClick, abacaGrades, pinaGrades, onOpenTermsModal, onViewGradeDetails }) => {
  const { translate, language, setLanguage } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeGradeType, setActiveGradeType] = useState('abaca');
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [showLanguageDropdown, setShowLanguageDropdown] = useState(false);

  const currentGrades = activeGradeType === 'abaca' ? abacaGrades : pinaGrades;

  const allFiberGrades = useMemo(() => {
    return [
      ...abacaGrades.map(grade => ({ ...grade, type: 'abaca' })),
      ...pinaGrades.map(grade => ({ ...grade, type: 'pina' }))
    ];
  }, [abacaGrades, pinaGrades]);

  const filteredGrades = useMemo(() => {
    if (!searchQuery) return [];
    const lowerCaseQuery = searchQuery.toLowerCase();
    return allFiberGrades.filter(item =>
      item.grade.toLowerCase().includes(lowerCaseQuery)
    );
  }, [searchQuery, allFiberGrades]);


  const handleLanguageChange = (lang: LanguageKey) => {
    setLanguage(lang);
    setShowLanguageDropdown(false);
  };

  return (
    <div className="w-full h-full bg-black text-white flex flex-col font-sans">
      {/* Top Navigation */}
      <header className="py-4 px-0 flex-shrink-0">
        <div className="flex items-center w-full px-2">
          <button onClick={onOpenTermsModal} className="text-gray-400 hover:text-white transition-colors px-0 py-2" aria-label={translate('common.info')}>
            <InformationCircleIcon className="w-7 h-7" />
          </button>
          <div className="relative flex items-center flex-grow ml-1">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <SearchIcon className="w-5 h-5 text-gray-500" />
            </span>
            <input
              type="search"
              placeholder={translate('common.searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-gray-800 border border-gray-700 text-white placeholder-gray-500 text-sm rounded-full focus:ring-green-500 focus:border-green-500 block w-full pl-10 py-2.5 px-0.5 transition-all"
              aria-label={translate('common.searchPlaceholder')}
            />
            {searchQuery && filteredGrades.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-gray-800 border border-gray-700 rounded-lg shadow-lg z-10 max-h-60 overflow-y-auto">
                {filteredGrades.map((item, index) => (
                  <button
                    key={item.grade + item.type + index}
                    onClick={() => {
                      onViewGradeDetails(item.type as 'abaca' | 'pina', item.grade, item.imageUrl);
                      setSearchQuery(''); // Clear search after click
                    }}
                    className="block w-full text-left px-4 py-2 text-sm text-white hover:bg-gray-700 transition-colors"
                  >
                    {item.grade} ({item.type === 'abaca' ? translate('home.abaca') : translate('home.pina')})
                  </button>
                ))}
              </div>
            )}
            {searchQuery && filteredGrades.length === 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-gray-800 border border-gray-700 rounded-lg shadow-lg z-10 p-3 text-sm text-gray-400">
                {translate('common.noSearchResults')}
              </div>
            )}
          </div>
          <div className="relative ml-1">
            <button
              onClick={() => setShowLanguageDropdown(!showLanguageDropdown)}
              className="px-0 py-2 text-gray-400 hover:text-white transition-colors flex items-center"
              aria-label="Select Language"
              aria-expanded={showLanguageDropdown}
            >
              <TranslateIcon className="w-7 h-7" />
              <ChevronDownIcon className={`w-4 h-4 ml-1 transition-transform ${showLanguageDropdown ? 'rotate-180' : ''}`} />
            </button>
            {showLanguageDropdown && (
              <div className="absolute right-0 mt-2 w-32 bg-gray-800 rounded-md shadow-lg z-20">
                <button
                  onClick={() => handleLanguageChange('en')}
                  className={`block w-full text-left px-4 py-2 text-sm rounded-t-md ${language === 'en' ? 'bg-green-600 text-white' : 'text-gray-300 hover:bg-gray-700'}`}
                >
                  {translate('common.english')}
                </button>
                <button
                  onClick={() => handleLanguageChange('tl')}
                  className={`block w-full text-left px-4 py-2 text-sm rounded-b-md ${language === 'tl' ? 'bg-green-600 text-white' : 'text-gray-300 hover:bg-gray-700'}`}
                >
                  {translate('common.tagalog')}
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow flex flex-col items-center px-0 pb-40 overflow-y-auto custom-scrollbar min-h-0">
        <div className="w-full flex justify-around items-center gap-4 px-2 pt-6">
           <button onClick={onCameraClick} className="flex flex-col items-center justify-center py-4 px-2 w-1/2 bg-gray-800 rounded-2xl hover:bg-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-green-500">
             <UploadIcon className="w-10 h-10 text-green-400 mb-2" />
             <span className="font-semibold text-white">{translate('common.upload')}</span>
           </button>
           <button onClick={onCameraClick} className="flex flex-col items-center justify-center py-4 px-2 w-1/2 bg-gray-800 rounded-2xl hover:bg-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-green-500">
             <CameraIcon className="w-10 h-10 text-green-400 mb-2" />
             <span className="font-semibold text-white">{translate('common.scan')}</span>
           </button>
        </div>

        {/* How to Scan Your Fiber Guide */}
        <section className="w-full px-2">
            <h2 className="text-xl font-bold text-gray-200 mt-4 mb-4">{translate('home.howToScanTitle')}</h2>
            <div className="grid grid-cols-1 gap-4">
                <div className="flex items-center py-4 px-2 bg-gray-800 rounded-xl shadow-md">
                    <div className="p-3 bg-green-500/20 rounded-full flex-shrink-0 mr-4">
                        <WrenchScrewdriverIcon className="w-6 h-6 text-green-500" />
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-white">{translate('home.prepareSampleTitle')}</h3>
                        <p className="text-gray-300 text-sm">{translate('home.prepareSampleDesc')}</p>
                    </div>
                </div>
                <div className="flex items-center py-4 px-2 bg-gray-800 rounded-xl shadow-md">
                    <div className="p-3 bg-green-500/20 rounded-full flex-shrink-0 mr-4">
                        <PhotoIcon className="w-6 h-6 text-green-500" />
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-white">{translate('home.frameFiberTitle')}</h3>
                        <p className="text-gray-300 text-sm">{translate('home.frameFiberDesc')}</p>
                    </div>
                </div>
                <div className="flex items-center py-4 px-2 bg-gray-800 rounded-xl shadow-md">
                    <div className="p-3 bg-green-500/20 rounded-full flex-shrink-0 mr-4">
                        <DocumentTextIcon className="w-6 h-6 text-green-500" /> {/* Changed to DocumentTextIcon */}
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-white">{translate('home.tapToScanTitle')}</h3>
                        <p className="text-gray-300 text-sm">{translate('home.tapToScanDesc')}</p>
                    </div>
                </div>
            </div>
        </section>

        <section className="w-full mt-4">
            <div className="px-2">
              <h2 className="text-xl font-bold text-gray-200 mb-2">{translate('home.allGradesTitle')}</h2>
              <div className="flex items-center mb-4 justify-between">
                  <div className="flex items-center bg-gray-800 rounded-full py-1 px-1">
                      <button 
                          onClick={() => setActiveGradeType('abaca')}
                          className={`px-1 py-1 text-sm font-semibold rounded-full transition-colors ${activeGradeType === 'abaca' ? 'bg-green-500 text-white' : 'text-gray-400 hover:bg-gray-700'}`}
                      >
                          {translate('home.abaca')}
                      </button>
                      <button 
                          onClick={() => setActiveGradeType('pina')}
                          className={`px-1 py-1 text-sm font-semibold rounded-full transition-colors ${activeGradeType === 'pina' ? 'bg-green-500 text-white' : 'text-gray-400 hover:bg-gray-700'}`}
                      >
                          {translate('home.pina')}
                      </button>
                  </div>
                  <button
                    onClick={onViewAllGradesClick} // Attach the handler here
                    className="px-1 py-1 text-sm font-semibold text-green-400 hover:text-green-300 transition-colors"
                  >
                    {translate('common.viewAll')}
                  </button>
              </div>
            </div>
            
            <div className="relative">
              <div
                ref={scrollContainerRef}
                className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide px-2"
              >
                {currentGrades.map((item) => (
                  <div key={item.grade} className="relative aspect-square w-40 flex-shrink-0 rounded-2xl overflow-hidden group cursor-pointer shadow-lg">
                    <img src={item.imageUrl} alt={`Fiber grade ${item.grade}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
                    <div className="absolute bottom-0 left-0 py-3 px-1 w-full">
                      <h3 className="text-lg font-bold text-white">{item.grade}</h3>
                      <p className="text-xs text-gray-300">{item.price}</p>
                    </div>
                    <button
                      onClick={() => onViewGradeDetails(activeGradeType as 'abaca' | 'pina', item.grade, item.imageUrl)} // Changed to onViewGradeDetails
                      className="absolute top-2 right-2 py-1.5 px-0.5 bg-black/40 rounded-full backdrop-blur-sm text-white opacity-0 group-hover:opacity-100 transition-opacity"
                      aria-label={translate('common.info')}
                    >
                      <InformationCircleIcon className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
        </section>
      </main>
    </div>
  );
};

// The AppContent and App components were duplicated here from App.tsx.
// They are removed as they should only be defined in App.tsx.

export default HomeView;