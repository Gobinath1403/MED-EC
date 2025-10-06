import React, { useState } from 'react';
import type { AnalysisResult, PatientData } from '../types';
import { Severity } from '../types';
import { HeartbeatIcon } from './icons/HeartbeatIcon';
import { AlertIcon } from './icons/AlertIcon';
import { PillIcon } from './icons/PillIcon';
import { DownloadIcon } from './icons/DownloadIcon';
import { CheckIcon } from './icons/CheckIcon';
import { XIcon } from './icons/XIcon';

// Fix: Declare global types for jspdf and html2canvas to resolve TypeScript errors.
declare global {
  interface Window {
    jspdf: any;
    html2canvas: any;
  }
}

interface AnalysisResultProps {
  result: AnalysisResult;
  patientData: PatientData;
  onReset: () => void;
}

const SeverityPill: React.FC<{ severity: Severity }> = ({ severity }) => {
  const severityStyles = {
    [Severity.Low]: 'bg-[--green-100] text-[--green-800]',
    [Severity.Medium]: 'bg-[--yellow-100] text-[--yellow-800]',
    [Severity.Critical]: 'bg-[--red-100] text-[--red-800]',
  };
  return (
    <span className={`px-4 py-1.5 text-sm font-bold rounded-full ${severityStyles[severity]}`}>
      {severity}
    </span>
  );
};

