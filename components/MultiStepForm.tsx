import React from 'react';
import type { PatientData } from '../types';
import { Step1_PatientInfo } from './steps/Step1_PatientInfo';
import { Step2_MedicalHistory } from './steps/Step2_MedicalHistory';
import { Step3_Symptoms } from './steps/Step3_Symptoms';
import { Step4_Review } from './steps/Step4_Review';
import { CheckIcon } from './icons/CheckIcon';

interface MultiStepFormProps {
  step: number;
  formData: Partial<PatientData>;
  language: string;
  onUpdateData: (data: Partial<PatientData>) => void;
  onNextStep: () => void;
  onPrevStep: () => void;
  onSubmit: (data: PatientData) => void;
}

const steps = [
  { number: 1, title: "Personal Details" },
  { number: 2, title: "Medical History" },
  { number: 3, title: "Symptoms" },
  { number: 4, title: "Review & Submit" }
];

const ProgressIndicator: React.FC<{ currentStep: number }> = ({ currentStep }) => (
  <div className="mb-12">
    <div className="flex items-center">
      {steps.map((step, index) => (
        <React.Fragment key={step.number}>
          <div className="flex flex-col items-center">
            <div
              className={`flex items-center justify-center w-10 h-10 rounded-full text-lg font-bold transition-all duration-300 ${
                currentStep > step.number 
                  ? 'bg-white text-[--primary-600] border-2 border-[--primary-600]' 
                  : currentStep === step.number
                  ? 'bg-[--primary-600] text-white scale-110'
                  : 'bg-[--neutral-200] text-[--neutral-500]'
              }`}
            >
              {currentStep > step.number ? <CheckIcon className="w-5 h-5" /> : step.number}
            </div>
            <p className={`mt-2 text-xs text-center font-medium transition-colors duration-300 ${currentStep >= step.number ? 'text-[--primary-600]' : 'text-[--neutral-500]'}`}>{step.title}</p>
          </div>
          {index < steps.length - 1 && (
            <div className={`flex-auto border-t-2 transition-colors duration-300 mx-2 ${currentStep > step.number ? 'border-[--primary-600]' : 'border-[--neutral-200]'}`} />
          )}
        </React.Fragment>
      ))}
    </div>
  </div>
);

export const MultiStepForm: React.FC<MultiStepFormProps> = (props) => {
  const { step, formData, onUpdateData, onNextStep, onPrevStep, onSubmit, language } = props;

  return (
    <div className="max-w-4xl mx-auto bg-white p-6 md:p-10 rounded-2xl shadow-lg border border-[--neutral-200]/50">
      <ProgressIndicator currentStep={step} />
      <div className="mt-8">
        {step === 1 && <Step1_PatientInfo formData={formData} onUpdateData={onUpdateData} onNextStep={onNextStep} />}
        {step === 2 && <Step2_MedicalHistory formData={formData} onUpdateData={onUpdateData} onNextStep={onNextStep} onPrevStep={onPrevStep} />}
        {step === 3 && <Step3_Symptoms formData={formData} onUpdateData={onUpdateData} language={language} onNextStep={onNextStep} onPrevStep={onPrevStep} />}
        {step === 4 && <Step4_Review formData={formData} onPrevStep={onPrevStep} onSubmit={onSubmit} />}
      </div>
    </div>
  );
};