import React, { useState, useEffect, useRef, useMemo } from 'react';
import type { PatientData } from '../../types';
import { SYMPTOMS_BY_LANGUAGE } from '../../constants';
import { GoogleGenAI, LiveServerMessage, Modality, Blob } from '@google/genai';
import { MicrophoneIcon } from '../icons/MicrophoneIcon';
import { XIcon } from '../icons/XIcon';

// --- Gemini Live API Helpers ---
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function createBlob(data: Float32Array): Blob {
  const l = data.length;
  // Fix: Corrected typo from Int116Array to Int16Array.
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    int16[i] = data[i] * 32768;
  }
  return {
    data: encode(new Uint8Array(int16.buffer)),
    mimeType: 'audio/pcm;rate=16000',
  };
}
// --- End Helpers ---


interface StepProps {
    formData: Partial<PatientData>;
    onUpdateData: (data: Partial<PatientData>) => void;
    onNextStep: () => void;
    onPrevStep: () => void;
    language: string;
}

const parseSymptoms = (symptoms: string[] = []): { [key: string]: string } => {
    const details: { [key: string]: string } = {};
    symptoms.forEach(symptomStr => {
        const match = symptomStr.match(/^(.*?) \(Details: (.*)\)$/);
        if (match) {
            const [, symptom, detail] = match;
            details[symptom] = detail;
        } else {
            details[symptomStr] = '';
        }
    });
    return details;
};

const primaryButtonClasses = "inline-flex items-center justify-center rounded-lg px-6 py-3 text-base font-medium text-white shadow-sm transition-colors bg-[--primary-600] hover:bg-[--primary-700] disabled:bg-[--primary-400] disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[--primary-500] focus-visible:ring-offset-2";
const secondaryButtonClasses = "inline-flex items-center justify-center rounded-lg px-6 py-3 text-base font-medium text-[--neutral-700] bg-white border border-[--neutral-300] shadow-sm transition-colors hover:bg-[--neutral-100] disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[--primary-500] focus-visible:ring-offset-2";


