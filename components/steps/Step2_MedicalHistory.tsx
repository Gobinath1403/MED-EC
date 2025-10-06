import React, { useState, useMemo } from 'react';
import type { PatientData } from '../../types';

interface StepProps {
    formData: Partial<PatientData>;
    onUpdateData: (data: Partial<PatientData>) => void;
    onNextStep: () => void;
    onPrevStep: () => void;
}

const parseHistory = (history: string = '') => {
    const fields = {
        chronic: '',
        surgeries: '',
        allergies: '',
        medications: '',
    };
    if (!history) return fields;

    const chronicMatch = history.match(/Chronic Illnesses: (.*?)\n/);
    const surgeriesMatch = history.match(/Previous Surgeries or Hospitalizations: (.*?)\n/);
    const allergiesMatch = history.match(/Known Allergies: (.*?)\n/);
    const medicationsMatch = history.match(/Current Medications: (.*)/s);

    if (chronicMatch || surgeriesMatch || allergiesMatch || medicationsMatch) {
        fields.chronic = chronicMatch ? chronicMatch[1].replace('None provided.', '').trim() : '';
        fields.surgeries = surgeriesMatch ? surgeriesMatch[1].replace('None provided.', '').trim() : '';
        fields.allergies = allergiesMatch ? allergiesMatch[1].replace('None provided.', '').trim() : '';
        fields.medications = medicationsMatch ? medicationsMatch[1].replace('None provided.', '').trim() : '';
    } else {
        // If not structured, assume it's a simple string from before
        fields.chronic = history;
    }
    
    return fields;
}

const textareaClasses = "block w-full px-4 py-2 mt-1 text-base text-[--neutral-700] bg-white border border-[--neutral-300] rounded-lg shadow-sm placeholder:text-[--neutral-400] focus:outline-none focus:border-[--primary-400] focus:ring-2 focus:ring-[--primary-500]/20 transition-shadow";
const primaryButtonClasses = "inline-flex items-center justify-center rounded-lg px-6 py-3 text-base font-medium text-white shadow-sm transition-colors bg-[--primary-600] hover:bg-[--primary-700] disabled:bg-[--primary-400] disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[--primary-500] focus-visible:ring-offset-2";
const secondaryButtonClasses = "inline-flex items-center justify-center rounded-lg px-6 py-3 text-base font-medium text-[--neutral-700] bg-white border border-[--neutral-300] shadow-sm transition-colors hover:bg-[--neutral-100] disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[--primary-500] focus-visible:ring-offset-2";


export const Step2_MedicalHistory: React.FC<StepProps> = ({ formData, onUpdateData, onNextStep, onPrevStep }) => {
    
    const initialHistory = useMemo(() => parseHistory(formData.medicalHistory), [formData.medicalHistory]);
    
    const [chronic, setChronic] = useState(initialHistory.chronic);
    const [surgeries, setSurgeries] = useState(initialHistory.surgeries);
    const [allergies, setAllergies] = useState(initialHistory.allergies);
    const [medications, setMedications] = useState(initialHistory.medications);

    const handleNext = () => {
        const historyParts = [
            `Chronic Illnesses: ${chronic.trim() || 'None provided.'}`,
            `Previous Surgeries or Hospitalizations: ${surgeries.trim() || 'None provided.'}`,
            `Known Allergies: ${allergies.trim() || 'None provided.'}`,
            `Current Medications: ${medications.trim() || 'None provided.'}`
        ];
        const medicalHistory = historyParts.join('\n');
        
        onUpdateData({ medicalHistory });
        onNextStep();
    };

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-[--neutral-800] mb-2">Detailed Medical History</h2>
                <p className="text-sm text-[--neutral-600] mb-8">Please provide details about your medical background. This information is optional but helps in providing a more accurate analysis.</p>

                <div className="space-y-4">
                    <div>
                        <label htmlFor="chronic" className="block text-sm font-medium text-[--neutral-700]">Chronic Illnesses</label>
                        <textarea id="chronic" value={chronic} onChange={e => setChronic(e.target.value)} rows={3} className={textareaClasses} placeholder="e.g., Diabetes, Hypertension..."></textarea>
                    </div>
                    <div>
                        <label htmlFor="surgeries" className="block text-sm font-medium text-[--neutral-700]">Previous Surgeries or Hospitalizations</label>
                        <textarea id="surgeries" value={surgeries} onChange={e => setSurgeries(e.target.value)} rows={3} className={textareaClasses} placeholder="e.g., Appendectomy in 2015..."></textarea>
                    </div>
                     <div>
                        <label htmlFor="allergies" className="block text-sm font-medium text-[--neutral-700]">Known Allergies</label>
                        <textarea id="allergies" value={allergies} onChange={e => setAllergies(e.target.value)} rows={2} className={textareaClasses} placeholder="e.g., Penicillin, Peanuts..."></textarea>
                    </div>
                     <div>
                        <label htmlFor="medications" className="block text-sm font-medium text-[--neutral-700]">Current Medications</label>
                        <textarea id="medications" value={medications} onChange={e => setMedications(e.target.value)} rows={3} className={textareaClasses} placeholder="e.g., Metformin 500mg daily..."></textarea>
                    </div>
                </div>
            </div>
            <div className="flex justify-between pt-4">
                <button onClick={onPrevStep} className={secondaryButtonClasses}>
                    Back
                </button>
                <button onClick={handleNext} className={primaryButtonClasses}>
                    Next
                </button>
            </div>
        </div>
    );
};