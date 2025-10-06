import React, { useState } from 'react';
import type { PatientData } from '../../types';
import { UserIcon } from '../icons/UserIcon';

interface StepProps {
    formData: Partial<PatientData>;
    onUpdateData: (data: Partial<PatientData>) => void;
    onNextStep: () => void;
}

const inputClasses = "block w-full px-4 py-2 mt-1 text-base text-[--neutral-700] bg-white border border-[--neutral-300] rounded-lg shadow-sm placeholder:text-[--neutral-400] focus:outline-none focus:border-[--primary-400] focus:ring-2 focus:ring-[--primary-500]/20 transition-shadow";
const primaryButtonClasses = "inline-flex items-center justify-center rounded-lg px-6 py-3 text-base font-medium text-white shadow-sm transition-colors bg-[--primary-600] hover:bg-[--primary-700] disabled:bg-[--primary-400] disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[--primary-500] focus-visible:ring-offset-2";


export const Step1_PatientInfo: React.FC<StepProps> = ({ formData, onUpdateData, onNextStep }) => {
    const [name, setName] = useState(formData.name || '');
    const [age, setAge] = useState(formData.age?.toString() || '');
    const [gender, setGender] = useState(formData.gender || 'Male');
    const [error, setError] = useState<string | null>(null);

    const handleNext = () => {
        if (!name || !age) {
            setError('Please fill in your name and age.');
            return;
        }
        setError(null);
        onUpdateData({ name, age: parseInt(age, 10), gender });
        onNextStep();
    };

    return (
        <div className="space-y-8">
            <div className="flex items-center">
                <UserIcon className="h-8 w-8 text-[--primary-600] mr-3" />
                <h2 className="text-2xl font-bold text-[--neutral-800]">Personal Details</h2>
            </div>
            {error && <div className="bg-[--red-50] border-l-4 border-[--red-500] text-[--red-700] p-4 rounded-md" role="alert"><p>{error}</p></div>}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                    <label htmlFor="name" className="block text-sm font-medium text-[--neutral-700]">Full Name *</label>
                    <input type="text" id="name" value={name} onChange={e => setName(e.target.value)} className={inputClasses} required />
                </div>
                <div>
                    <label htmlFor="age" className="block text-sm font-medium text-[--neutral-700]">Age *</label>
                    <input type="number" id="age" value={age} onChange={e => setAge(e.target.value)} className={inputClasses} required min="0" />
                </div>
                <div>
                    <label htmlFor="gender" className="block text-sm font-medium text-[--neutral-700]">Gender *</label>
                    <select id="gender" value={gender} onChange={e => setGender(e.target.value as any)} className={inputClasses}>
                        <option>Male</option>
                        <option>Female</option>
                        <option>Other</option>
                    </select>
                </div>
            </div>
            <div className="text-right pt-4">
                <button onClick={handleNext} className={primaryButtonClasses}>
                    Next
                </button>
            </div>
        </div>
    );
};