import React from 'react';
import type { PatientData } from '../../types';

interface StepProps {
    formData: Partial<PatientData>;
    onPrevStep: () => void;
    onSubmit: (data: PatientData) => void;
}

const primaryButtonClasses = "inline-flex items-center justify-center rounded-lg px-6 py-3 text-base font-medium text-white shadow-sm transition-colors bg-[--primary-600] hover:bg-[--primary-700] disabled:bg-[--primary-400] disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[--primary-500] focus-visible:ring-offset-2";
const secondaryButtonClasses = "inline-flex items-center justify-center rounded-lg px-6 py-3 text-base font-medium text-[--neutral-700] bg-white border border-[--neutral-300] shadow-sm transition-colors hover:bg-[--neutral-100] disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[--primary-500] focus-visible:ring-offset-2";


const ReviewItem: React.FC<{ label: string; value?: string | number | string[] }> = ({ label, value }) => {
    if (!value || (Array.isArray(value) && value.length === 0)) return null;
    return (
        <div className="py-3 sm:grid sm:grid-cols-3 sm:gap-4">
            <dt className="text-sm font-medium text-[--neutral-500]">{label}</dt>
            <dd className="mt-1 text-base text-[--neutral-800] sm:mt-0 sm:col-span-2 whitespace-pre-wrap">
                {Array.isArray(value) ? value.join('; ') : value}
            </dd>
        </div>
    );
};

export const Step4_Review: React.FC<StepProps> = ({ formData, onPrevStep, onSubmit }) => {
    
    const handleSubmit = () => {
        // Type assertion as we expect complete data at this stage
        onSubmit(formData as PatientData);
    };

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-2xl font-bold text-[--neutral-800]">Review Your Information</h2>
                <p className="text-[--neutral-600] mt-1">Please review the details below before submitting for analysis.</p>
            </div>
            
            <div className="border border-[--neutral-200] rounded-lg bg-[--neutral-50] px-4">
                <dl className="divide-y divide-[--neutral-200]">
                    <ReviewItem label="Full Name" value={formData.name} />
                    <ReviewItem label="Age" value={formData.age} />
                    <ReviewItem label="Gender" value={formData.gender} />
                    <ReviewItem label="Medical History" value={formData.medicalHistory} />
                    <ReviewItem label="Symptoms" value={formData.symptoms} />
                </dl>
            </div>


            <div className="flex justify-between pt-4">
                <button onClick={onPrevStep} className={secondaryButtonClasses}>
                    Back
                </button>
                <button onClick={handleSubmit} className={primaryButtonClasses}>
                    Submit for Analysis
                </button>
            </div>
        </div>
    );
};