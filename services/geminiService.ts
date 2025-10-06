
import { GoogleGenAI, Type } from "@google/genai";
import type { PatientData, AnalysisResult } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    severity: {
      type: Type.STRING,
      enum: ['Low', 'Medium', 'Critical'],
      description: 'The assessed severity of the patient\'s case.',
    },
    possibleConditions: {
      type: Type.ARRAY,
      description: 'A list of possible medical conditions, ranked by confidence score.',
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: 'The name of the possible condition.' },
          confidenceScore: { type: Type.NUMBER, description: 'A score from 0.0 to 1.0 indicating confidence.' },
          explanation: { type: Type.STRING, description: 'A patient-friendly explanation of the condition.' },
          prevention: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'A list of prevention tips.' },
          dos: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'A list of recommended actions.' },
          donts: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'A list of actions to avoid.' },
        },
        required: ['name', 'confidenceScore', 'explanation', 'prevention', 'dos', 'donts'],
      },
    },
    recommendation: {
        type: Type.OBJECT,
        properties: {
            lowSeverity: {
                type: Type.OBJECT,
                properties: {
                    medicineSuggestion: { type: Type.STRING, description: 'Basic over-the-counter medicine suggestions.' },
                    selfCare: { type: Type.STRING, description: 'Guidance on self-care at home.' }
                },
                required: ['medicineSuggestion', 'selfCare']
            },
            mediumSeverity: { type: Type.STRING, description: 'Instruction to connect with a doctor via telemedicine.'},
            criticalSeverity: { type: Type.STRING, description: 'Urgent instruction to visit the nearest hospital.'},
        },
        required: ['lowSeverity', 'mediumSeverity', 'criticalSeverity']
    }
  },
  required: ['severity', 'possibleConditions', 'recommendation'],
};


export const analyzeSymptoms = async (patientData: PatientData, languageCode: string): Promise<AnalysisResult> => {
    const prompt = `
        Analyze the following patient data to provide a telemedicine support assessment.
        Patient Information:
        - Name: ${patientData.name}
        - Age: ${patientData.age}
        - Gender: ${patientData.gender}
        - Medical History: ${patientData.medicalHistory || 'None provided'}
        - Current Symptoms: ${patientData.symptoms.join(', ')}

        Tasks:
        1. Classify the case severity as "Low", "Medium", or "Critical".
        2. Identify the top 3 most likely medical conditions. For each condition, provide a confidence score (0.0 to 1.0).
        3. For each condition, provide a patient-friendly explanation, prevention tips, a list of "dos", and a list of "don'ts".
        4. Provide a specific recommendation based on the severity level as defined in the schema.
        5. IMPORTANT: All text in the response (names, explanations, tips, recommendations, etc.) MUST be in the language with this code: "${languageCode}".

        Return the entire response as a single JSON object that strictly adheres to the provided schema. Do not include any text outside of the JSON object.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: responseSchema,
            },
        });
        
        const jsonText = response.text.trim();
        const result = JSON.parse(jsonText);
        
        // Ensure confidence scores are sorted high to low
        result.possibleConditions.sort((a: any, b: any) => b.confidenceScore - a.confidenceScore);

        return result as AnalysisResult;

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("Failed to get analysis from AI service.");
    }
};
