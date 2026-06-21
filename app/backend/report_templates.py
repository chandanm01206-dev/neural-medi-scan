"""
Static, medically-reviewed report templates per disease class.
Each report follows the unified schema used by the frontend & PDF generator.
"""

DISCLAIMER = (
    "This is an AI-generated report intended for informational and triage "
    "purposes only. It is NOT a substitute for a diagnosis from a certified "
    "physician. Please consult a licensed medical professional before making "
    "any clinical decisions."
)

REPORTS = {
    "Brain Tumor": {
        "disease_name": "Brain Tumor",
        "scan_type": "MRI (Magnetic Resonance Imaging)",
        "severity_level": "High",
        "description": (
            "A brain tumor is an abnormal growth of cells within or surrounding the brain. "
            "Tumors may be primary (originating in the brain) or metastatic (spread from elsewhere), "
            "and can be benign or malignant. Imaging suggests an intracranial mass requiring urgent "
            "neuro-oncology review."
        ),
        "symptoms": [
            "Persistent or progressively worsening headaches, often worse in the morning",
            "Seizures of new onset in adults",
            "Nausea, vomiting, and visual disturbances (blurred or double vision)",
            "Speech, hearing, or memory difficulties",
            "Loss of balance, weakness or numbness on one side of the body",
        ],
        "causes": [
            "Genetic predisposition (e.g., neurofibromatosis, Li-Fraumeni syndrome)",
            "Exposure to high-dose ionizing radiation",
            "Age-related cellular changes (more common >50 years)",
            "Idiopathic — exact cause often unknown",
            "Metastasis from primary cancers (lung, breast, melanoma)",
        ],
        "is_virus_related": {
            "value": False,
            "explanation": "Brain tumors are not caused by a virus. Some rare CNS lymphomas have associations with Epstein-Barr virus in immunocompromised patients, but this is uncommon.",
        },
        "recommended_tests": [
            "Contrast-enhanced MRI with gadolinium",
            "CT scan of the head",
            "Stereotactic biopsy for histopathological grading",
            "Complete blood count and metabolic panel",
            "Neurological and ophthalmological examination",
        ],
        "treatment_plan": {
            "medicines": [
                {"name": "Dexamethasone", "dosage": "4 mg every 6 hrs (taper as advised)", "purpose": "Reduce peritumoral edema and intracranial pressure"},
                {"name": "Levetiracetam", "dosage": "500 mg twice daily", "purpose": "Seizure prophylaxis and control"},
                {"name": "Temozolomide", "dosage": "150–200 mg/m² daily (5-day cycle)", "purpose": "Oral chemotherapy for high-grade gliomas"},
                {"name": "Ondansetron", "dosage": "8 mg as needed", "purpose": "Manage chemotherapy-induced nausea"},
            ],
            "operations": [
                {"name": "Craniotomy with tumor resection", "when_required": "Whenever the tumor is accessible and operable", "risk_level": "High"},
                {"name": "Stereotactic radiosurgery (Gamma Knife)", "when_required": "Small, deep-seated, or recurrent lesions", "risk_level": "Medium"},
                {"name": "Endoscopic neurosurgery", "when_required": "Ventricular or pituitary region tumors", "risk_level": "Medium"},
            ],
            "therapy": [
                "Fractionated external-beam radiation therapy",
                "Targeted molecular therapy (e.g., bevacizumab)",
                "Physical, occupational, and speech rehabilitation",
                "Psycho-oncology counseling and support groups",
            ],
        },
        "precautions": [
            "Avoid driving or operating heavy machinery until cleared by a neurologist",
            "Maintain regular sleep, hydration, and a balanced diet",
            "Strictly adhere to prescribed anti-seizure medication schedules",
            "Avoid alcohol and recreational substances",
            "Attend all follow-up imaging and oncology appointments",
        ],
        "risk_assessment": {
            "life_risk": "High",
            "urgency": "Urgent",
            "prognosis": "Prognosis depends heavily on tumor type, grade, location, and timing of intervention. Low-grade tumors with complete resection have favorable outcomes; high-grade glioblastomas remain challenging despite multimodal therapy.",
        },
    },
    "Pneumonia": {
        "disease_name": "Pneumonia",
        "scan_type": "Chest X-Ray",
        "severity_level": "Medium",
        "description": (
            "Pneumonia is an infection that inflames the air sacs in one or both lungs, "
            "which may fill with fluid or pus. The chest radiograph demonstrates consolidation "
            "consistent with bacterial or viral pneumonia. Severity is variable and depends on "
            "the causative organism, patient age, and comorbidities."
        ),
        "symptoms": [
            "Productive cough with green, yellow, or rust-colored sputum",
            "Fever, sweating, and shaking chills",
            "Shortness of breath at rest or with minimal exertion",
            "Sharp or stabbing chest pain that worsens with deep breaths or coughing",
            "Fatigue, loss of appetite, and confusion (especially in elderly)",
        ],
        "causes": [
            "Bacterial infection (Streptococcus pneumoniae, Mycoplasma, Haemophilus)",
            "Viral infection (Influenza, RSV, SARS-CoV-2)",
            "Fungal infection (more common in immunocompromised patients)",
            "Aspiration of food, fluid, or vomit into the lungs",
            "Hospital-acquired pathogens (ventilator-associated pneumonia)",
        ],
        "is_virus_related": {
            "value": True,
            "explanation": "Pneumonia can be caused by viruses (e.g., influenza, RSV, SARS-CoV-2) as well as bacteria and fungi. Determining the etiology requires sputum culture, PCR, or serology to guide therapy.",
        },
        "recommended_tests": [
            "Sputum Gram stain and culture",
            "Complete blood count with differential",
            "Arterial blood gas analysis",
            "Blood cultures (×2 sets if febrile)",
            "Procalcitonin and C-reactive protein levels",
        ],
        "treatment_plan": {
            "medicines": [
                {"name": "Amoxicillin-clavulanate", "dosage": "875/125 mg twice daily for 7 days", "purpose": "First-line antibiotic for community-acquired bacterial pneumonia"},
                {"name": "Azithromycin", "dosage": "500 mg on day 1, then 250 mg daily for 4 days", "purpose": "Covers atypical pathogens (Mycoplasma, Legionella)"},
                {"name": "Paracetamol", "dosage": "650 mg every 6 hrs as needed", "purpose": "Fever and pain control"},
                {"name": "Salbutamol inhaler", "dosage": "2 puffs every 4–6 hrs as needed", "purpose": "Bronchodilation to ease breathing"},
            ],
            "operations": [
                {"name": "Thoracentesis", "when_required": "Significant parapneumonic effusion or empyema", "risk_level": "Low"},
                {"name": "Chest tube drainage", "when_required": "Empyema or large persistent effusion", "risk_level": "Medium"},
                {"name": "Video-assisted thoracoscopic surgery (VATS)", "when_required": "Loculated empyema unresponsive to drainage", "risk_level": "Medium"},
            ],
            "therapy": [
                "Supplemental oxygen if SpO₂ < 92%",
                "Chest physiotherapy and incentive spirometry",
                "Adequate hydration to thin secretions",
                "Pulmonary rehabilitation post-recovery",
            ],
        },
        "precautions": [
            "Complete the entire antibiotic course even if you feel better",
            "Get plenty of rest and avoid strenuous activity for at least 2 weeks",
            "Stay well hydrated and use a humidifier",
            "Avoid smoking and secondhand smoke",
            "Receive annual influenza and pneumococcal vaccinations",
        ],
        "risk_assessment": {
            "life_risk": "Medium",
            "urgency": "Urgent",
            "prognosis": "Most otherwise-healthy adults recover fully within 1–3 weeks with appropriate antibiotics. Elderly patients, infants, and immunocompromised individuals have a higher risk of complications and warrant hospitalization.",
        },
    },
    "COVID-19": {
        "disease_name": "COVID-19 (Viral Pneumonia)",
        "scan_type": "CT Scan / Chest X-Ray",
        "severity_level": "High",
        "description": (
            "COVID-19 is a respiratory illness caused by the SARS-CoV-2 coronavirus. "
            "Imaging typically reveals bilateral, peripheral, ground-glass opacities. "
            "Severity ranges from mild upper-respiratory symptoms to severe acute respiratory "
            "distress syndrome (ARDS) requiring intensive care."
        ),
        "symptoms": [
            "Fever and chills, often above 38°C (100.4°F)",
            "Dry persistent cough with shortness of breath",
            "Loss of taste or smell (anosmia, ageusia)",
            "Body aches, fatigue, and headaches",
            "Sore throat, congestion, and gastrointestinal upset",
        ],
        "causes": [
            "SARS-CoV-2 viral infection (primary cause)",
            "Airborne transmission via respiratory droplets and aerosols",
            "Close contact with infected individuals (within 6 ft)",
            "Contact with contaminated surfaces (secondary route)",
            "Higher risk with crowded indoor settings and poor ventilation",
        ],
        "is_virus_related": {
            "value": True,
            "explanation": "COVID-19 is caused by the SARS-CoV-2 virus, a member of the coronavirus family. Confirmation requires RT-PCR or rapid antigen testing of nasopharyngeal samples.",
        },
        "recommended_tests": [
            "RT-PCR test from nasopharyngeal or oropharyngeal swab",
            "High-resolution CT scan of the chest",
            "D-dimer, ferritin, LDH, and CRP inflammatory markers",
            "Complete blood count with lymphocyte ratio",
            "Pulse oximetry and arterial blood gas analysis",
        ],
        "treatment_plan": {
            "medicines": [
                {"name": "Paxlovid (nirmatrelvir/ritonavir)", "dosage": "300/100 mg twice daily for 5 days", "purpose": "Antiviral therapy for high-risk outpatients"},
                {"name": "Remdesivir", "dosage": "200 mg IV on day 1, then 100 mg daily for 4 days", "purpose": "Antiviral for hospitalized patients requiring oxygen"},
                {"name": "Dexamethasone", "dosage": "6 mg daily for up to 10 days", "purpose": "Reduce inflammation in severe cases requiring oxygen"},
                {"name": "Enoxaparin", "dosage": "40 mg subcutaneous daily", "purpose": "Thromboprophylaxis in hospitalized patients"},
            ],
            "operations": [
                {"name": "Endotracheal intubation", "when_required": "Refractory hypoxemia with respiratory failure", "risk_level": "High"},
                {"name": "ECMO cannulation", "when_required": "Severe ARDS unresponsive to mechanical ventilation", "risk_level": "High"},
                {"name": "Tracheostomy", "when_required": "Prolonged ventilator dependence (>14 days)", "risk_level": "Medium"},
            ],
            "therapy": [
                "Prone positioning to improve oxygenation",
                "High-flow nasal cannula or non-invasive ventilation",
                "Pulmonary rehabilitation post-acute phase",
                "Mental health support for post-COVID anxiety/PTSD",
            ],
        },
        "precautions": [
            "Isolate from household members for at least 5 days from symptom onset",
            "Wear a well-fitting N95/KN95 mask in shared spaces",
            "Monitor pulse oximetry — seek care if SpO₂ falls below 94%",
            "Stay up-to-date on COVID-19 vaccinations and boosters",
            "Practice frequent hand hygiene and maintain ventilation",
        ],
        "risk_assessment": {
            "life_risk": "High",
            "urgency": "Emergency",
            "prognosis": "Mild cases typically resolve within 1–2 weeks. Severe disease carries significant mortality, especially in unvaccinated, elderly, or immunocompromised patients. Long COVID may persist for months.",
        },
    },
    "Normal": {
        "disease_name": "Normal",
        "scan_type": "Routine Imaging",
        "severity_level": "Normal",
        "description": (
            "The submitted medical image does not show any features suggestive of "
            "brain tumor, pneumonia, or COVID-19. Anatomical structures appear within "
            "normal radiological limits. No acute pathology detected by the AI model."
        ),
        "symptoms": [],
        "causes": [],
        "is_virus_related": {
            "value": False,
            "explanation": "No pathological findings detected; no infectious etiology indicated.",
        },
        "recommended_tests": [
            "Continue routine annual health checkups",
            "Maintain age-appropriate cancer screening schedule",
            "Repeat imaging only if clinically indicated",
        ],
        "treatment_plan": {
            "medicines": [],
            "operations": [],
            "therapy": [
                "Continue current lifestyle and preventive care",
                "Maintain regular physical activity (150 min/week moderate)",
                "Annual physical examination",
            ],
        },
        "precautions": [
            "Maintain a balanced, nutrient-dense diet rich in fruits and vegetables",
            "Engage in regular physical activity (at least 30 min/day)",
            "Get 7–9 hours of restorative sleep each night",
            "Avoid smoking, limit alcohol, and manage stress",
            "Stay current with routine screenings and vaccinations",
        ],
        "risk_assessment": {
            "life_risk": "Low",
            "urgency": "Routine",
            "prognosis": "No active condition identified. Continue preventive healthcare practices and routine monitoring.",
        },
    },
}


def get_report(disease: str, confidence: float) -> dict:
    """Return a deep-copyable structured report for the given disease label."""
    import copy

    base = REPORTS.get(disease, REPORTS["Normal"])
    report = copy.deepcopy(base)
    report["confidence_score"] = round(float(confidence), 2)
    report["disclaimer"] = DISCLAIMER
    return report