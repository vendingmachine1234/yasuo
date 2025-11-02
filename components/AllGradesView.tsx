
import React, { useState, useRef } from 'react';
import { useTranslation } from '../i18n/i18nContext';
import { ChevronLeftIcon, InformationCircleIcon } from './Icons';

interface GradeItem {
    grade: string;
    price: string;
    imageUrl: string;
}

interface AllGradesViewProps {
    onBack: () => void;
    abacaGrades: GradeItem[];
    pinaGrades: GradeItem[];
    onViewGradeDetails: (fiberType: 'abaca' | 'pina', grade: string, imageUrl: string) => void;
    onUpdateGradeImage: (fiberType: 'abaca' | 'pina', grade: string, file: File) => void;
}

const AllGradesView: React.FC<AllGradesViewProps> = ({ onBack, abacaGrades, pinaGrades, onViewGradeDetails, onUpdateGradeImage }) => {
    const { translate } = useTranslation();
    const [activeFiberType, setActiveFiberType] = useState<'abaca' | 'pina'>('abaca');
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [uploadingGrade, setUploadingGrade] = useState<{ fiberType: 'abaca' | 'pina', grade: string } | null>(null);

    const handleImageClick = (fiberType: 'abaca' | 'pina', grade: string) => {
        setUploadingGrade({ fiberType, grade });
        fileInputRef.current?.click();
    };

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file && uploadingGrade) {
            try {
                await onUpdateGradeImage(uploadingGrade.fiberType, uploadingGrade.grade, file);
            } catch (error) {
                console.error("Failed to upload image:", error);
                // Optionally show an error message to the user
            } finally {
                setUploadingGrade(null);
                // Clear the file input to allow uploading the same file again
                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
            }
        }
    };

    const renderGradeGrid = (grades: GradeItem[], fiberType: 'abaca' | 'pina') => (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 mt-4">
            {grades.map((item) => {
                const isUploading = uploadingGrade?.fiberType === fiberType && uploadingGrade?.grade === item.grade;
                return (
                    <div 
                        key={item.grade} 
                        className="relative aspect-square rounded-xl overflow-hidden group cursor-pointer"
                        onClick={() => handleImageClick(fiberType, item.grade)} // Make the whole div clickable
                    >
                        {isUploading ? (
                            <div className="absolute inset-0 flex items-center justify-center bg-gray-700/80 z-10">
                                <svg className="animate-spin h-8 w-8 text-green-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                            </div>
                        ) : (
                            <img src={item.imageUrl} alt={`${item.grade} Fiber`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
                        <div className="absolute bottom-0 left-0 py-3 px-1 w-full">
                            <h3 className="text-lg font-bold text-white">{item.grade}</h3>
                            <p className="text-xs text-gray-300">{item.price}</p>
                        </div>
                        {/* Information button, separate from image click to view details */}
                        <button
                          onClick={(e) => {
                              e.stopPropagation(); // Prevent triggering image upload
                              onViewGradeDetails(fiberType, item.grade, item.imageUrl);
                          }}
                          className="absolute top-2 right-2 p-1 bg-black/50 rounded-full backdrop-blur-sm text-white opacity-0 group-hover:opacity-100 transition-opacity"
                          aria-label={translate('common.info')}
                        >
                          <InformationCircleIcon className="w-5 h-5" />
                        </button>
                    </div>
                );
            })}
        </div>
    );

    return (
        <div className="w-full h-full bg-black text-white flex flex-col font-sans">
            {/* Hidden file input */}
            <input 
                type="file" 
                accept="image/*" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                className="hidden" 
            />

            {/* Header */}
            <header className="py-6 px-0 flex-shrink-0">
                <div className="flex items-center">
                    <button onClick={onBack} className="py-2 px-0 text-gray-400 hover:text-white transition-colors pl-2" aria-label={translate('common.back')}>
                        <ChevronLeftIcon className="w-7 h-7" />
                    </button>
                    <h1 className="text-2xl font-bold text-white ml-4">{translate('allGrades.title')}</h1>
                </div>
            </header>

            {/* Main Content - Scrollable */}
            <main className="flex-grow overflow-y-auto custom-scrollbar px-0 pb-6">
                <div className="px-2 mb-6"> {/* Added padding and margin-bottom for spacing */}
                    <div className="flex items-center space-x-4 border-b border-gray-700"> {/* Minimalist tab styling */}
                        <button
                            onClick={() => setActiveFiberType('abaca')}
                            className={`py-2 px-4 text-lg font-semibold transition-colors ${
                                activeFiberType === 'abaca'
                                    ? 'text-green-400 border-b-2 border-green-400'
                                    : 'text-gray-400 hover:text-gray-200'
                            }`}
                        >
                            {translate('home.abaca')}
                        </button>
                        <button
                            onClick={() => setActiveFiberType('pina')}
                            className={`py-2 px-4 text-lg font-semibold transition-colors ${
                                activeFiberType === 'pina'
                                    ? 'text-green-400 border-b-2 border-green-400'
                                    : 'text-gray-400 hover:text-gray-200'
                            }`}
                        >
                            {translate('home.pina')}
                        </button>
                    </div>
                </div>

                {/* Grade Sections based on active tab */}
                <section className="px-2">
                    <h2 className="text-xl font-bold text-gray-200 mb-4">
                        {activeFiberType === 'abaca' ? translate('allGrades.abacaGradesTitle') : translate('allGrades.pinaGradesTitle')}
                    </h2>
                    {activeFiberType === 'abaca' ? renderGradeGrid(abacaGrades, 'abaca') : renderGradeGrid(pinaGrades, 'pina')}
                </section>
            </main>
        </div>
    );
};

export default AllGradesView;