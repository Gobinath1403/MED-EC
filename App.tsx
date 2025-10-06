import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { MultiStepForm } from './components/MultiStepForm';
import { AnalysisResultComponent } from './components/AnalysisResult';
import { Footer } from './components/Footer';
import { analyzeSymptoms } from './services/geminiService';
import type { PatientData, AnalysisResult } from './types';
import { STATES_LANGUAGES } from './constants';

const App: React.FC = () => {
  const [patientData, setPatientData] = useState<PatientData | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  const [selectedState, setSelectedState] = useState<string>(STATES_LANGUAGES[0].name);
  const [language, setLanguage] = useState<string>(STATES_LANGUAGES[0].language);

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<Partial<PatientData>>({
    name: '',
    age: undefined,
    gender: 'Male',
    medicalHistory: '',
    symptoms: [],
  });

  const nextStep = () => setStep(prev => prev + 1);
  const prevStep = () => setStep(prev => prev - 1);
  const resetSteps = () => setStep(1);

  const handleUpdateData = (data: Partial<PatientData>) => {
    setFormData(prev => ({ ...prev, ...data }));
  };
  
  const handleFormSubmit = useCallback(async (data: PatientData) => {
    setIsLoading(true);
    setError(null);
    setAnalysisResult(null);
    setPatientData(data);

    try {
      const result = await analyzeSymptoms(data, language);
      setAnalysisResult(result);
    } catch (err) {
      console.error(err);
      setError('An error occurred while analyzing symptoms. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [language]);

  const handleStateChange = useCallback(async (newStateName: string) => {
    const stateInfo = STATES_LANGUAGES.find(s => s.name === newStateName);
    if (!stateInfo) return;

    const newLanguage = stateInfo.language;
    setSelectedState(newStateName);
    setLanguage(newLanguage);
    
    // If form is in progress, clear language-dependent symptom selections
    if (step <= 4 && !isLoading && !analysisResult) {
        handleUpdateData({ symptoms: [] });
    }

    if (patientData) {
      setIsLoading(true);
      setError(null);
      try {
        const result = await analyzeSymptoms(patientData, newLanguage);
        setAnalysisResult(result);
      } catch (err) {
        console.error(err);
        setError('An error occurred while translating the analysis. Please try again.');
      } finally {
        setIsLoading(false);
      }
    }
  }, [patientData, step, isLoading, analysisResult]);
  
  const handleReset = () => {
    setPatientData(null);
    setAnalysisResult(null);
    setError(null);
    setIsLoading(false);
    resetSteps();
    setFormData({
      name: '',
      age: undefined,
      gender: 'Male',
      medicalHistory: '',
      symptoms: [],
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header selectedState={selectedState} onStateChange={handleStateChange} />
      <main className="flex-grow w-full max-w-5xl mx-auto px-4 py-8 md:py-12">
        {!analysisResult && !isLoading && (
          <MultiStepForm
            step={step}
            formData={formData}
            language={language}
            onUpdateData={handleUpdateData}
            onNextStep={nextStep}
            onPrevStep={prevStep}
            onSubmit={handleFormSubmit}
          />
        )}
        {isLoading && (
          <div className="flex flex-col items-center justify-center text-center p-8">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-[--primary-600] mb-4"></div>
            <h2 className="text-xl font-semibold text-[--neutral-700]">Analyzing Symptoms...</h2>
            <p className="text-[--neutral-500] mt-2">Our AI is processing the information. This may take a moment.</p>
          </div>
        )}
        {error && !isLoading && (
          <div className="text-center p-8 bg-[--red-50] border border-[--red-200] rounded-lg">
            <h2 className="text-xl font-semibold text-[--red-700]">Analysis Failed</h2>
            <p className="text-[--red-600] mt-2">{error}</p>
            <button
              onClick={handleReset}
              className="mt-6 inline-flex items-center justify-center rounded-lg px-6 py-3 text-base font-medium text-white shadow-sm transition-colors bg-[--red-600] hover:bg-[--red-700] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[--red-500] focus-visible:ring-offset-2"
            >
              Try Again
            </button>
          </div>
        )}
        {analysisResult && !isLoading && patientData && (
          <AnalysisResultComponent 
            result={analysisResult} 
            patientData={patientData}
            onReset={handleReset}
          />
        )}
      </main>
      <Footer />
    </div>
  );
};

export default App;