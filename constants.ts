export const STATES_LANGUAGES: { name: string, language: string }[] = [
    { name: "Select State...", language: "en" },
    { name: "Tamil Nadu", language: "ta" },
    { name: "Telangana", language: "te" },
    { name: "Andhra Pradesh", language: "te" },
    { name: "Kerala", language: "ml" },
    { name: "Other (English)", language: "en" },
];

export const SYMPTOMS_BY_LANGUAGE: { [key: string]: string[] } = {
    en: [
        "Fever", "Cough", "Shortness of breath", "Fatigue", "Muscle or body aches",
        "Headache", "Loss of taste or smell", "Sore throat", "Congestion or runny nose",
        "Nausea or vomiting", "Diarrhea", "Chest pain", "Chills", "Dizziness",
        "Rash", "Swelling in joints", "Abdominal pain"
    ],
    ta: [
        "காய்ச்சல்", "இருமல்", "மூச்சுத் திணறல்", "சோர்வு", "தசை அல்லது உடல் வலி",
        "தலைவலி", "சுவை அல்லது வாசனை இழப்பு", "தொண்டை வலி", "மூக்கடைப்பு அல்லது மூக்கு ஒழுகுதல்",
        "குமட்டல் அல்லது வாந்தி", "வயிற்றுப்போக்கு", "மார்பு வலி", "குளிர்", "தலைச்சுற்றல்",
        "சொறி", "மூட்டுகளில் வீக்கம்", "வயிற்று வலி"
    ],
    te: [
        "జ్వరం", "దగ్గు", "ఆయాసం", "అలసట", "కండరాల లేదా శరీర నొప్పులు",
        "తలనొప్పి", "రుచి లేదా వాసన కోల్పోవడం", "గొంతు నొప్పి", "ముక్కు దిబ్బడ లేదా ముక్కు కారడం",
        "వికారం లేదా వాంతులు", "విరేచనాలు", "ఛాతీ నొప్పి", "చలి", "తల తిరగడం",
        "దద్దుర్లు", "కీళ్లలో వాపు", "కడుపు నొప్పి"
    ],
    ml: [
        "പനി", "ചുമ", "ശ്വാസം മുട്ടൽ", "ക്ഷീണം", "പേശി അല്ലെങ്കിൽ ശരീര വേദന",
        "തലവേദന", "രുചിയോ മണമോ നഷ്ടപ്പെടൽ", "തൊണ്ടവേദന", "മൂക്കടപ്പ് അല്ലെങ്കിൽ മൂക്കൊലിപ്പ്",
        "ഓക്കാനം അല്ലെങ്കിൽ ഛർദ്ദി", "വയറിളക്കം", "നെഞ്ചുവേദന", "വിറയൽ", "തലകറക്കം",
        "ചൊറി", "സന്ധികളിൽ വീക്കം", "വയറുവേദന"
    ]
};