export const Step3_Symptoms: React.FC<StepProps> = ({ formData, onUpdateData, onNextStep, onPrevStep, language }) => {
    const [symptomDetails, setSymptomDetails] = useState<{ [key: string]: string }>({});
    const [error, setError] = useState<string | null>(null);
    const [isRecording, setIsRecording] = useState(false);
    const [recordingTarget, setRecordingTarget] = useState<'new' | string | null>(null);
    const [transcribedText, setTranscribedText] = useState('');
    const [isAudioSupported, setIsAudioSupported] = useState(true);
    const [inputValue, setInputValue] = useState('');
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    const sessionPromiseRef = useRef<Promise<any> | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const mediaStreamRef = useRef<MediaStream | null>(null);
    const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
    const mediaStreamSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
    
    useEffect(() => {
        if (typeof window !== 'undefined' && (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.AudioContext)) {
            setIsAudioSupported(false);
        }
        return () => {
             if (isRecording) stopRecording();
        };
    }, [isRecording]);

    useEffect(() => {
        setSymptomDetails(parseSymptoms(formData.symptoms));
    }, [formData.symptoms, language]);
    
    const stopRecording = () => {
        setIsRecording(false);
        setRecordingTarget(null);
        
        if (sessionPromiseRef.current) {
            sessionPromiseRef.current.then(session => session.close());
            sessionPromiseRef.current = null;
        }

        if (mediaStreamRef.current) {
            mediaStreamRef.current.getTracks().forEach(track => track.stop());
            mediaStreamRef.current = null;
        }

        if (mediaStreamSourceRef.current) mediaStreamSourceRef.current.disconnect();
        if (scriptProcessorRef.current) scriptProcessorRef.current.disconnect();
        if (audioContextRef.current && audioContextRef.current.state !== 'closed') audioContextRef.current.close();
    };

    const startRecording = async (target: 'new' | string) => {
        if (isRecording) return;
        setIsRecording(true);
        setRecordingTarget(target);

        if (target === 'new') {
            setTranscribedText('');
        }
        setError(null);
        
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaStreamRef.current = stream;
            const context = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
            audioContextRef.current = context;

            sessionPromiseRef.current = ai.live.connect({
                model: 'gemini-2.5-flash-native-audio-preview-09-2025',
                callbacks: {
                    onopen: () => {
                        const source = context.createMediaStreamSource(stream);
                        mediaStreamSourceRef.current = source;
                        const processor = context.createScriptProcessor(4096, 1, 1);
                        scriptProcessorRef.current = processor;
                        processor.onaudioprocess = (audioProcessingEvent) => {
                            const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                            const pcmBlob = createBlob(inputData);
                            sessionPromiseRef.current?.then((session) => {
                                session.sendRealtimeInput({ media: pcmBlob });
                            });
                        };
                        source.connect(processor);
                        processor.connect(context.destination);
                    },
                    onmessage: (message: LiveServerMessage) => {
                         if (message.serverContent?.inputTranscription) {
                            const text = message.serverContent.inputTranscription.text;
                            setRecordingTarget(currentTarget => {
                                if (currentTarget === 'new') {
                                    setTranscribedText(prev => (prev + text).replace(/\s+/g, ' ').trimStart());
                                } else if (currentTarget) {
                                    setSymptomDetails(prev => {
                                        const currentDetail = prev[currentTarget] || '';
                                        const newDetail = (currentDetail + text).replace(/\s+/g, ' ').trimStart();
                                        return { ...prev, [currentTarget]: newDetail };
                                    });
                                }
                                return currentTarget;
                            });
                        }
                    },
                    onerror: (e: ErrorEvent) => {
                        console.error('API Error:', e);
                        setError('An error occurred during transcription.');
                        stopRecording();
                    },
                    onclose: (e: CloseEvent) => { /* Handled by stopRecording */ },
                },
                config: { responseModalities: [Modality.AUDIO], inputAudioTranscription: {} },
            });

        } catch (err) {
            console.error("Error starting recording:", err);
            setError("Could not access microphone. Please check your browser permissions.");
            setIsRecording(false);
            setRecordingTarget(null);
        }
    };

    const handleDetailChange = (symptom: string, detail: string) => {
        setSymptomDetails(prev => ({ ...prev, [symptom]: detail }));
    };
    
    const removeSymptom = (symptom: string) => {
        setSymptomDetails(prev => {
            const newDetails = { ...prev };
            delete newDetails[symptom];
            return newDetails;
        });
    };

    const addSymptom = (symptom: string) => {
        const trimmedSymptom = symptom.trim();
        if (trimmedSymptom && !symptomDetails.hasOwnProperty(trimmedSymptom)) {
            setSymptomDetails(prev => ({ ...prev, [trimmedSymptom]: '' }));
        }
        setInputValue('');
        setIsDropdownOpen(false);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setInputValue(value);
        setIsDropdownOpen(!!value.trim());
    };

    const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            addSymptom(inputValue);
        }
    };

    const handleNewSymptomRecordToggle = () => {
        const isRecordingNewSymptom = isRecording && recordingTarget === 'new';
        if (isRecordingNewSymptom) {
            stopRecording();
            setTranscribedText(currentText => {
                if (currentText.trim()) {
                    addSymptom(currentText);
                }
                return ''; 
            });
        } else if (!isRecording) {
            startRecording('new');
        }
    };

    const handleNext = () => {
        if (Object.keys(symptomDetails).length === 0) {
            setError('Please add at least one symptom.');
            return;
        }
        setError(null);
        const formattedSymptoms = Object.entries(symptomDetails).map(([symptom, detail]) => {
            const trimmedDetail = (detail as string)?.trim();
            return trimmedDetail ? `${symptom} (Details: ${trimmedDetail})` : symptom;
        });
        onUpdateData({ symptoms: formattedSymptoms });
        onNextStep();
    };

    const filteredSuggestions = useMemo(() => {
        if (!inputValue) return [];
        return (SYMPTOMS_BY_LANGUAGE[language] || SYMPTOMS_BY_LANGUAGE['en'])
            .filter(symptom => 
                !symptomDetails.hasOwnProperty(symptom) && 
                symptom.toLowerCase().includes(inputValue.toLowerCase())
            );
    }, [inputValue, symptomDetails, language]);

    const isRecordingNewSymptom = isRecording && recordingTarget === 'new';
    const isRecordingExistingSymptom = isRecording && !isRecordingNewSymptom;
    const noSymptomsSelected = Object.keys(symptomDetails).length === 0;

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-[--neutral-800] mb-2">Current Symptoms *</h2>
                <p className="text-sm text-[--neutral-600] mb-6">Select from the list, or type and press Enter to add a custom symptom.</p>
                {error && <div className="bg-[--red-50] border-l-4 border-[--red-500] text-[--red-700] p-4 mb-4 rounded-md" role="alert"><p>{error}</p></div>}
                
                <div className="flex gap-2 items-start">
                    <div className="relative flex-grow">
                        <input
                            type="text"
                            value={inputValue}
                            onChange={handleInputChange}
                            onKeyDown={handleInputKeyDown}
                            onFocus={() => setIsDropdownOpen(true)}
                            onBlur={() => setTimeout(() => setIsDropdownOpen(false), 200)}
                            placeholder="Search symptoms (e.g., Headache, Fatigue)"
                            className="block w-full px-4 py-2 mt-1 text-base text-[--neutral-700] bg-white border border-[--neutral-300] rounded-lg shadow-sm placeholder:text-[--neutral-400] focus:outline-none focus:border-[--primary-400] focus:ring-2 focus:ring-[--primary-500]/20 transition-shadow disabled:bg-gray-100"
                            disabled={isRecording}
                        />
                        {isDropdownOpen && inputValue && filteredSuggestions.length > 0 && (
                            <ul className="absolute z-10 w-full bg-white border border-[--neutral-200] rounded-md mt-1 shadow-lg max-h-60 overflow-y-auto">
                                {filteredSuggestions.map(symptom => (
                                    <li 
                                        key={symptom} 
                                        onMouseDown={() => addSymptom(symptom)}
                                        className="px-4 py-2 text-sm text-[--neutral-700] cursor-pointer hover:bg-[--primary-50]"
                                    >
                                        {symptom}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                    {isAudioSupported ? (
                        <button onClick={handleNewSymptomRecordToggle} 
                            disabled={isRecordingExistingSymptom || !!inputValue}
                            className={`flex mt-1 items-center justify-center px-4 py-2 border rounded-lg shadow-sm text-sm font-medium transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed ${isRecordingNewSymptom ? 'bg-[--red-600] text-white hover:bg-[--red-700]' : 'bg-[--primary-600] text-white hover:bg-[--primary-700]'}`}
                            title="Record a new symptom"
                            aria-label={isRecordingNewSymptom ? 'Stop recording new symptom' : 'Record new symptom by voice'}
                        >
                            <MicrophoneIcon className="h-5 w-5"/>
                            <span className="hidden sm:inline ml-2">{isRecordingNewSymptom ? 'Stop' : 'Record'}</span>
                        </button>
                    ) : (
                      <p className="mt-2 text-sm text-[--red-600] font-medium">Voice input is not supported on this browser.</p>
                    )}
                </div>

                <div className="mt-8">
                    <h3 className="text-md font-bold text-[--neutral-800] mb-3">Selected Symptoms</h3>
                    {isRecordingNewSymptom && (
                         <div className="p-3 mb-4 rounded-lg border bg-[--primary-50] border-[--primary-300] animate-pulse">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-[--neutral-800] italic truncate pr-2" aria-live="polite">
                                    {transcribedText || "Listening for new symptom..."}
                                </span>
                                <div className="flex items-center flex-shrink-0">
                                    <span className="inline-block w-2 h-2 bg-red-500 rounded-full"></span>
                                </div>
                            </div>
                        </div>
                    )}
                    {noSymptomsSelected && !isRecordingNewSymptom ? (
                        <div className="text-sm text-[--neutral-500] bg-[--neutral-50] p-4 rounded-lg border text-center">
                            No symptoms have been added yet.
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {Object.entries(symptomDetails).map(([symptom, detail]) => (
                                <div key={symptom} className="p-4 rounded-lg border bg-[--neutral-50] border-[--neutral-200]">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-base font-medium text-[--neutral-800]">{symptom}</span>
                                        <button onClick={() => removeSymptom(symptom)} className="text-[--neutral-500] hover:text-[--red-600]" title={`Remove ${symptom}`} aria-label={`Remove symptom ${symptom}`}>
                                            <XIcon className="h-4 w-4"/>
                                        </button>
                                    </div>
                                    <div className="relative">
                                        <label htmlFor={`details-${symptom}`} className="sr-only">Details for {symptom}</label>
                                        <textarea 
                                            id={`details-${symptom}`}
                                            value={detail || ''} 
                                            onChange={(e) => handleDetailChange(symptom, e.target.value)} 
                                            rows={2} 
                                            className="block w-full text-sm px-3 py-2 bg-white border border-[--neutral-300] rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-[--primary-400] focus:border-[--primary-400]" 
                                            placeholder={`Optional: add details... (e.g., duration, severity)`} 
                                        />
                                        <button 
                                            onClick={() => isRecording && recordingTarget === symptom ? stopRecording() : startRecording(symptom)} 
                                            disabled={isRecording && recordingTarget !== symptom}
                                            className="absolute top-2 right-2 p-1 text-[--neutral-500] hover:text-[--primary-600] disabled:text-[--neutral-300] disabled:cursor-not-allowed"
                                            title="Record details with your voice"
                                            aria-label={recordingTarget === symptom ? `Stop recording details for ${symptom}` : `Record details for ${symptom}`}
                                        >
                                            <MicrophoneIcon className={`h-5 w-5 ${recordingTarget === symptom ? 'text-[--red-500] animate-pulse' : ''}`} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <div className="flex justify-between pt-4">
                <button onClick={onPrevStep} className={secondaryButtonClasses}>
                    Back
                </button>
                <button 
                  onClick={handleNext} 
                  disabled={noSymptomsSelected}
                  className={primaryButtonClasses}
                >
                    Next
                </button>
            </div>
        </div>
    );
};