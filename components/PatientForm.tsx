import React, { useState, useEffect } from 'react';
import type { PatientData } from '../types';
import { SYMPTOMS_BY_LANGUAGE } from '../constants';
import { UserIcon } from './icons/UserIcon';

interface PatientFormProps {
  onSubmit: (data: PatientData) => void;
  language: string;
}

export const PatientForm: React.FC<PatientFormProps> = ({ onSubmit, language }) => {
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [medicalHistory, setMedicalHistory] = useState('');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setSelectedSymptoms([]);
  }, [language]);

  const symptomsList = SYMPTOMS_BY_LANGUAGE[language] || SYMPTOMS_BY_LANGUAGE['en'];

  const handleSymptomChange = (symptom: string) => {
    setSelectedSymptoms(prev =>
      prev.includes(symptom)
        ? prev.filter(s => s !== symptom)
        : [...prev, symptom]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !age || selectedSymptoms.length === 0) {
      setError('Please fill in all required fields and select at least one symptom.');
      return;
    }
    setError(null);
    onSubmit({
      name,
      age: parseInt(age, 10),
      gender,
      medicalHistory,
      symptoms: selectedSymptoms,
    });
  };

  return (
    <div className="max-w-4xl mx-auto bg-white p-6 md:p-8 rounded-2xl shadow-lg">
      <div className="flex items-center mb-6">
        <UserIcon className="h-8 w-8 text-blue-600 mr-3" />
        <h2 className="text-2xl font-bold text-gray-800">Patient Information & Symptoms</h2>
      </div>
      {error && <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6 rounded-md" role="alert"><p>{error}</p></div>}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700">Full Name *</label>
            <input type="text" id="name" value={name} onChange={e => setName(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" required />
          </div>
          <div>
            <label htmlFor="age" className="block text-sm font-medium text-gray-700">Age *</label>
            <input type="number" id="age" value={age} onChange={e => setAge(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" required min="0" />
          </div>
          <div>
            <label htmlFor="gender" className="block text-sm font-medium text-gray-700">Gender *</label>
            <select id="gender" value={gender} onChange={e => setGender(e.target.value as any)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500">
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="medicalHistory" className="block text-sm font-medium text-gray-700">Brief Medical History (Optional)</label>
          <textarea id="medicalHistory" value={medicalHistory} onChange={e => setMedicalHistory(e.target.value)} rows={3} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" placeholder="e.g., Diabetes, Hypertension, Allergies..."></textarea>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Current Symptoms * <span className="text-xs text-gray-500">(select all that apply)</span></label>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {symptomsList.map(symptom => (
              <label key={symptom} className={`flex items-center p-3 rounded-lg border cursor-pointer transition-colors duration-200 ${selectedSymptoms.includes(symptom) ? 'bg-blue-100 border-blue-500' : 'bg-gray-50 border-gray-200 hover:bg-gray-100'}`}>
                <input type="checkbox" checked={selectedSymptoms.includes(symptom)} onChange={() => handleSymptomChange(symptom)} className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500" />
                <span className="ml-3 text-sm text-gray-700">{symptom}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="text-right">
          <button type="submit" className="inline-flex justify-center py-3 px-6 border border-transparent shadow-sm text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-transform transform hover:scale-105">
            Analyze Symptoms
          </button>
        </div>
      </form>
    </div>
  );
};