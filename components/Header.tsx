import React from 'react';
import { STATES_LANGUAGES } from '../constants';
import { StethoscopeIcon } from './icons/StethoscopeIcon';

interface HeaderProps {
  selectedState: string;
  onStateChange: (stateName: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ selectedState, onStateChange }) => {
  return (
    <header className="bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-[--neutral-200]">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center max-w-5xl">
        <div className="flex items-center space-x-3">
          <StethoscopeIcon className="h-8 w-8 text-[--primary-600]" />
          <h1 className="text-xl md:text-2xl font-bold text-[--primary-600]">
            MedEC
          </h1>
        </div>
        <div className="relative">
          <select
            value={selectedState}
            onChange={(e) => onStateChange(e.target.value)}
            className="appearance-none block w-full pl-3 pr-8 py-2 text-sm font-medium text-[--neutral-700] bg-[--neutral-100] border border-[--neutral-300] rounded-md shadow-sm focus:outline-none focus:border-[--primary-400] focus:ring-2 focus:ring-[--primary-500]/20 transition-shadow"
          >
            {STATES_LANGUAGES.map((state) => (
              <option key={state.name} value={state.name}>
                {state.name}
              </option>
            ))}
          </select>
           <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-[--neutral-700]">
            <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
          </div>
        </div>
      </div>
    </header>
  );
};