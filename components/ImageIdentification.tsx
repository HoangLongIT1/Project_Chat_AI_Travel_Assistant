import React, { useState } from 'react';
import { identifyLocationFromImage } from '../services/geminiService';
import { toBase64 } from '../utils/fileUtils';
import { UploadIcon } from './icons/UploadIcon';
import { useLanguage } from '../LanguageContext';

interface ImageIdentificationProps {
  language: string;
}

const ImageIdentification: React.FC<ImageIdentificationProps> = ({ language }) => {
  const { t } = useLanguage();
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [result, setResult] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setResult('');
      setError(null);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    if (!imageFile) {
      setError(t('imageIdentificationError'));
      return;
    }

    setIsLoading(true);
    setResult('');
    setError(null);

    try {
      const base64Image = await toBase64(imageFile);
      const identification = await identifyLocationFromImage(base64Image, imageFile.type, language);
      setResult(identification);
    } catch (err) {
      setError(t('imageIdentificationApiError'));
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const onDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
  }

  const onDrop = (e: React.DragEvent<HTMLLabelElement>) => {
      e.preventDefault();
      const file = e.dataTransfer.files?.[0];
      if (file && file.type.startsWith('image/')) {
        setImageFile(file);
        setResult('');
        setError(null);
        const reader = new FileReader();
        reader.onloadend = () => {
          setImagePreview(reader.result as string);
        };
        reader.readAsDataURL(file);
      }
  }


  return (
    <div>
      <h2 className="text-xl font-bold text-gray-800 mb-2">{t('imageIdentificationTitle')}</h2>
      <p className="text-gray-500 mb-6 text-sm md:text-base">{t('imageIdentificationDescription')}</p>

      {!imagePreview && (
         <label 
            className="flex flex-col items-center justify-center w-full h-64 px-4 transition bg-gray-50 border-2 border-gray-300 border-dashed rounded-xl appearance-none cursor-pointer hover:border-brand-primary hover:bg-brand-light/10 focus:outline-none group"
            onDragOver={onDragOver}
            onDrop={onDrop}
        >
            <span className="flex flex-col items-center space-y-2">
                <div className="p-4 bg-white rounded-full shadow-sm group-hover:scale-110 transition-transform duration-200">
                   <UploadIcon />
                </div>
                <span className="font-medium text-gray-600">
                    {t('imageUploadPrompt')}
                    <span className="text-brand-primary font-semibold underline ml-1">{t('imageUploadBrowse')}</span>
                </span>
                <span className="text-xs text-gray-400">PNG, JPG, WEBP up to 5MB</span>
            </span>
            <input type="file" name="file_upload" className="hidden" accept="image/*" onChange={handleFileChange} />
        </label>
      )}

      {imagePreview && (
        <div className="mt-4 relative group inline-block">
          <img src={imagePreview} alt="Preview" className="max-h-80 rounded-xl shadow-lg border border-gray-200 object-cover" />
          <button 
            onClick={() => {setImagePreview(null); setImageFile(null); setResult('')}} 
            className="absolute top-2 right-2 bg-white/90 text-red-500 hover:text-red-700 p-1.5 rounded-full shadow-md transition-opacity opacity-0 group-hover:opacity-100"
            title={t('imageRemove')}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
      )}
      
      <button
        onClick={handleSubmit}
        disabled={isLoading || !imageFile}
        className="mt-6 w-full bg-gradient-to-r from-brand-primary to-brand-secondary text-white font-bold py-3.5 px-4 rounded-xl hover:shadow-lg hover:opacity-95 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none flex justify-center items-center gap-2"
      >
        {isLoading ? (
          <>
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            <span>{t('imageIdentificationLoading')}</span>
          </>
        ) : (
          t('imageIdentificationButton')
        )}
      </button>

      {error && <div className="mt-4 text-red-600 bg-red-50 border border-red-100 p-4 rounded-xl text-sm flex items-center gap-2">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
        </svg>
        {error}
      </div>}
      
      {result && (
        <div className="mt-8 bg-white border border-brand-light rounded-xl shadow-lg overflow-hidden animate-fade-in-up">
           <div className="bg-brand-light/30 px-6 py-3 border-b border-brand-light/50 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-brand-primary" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
              </svg>
              <h3 className="font-bold text-brand-dark">{t('imageIdentificationResultsTitle')}</h3>
           </div>
           <div className="p-6 prose prose-blue prose-sm max-w-none">
             <div className="whitespace-pre-wrap" dangerouslySetInnerHTML={{ 
                __html: result
                  .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                  .replace(/### (.*?)\n/g, '<h3 class="text-lg font-bold mt-4 mb-2 text-brand-primary">$1</h3>') 
                  .replace(/- (.*?)\n/g, '<li class="ml-4 list-disc">$1</li>')
             }}></div>
           </div>
        </div>
      )}
    </div>
  );
};

export default ImageIdentification;