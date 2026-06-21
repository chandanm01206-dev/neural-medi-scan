"# NeuroScan AI — Medical Diagnosis Assistant

A full-stack AI diagnostic system that analyzes medical scans (Brain MRI,
Chest X-Ray, CT) for **Brain Tumor**, **Pneumonia** and **COVID-19** and
generates a complete clinical report (symptoms, causes, medicines, surgeries,
precautions, risk assessment) plus a downloadable PDF.

## Tech Stack

- **Backend:** FastAPI + MongoDB (motor)
- **Frontend:** React 19 + Tailwind CSS + shadcn/ui + lucide-react
- **PDF:** ReportLab
- **Image processing:** Pillow + NumPy

## Prediction Engine

Two paths are supported by `backend/predictor.py`:

1. **Trained CNN (preferred).** If `backend/saved_model/diagnosis_model.h5`
   exists and TensorFlow is installed, the EfficientNetB0 transfer model is
   loaded and used. Train it with `train_model.py` on your own machine
   (Colab/GPU recommended).
2. **Heuristic feature classifier (fallback).** Deterministic per-image
   classifier based on brightness, edge-density, central-region intensity,
   contrast, and a SHA-256 stable seed. Demo-ready without training.

The API response field `model_source` indicates which path was used.

## Project Layout

```
/app/
├── backend/
│   ├── server.py              FastAPI app — routes
│   ├── predictor.py           Diagnosis inference (CNN or heuristic)
│   ├── report_templates.py    Static medical reports per disease
│   ├── pdf_generator.py       ReportLab PDF builder
│   ├── train_model.py         Optional EfficientNetB0 training script
│   ├── requirements.txt
│   └── .env                   MONGO_URL · DB_NAME · CORS_ORIGINS
└── frontend/
    ├── src/
    │   ├── pages/Diagnosis.jsx
    │   └── components/
    │       ├── UploadZone.jsx
    │       ├── AnalyzingState.jsx
    │       ├── ResultsDashboard.jsx
    │       ├── HistoryPanel.jsx
    │       ├── SeverityBadge.jsx
    │       └── Footer.jsx
    └── .env                   REACT_APP_BACKEND_URL
```

## API Endpoints (all prefixed with `/api`)

| Method | Path                | Description                                   |
| ------ | ------------------- | --------------------------------------------- |
| GET    | `/health`           | Health check                                  |
| POST   | `/predict`          | Upload image (multipart `file`) → diagnosis   |
| POST   | `/generate_pdf`     | `{ report, image_b64 }` → PDF download        |
| GET    | `/scans?limit=12`   | Recent scan history                           |
| GET    | `/scans/{id}`       | Specific scan with full report                |
| DELETE | `/scans/{id}`       | Delete scan                                   |

### `/predict` response shape

```jsonc
{
  \"id\": \"uuid\",
  \"disease\": \"Pneumonia\",
  \"confidence\": 88.4,
  \"severity\": \"Medium\",
  \"model_source\": \"heuristic_feature_classifier\",
  \"report\": {
    \"disease_name\": \"Pneumonia\",
    \"severity_level\": \"Medium\",
    \"description\": \"…\",
    \"symptoms\": [...],
    \"causes\": [...],
    \"is_virus_related\": { \"value\": true, \"explanation\": \"…\" },
    \"recommended_tests\": [...],
    \"treatment_plan\": {
      \"medicines\": [{ \"name\": \"...\", \"dosage\": \"...\", \"purpose\": \"...\" }],
      \"operations\": [{ \"name\": \"...\", \"when_required\": \"...\", \"risk_level\": \"...\" }],
      \"therapy\": [...]
    },
    \"precautions\": [...],
    \"risk_assessment\": { \"life_risk\": \"Medium\", \"urgency\": \"Urgent\", \"prognosis\": \"…\" },
    \"disclaimer\": \"…\"
  },
  \"image_b64\": \"…\",
  \"timestamp\": \"2026-…\"
}
```

## Training the Real Model (optional)

```bash
pip install tensorflow scikit-learn matplotlib opencv-python pillow
python train_model.py --data ./dataset --out ./saved_model
```

Then drop `saved_model/diagnosis_model.h5` into `backend/saved_model/` and
restart the backend. The predictor will auto-detect it.

## Frontend Features

- Drag-and-drop / click-to-upload (JPG/PNG/WEBP/BMP up to 12 MB)
- Live image preview with “scan grid” medical aesthetic
- Animated analysis state with 4 sequential pipeline steps + scanning laser
- Color-coded severity badges (Normal/Low/Medium/High/Critical)
- Confidence meter and per-class probability bars
- Stacked diagnostic report sections: Diagnosis, Symptoms, Causes,
  Recommended Tests, Medicines (table), Surgical Options, Therapy,
  Precautions, Risk Assessment
- Recent Scans history sidebar (clickable thumbnails)
- One-click **Download PDF Report**
- Mobile-responsive · prefers-reduced-motion support · WCAG-friendly

## Disclaimer

NeuroScan AI is for educational and informational use only. It is **not** a
substitute for a diagnosis from a certified physician.
"