export const AnalysisResultComponent: React.FC<AnalysisResultProps> = ({ result, patientData, onReset }) => {
  const [reportSections, setReportSections] = useState({
    patientInfo: true,
    possibleConditions: true,
    analysisSummary: true,
    detailedGuidance: true,
  });
  const [showDownloadConfirm, setShowDownloadConfirm] = useState(false);

  const handleSectionChange = (section: keyof typeof reportSections) => {
    setReportSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const handleDownload = () => {
    const { jsPDF } = window.jspdf;
    const reportElement = document.getElementById('report-content');
    if (reportElement) {
        const clonedReport = reportElement.cloneNode(true) as HTMLElement;

        if (!reportSections.patientInfo) {
            (clonedReport.querySelector('#report-patient-details') as HTMLElement)?.style.setProperty('display', 'none', 'important');
        }
        if (!reportSections.possibleConditions) {
            (clonedReport.querySelector('#report-possible-conditions') as HTMLElement)?.style.setProperty('display', 'none', 'important');
        }
        if (!reportSections.analysisSummary) {
            (clonedReport.querySelector('#report-analysis-summary') as HTMLElement)?.style.setProperty('display', 'none', 'important');
        }
        if (!reportSections.detailedGuidance) {
            (clonedReport.querySelector('#report-detailed-info') as HTMLElement)?.style.setProperty('display', 'none', 'important');
        }

        clonedReport.style.position = 'absolute';
        clonedReport.style.left = '-9999px';
        clonedReport.style.top = '0px';
        clonedReport.style.width = reportElement.offsetWidth + 'px';
        document.body.appendChild(clonedReport);

        window.html2canvas(clonedReport, { scale: 2.5, useCORS: true }).then(canvas => {
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();
            
            const canvasAspectRatio = canvas.width / canvas.height;
            
            let imgWidth = pdfWidth - 20;
            let imgHeight = imgWidth / canvasAspectRatio;

            if (imgHeight > pdfHeight - 20) {
              imgHeight = pdfHeight - 20;
              imgWidth = imgHeight * canvasAspectRatio;
            }

            const xOffset = (pdfWidth - imgWidth) / 2;
            
            pdf.addImage(imgData, 'PNG', xOffset, 10, imgWidth, imgHeight);
            
            document.body.removeChild(clonedReport);
            
            pdf.save(`MedEC_Report_${patientData.name.replace(/\s/g, '_')}.pdf`);
        });
    }
  };
  
  const getRecommendation = () => {
    switch (result.severity) {
      case Severity.Low:
        return (
          <div className="bg-[--green-50] p-4 rounded-lg border border-[--green-200]">
            <div className="flex items-center">
                <PillIcon className="h-6 w-6 text-[--green-600] mr-3 flex-shrink-0" />
                <h3 className="font-bold text-lg text-[--green-800]">Recommendation</h3>
            </div>
            <div className="mt-2 pl-9 text-sm space-y-2">
              <div>
                <p className="font-semibold text-[--neutral-700]">Medicine Suggestion:</p>
                <p className="text-[--neutral-600]">{result.recommendation.lowSeverity.medicineSuggestion}</p>
              </div>
              <div>
                <p className="font-semibold text-[--neutral-700]">Self-Care:</p>
                <p className="text-[--neutral-600]">{result.recommendation.lowSeverity.selfCare}</p>
              </div>
            </div>
          </div>
        );
      case Severity.Medium:
        return (
          <div className="bg-[--yellow-50] p-4 rounded-lg border border-[--yellow-200]">
            <div className="flex items-center">
                <HeartbeatIcon className="h-6 w-6 text-[--yellow-600] mr-3 flex-shrink-0" />
                <h3 className="font-bold text-lg text-[--yellow-800]">Recommendation</h3>
            </div>
            <p className="mt-2 pl-9 text-sm text-[--neutral-700]">{result.recommendation.mediumSeverity}</p>
          </div>
        );
      case Severity.Critical:
        return (
          <div className="bg-[--red-50] p-4 rounded-lg border border-[--red-200] animate-pulse">
            <div className="flex items-center">
                <AlertIcon className="h-6 w-6 text-[--red-600] mr-3 flex-shrink-0" />
                <h3 className="font-bold text-lg text-[--red-800]">URGENT: Recommendation</h3>
            </div>
            <p className="mt-2 pl-9 text-sm text-[--neutral-700]">{result.recommendation.criticalSeverity}</p>
          </div>
        );
      default:
        return null;
    }
  };

  const topCondition = result.possibleConditions[0];
  const reportSectionOptions = [
      { key: 'patientInfo', label: 'Patient Information' },
      { key: 'possibleConditions', label: 'Possible Conditions' },
      { key: 'analysisSummary', label: 'Analysis Summary & Recommendation' },
      { key: 'detailedGuidance', label: 'Detailed Guidance' },
  ];

  return (
    <div className="space-y-8">
      {showDownloadConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 transition-opacity" aria-modal="true" role="dialog">
          <div className="bg-white rounded-lg shadow-xl p-6 m-4 max-w-sm w-full">
            <h3 className="text-lg font-bold text-[--neutral-900]">Confirm Download</h3>
            <p className="mt-2 text-sm text-[--neutral-600]">
              Are you sure you want to download the medical report as a PDF?
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowDownloadConfirm(false)}
                className="inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-[--neutral-700] bg-white border border-[--neutral-300] shadow-sm transition-colors hover:bg-[--neutral-100]"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  handleDownload();
                  setShowDownloadConfirm(false);
                }}
                className="inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors bg-[--green-600] hover:bg-[--green-700]"
              >
                Confirm & Download
              </button>
            </div>
          </div>
        </div>
      )}

      <div id="report-content" className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg border border-[--neutral-200]/50">
        {/* Report Header */}
        <div className="flex justify-between items-center pb-4 border-b-2 border-[--neutral-100]">
            <div>
                <h1 className="text-3xl font-bold text-[--primary-600]">MedEC</h1>
                <p className="text-[--neutral-500] text-sm">AI Health Analysis Report</p>
            </div>
            <div className="text-right">
                <p className="text-sm text-[--neutral-500]">Generated on:</p>
                <p className="font-semibold text-[--neutral-600] text-sm">{new Date().toLocaleDateString()}</p>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-x-8 mt-6">
            {/* LEFT COLUMN */}
            <div className="lg:col-span-2 space-y-6">
                <div id="report-patient-details" className="space-y-4">
                    <h2 className="text-lg font-bold text-[--neutral-700] border-b pb-2">Patient Details</h2>
                    <div className="text-sm space-y-2">
                        <div><strong className="text-[--neutral-500] font-medium w-24 inline-block">Patient:</strong> <span className="font-semibold">{patientData.name}</span></div>
                        <div><strong className="text-[--neutral-500] font-medium w-24 inline-block">Age:</strong> <span className="font-semibold">{patientData.age}</span></div>
                        <div><strong className="text-[--neutral-500] font-medium w-24 inline-block">Gender:</strong> <span className="font-semibold">{patientData.gender}</span></div>
                    </div>
                     <div className="text-sm">
                        <strong className="text-[--neutral-500] font-medium">Symptoms Reported:</strong>
                        <p className="text-sm p-3 bg-[--neutral-50] rounded-lg mt-1 border text-[--neutral-600]">{patientData.symptoms.join(', ')}</p>
                    </div>
                    {patientData.medicalHistory && <div className="text-sm">
                        <strong className="text-[--neutral-500] font-medium">Medical History:</strong>
                        <p className="text-sm p-3 bg-[--neutral-50] rounded-lg mt-1 border text-[--neutral-600] whitespace-pre-wrap">{patientData.medicalHistory}</p>
                    </div>}
                </div>
                
                <div id="report-analysis-summary" className="space-y-4 pt-4 border-t border-[--neutral-100]">
                    <h2 className="text-lg font-bold text-[--neutral-700] border-b pb-2">Analysis Summary</h2>
                    <div className="flex items-center gap-4">
                        <strong className="text-[--neutral-500] font-medium">Assessed Severity:</strong>
                        <SeverityPill severity={result.severity} />
                    </div>
                    {getRecommendation()}
                 </div>
            </div>

            {/* RIGHT COLUMN */}
            <div className="lg:col-span-3 space-y-6 mt-6 lg:mt-0">
                <div id="report-possible-conditions">
                     <h2 className="text-lg font-bold text-[--neutral-700] border-b pb-2 mb-4">Possible Conditions</h2>
                     <div className="space-y-3">
                        {result.possibleConditions.map((condition, index) => (
                          <div key={index} className="border border-[--neutral-200]/80 rounded-lg p-3 flex items-center justify-between bg-[--neutral-50]/50">
                            <h4 className="font-bold text-[--primary-800] text-base">{condition.name}</h4>
                             <div className="w-20 text-center ml-2 flex-shrink-0">
                                <div className="text-lg font-bold text-[--primary-700]">
                                     {(condition.confidenceScore * 100).toFixed(0)}%
                                </div>
                                <div className="text-xs text-[--neutral-500] -mt-1">Confidence</div>
                            </div>
                          </div>
                        ))}
                      </div>
                </div>

                {topCondition && (
                    <div id="report-detailed-info" className="space-y-4 pt-4 border-t border-[--neutral-100]">
                        <h3 className="text-lg font-bold text-[--neutral-700]">Detailed Guidance: {topCondition.name}</h3>
                         <div className="bg-[--neutral-50] p-3 rounded-lg border border-[--neutral-200]/80">
                            <h4 className="font-bold text-[--neutral-600]">Explanation</h4>
                            <p className="text-[--neutral-600] mt-1 text-sm">{topCondition.explanation}</p>
                        </div>
                        <div className="bg-[--neutral-50] p-3 rounded-lg border border-[--neutral-200]/80">
                            <h4 className="font-bold text-[--neutral-600]">Prevention Tips</h4>
                            <ul className="list-disc list-inside text-[--neutral-600] mt-1 text-sm space-y-1">
                                {topCondition.prevention.map((tip, i) => <li key={i}>{tip}</li>)}
                            </ul>
                        </div>
                         <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                             <div className="bg-[--green-50] p-3 rounded-lg border border-[--green-200]">
                                 <h4 className="font-bold text-[--green-800] flex items-center text-base"><CheckIcon className="h-5 w-5 mr-2"/>Do's</h4>
                                 <ul className="list-disc list-inside text-sm text-[--green-800]/90 mt-2 space-y-1 pl-1">
                                   {topCondition.dos.map((item, i) => <li key={i}>{item}</li>)}
                                 </ul>
                             </div>
                             <div className="bg-[--red-50] p-3 rounded-lg border border-[--red-200]">
                                 <h4 className="font-bold text-[--red-800] flex items-center text-base"><XIcon className="h-5 w-5 mr-2"/>Don'ts</h4>
                                 <ul className="list-disc list-inside text-sm text-[--red-800]/90 mt-2 space-y-1 pl-1">
                                   {topCondition.donts.map((item, i) => <li key={i}>{item}</li>)}
                                 </ul>
                             </div>
                         </div>
                    </div>
                )}
            </div>
        </div>

        {/* Report Footer */}
        <div className="mt-6 pt-4 border-t text-center text-xs text-[--neutral-400]">
            <p><strong>Disclaimer:</strong> This is an AI-generated report and not a substitute for professional medical advice. Please consult a qualified healthcare provider for any health concerns.</p>
            <p className="mt-1">Report Generated by MedEC AI</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto bg-white p-6 rounded-2xl shadow-lg border border-[--neutral-200]/50">
        <h3 className="text-lg font-bold text-[--neutral-800]">Customize PDF Report</h3>
        <p className="text-sm text-[--neutral-600] mt-1 mb-4">Select the sections to include in your downloaded report.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {reportSectionOptions.map(({key, label}) => (
                 <label key={key} className={`flex items-center p-3 rounded-lg border cursor-pointer transition-colors duration-200 ${reportSections[key as keyof typeof reportSections] ? 'bg-[--primary-50] border-[--primary-400]' : 'bg-[--neutral-50] border-[--neutral-200] hover:bg-[--neutral-100]'}`}>
                    <input 
                        type="checkbox" 
                        checked={reportSections[key as keyof typeof reportSections]} 
                        onChange={() => handleSectionChange(key as keyof typeof reportSections)} 
                        className="h-4 w-4 text-[--primary-600] border-[--neutral-300] rounded focus:ring-[--primary-500]" 
                    />
                    <span className="ml-3 text-sm font-medium text-[--neutral-700]">{label}</span>
                </label>
            ))}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <button
          onClick={() => setShowDownloadConfirm(true)}
          className="inline-flex items-center justify-center rounded-lg px-6 py-3 text-base font-medium text-white shadow-sm transition-colors bg-[--green-600] hover:bg-[--green-700]"
        >
          <DownloadIcon className="h-5 w-5 mr-2" />
          Download Report (PDF)
        </button>
        <button
          onClick={onReset}
          className="inline-flex items-center justify-center rounded-lg px-6 py-3 text-base font-medium text-[--neutral-700] bg-white border border-[--neutral-300] shadow-sm transition-colors hover:bg-[--neutral-100]"
        >
          Start New Analysis
        </button>
      </div>
    </div>
  );
};