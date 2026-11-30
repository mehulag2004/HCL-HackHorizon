import os
import json
import logging
import tempfile
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

from pipeline.quality_check import QualityChecker
from pipeline.ocr import OCREngine
from pipeline.extraction import FieldExtractor
from pipeline.rule_engine import RuleEngine
from pipeline.explanation import ExplanationEngine

# Configure logging
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

# Initialize pipeline singletons
quality_checker = QualityChecker()
ocr_engine = OCREngine()
field_extractor = FieldExtractor()
rule_engine = RuleEngine()
explanation_engine = ExplanationEngine()

UPLOAD_DIR = os.path.join(tempfile.gettempdir(), "kyc_smartcheck_ai_temp")
os.makedirs(UPLOAD_DIR, exist_ok=True)


@app.route("/health", methods=["GET"])
def health_check():
    return jsonify({
        "status": "healthy",
        "service": "KYC SmartCheck AI Engine",
        "tesseract_configured": bool(ocr_engine.tesseract_cmd),
        "llm_provider": field_extractor.llm_provider,
        "gemini_enabled": bool(field_extractor.gemini_api_key),
        "openai_enabled": bool(field_extractor.openai_api_key)
    }), 200


@app.route("/validate", methods=["POST"])
def validate_document():
    """
    Main verification endpoint.
    Expects multipart/form-data:
    - 'file': uploaded image / document
    - 'document_type': 'identity' | 'address' | 'photograph'
    - 'original_name': original uploaded filename
    - 'form_data': JSON string with customer personal info:
        { full_name, date_of_birth, id_number, address, email, phone }
    - OR 'file_path': local file path if called server-to-server
    """
    temp_path = None
    try:
        doc_type = request.form.get("document_type", "identity").lower()
        original_name = request.form.get("original_name", "")
        form_data_raw = request.form.get("form_data", "{}")

        try:
            form_data = json.loads(form_data_raw) if isinstance(form_data_raw, str) else form_data_raw
        except Exception:
            form_data = {}

        # Handle file input
        if "file" in request.files:
            uploaded_file = request.files["file"]
            filename = uploaded_file.filename or "document.jpg"
            if not original_name:
                original_name = filename
            temp_path = os.path.join(UPLOAD_DIR, f"upload_{os.urandom(4).hex()}_{filename}")
            uploaded_file.save(temp_path)
            file_to_process = temp_path
        elif request.form.get("file_path"):
            file_to_process = request.form.get("file_path")
        elif request.is_json and request.json.get("file_path"):
            req_data = request.json
            file_to_process = req_data.get("file_path")
            doc_type = req_data.get("document_type", "identity").lower()
            original_name = req_data.get("original_name", "")
            form_data = req_data.get("form_data", {})
        else:
            return jsonify({"error": "No file or file_path provided for validation"}), 400

        logger.info(f"--> Validating document: {file_to_process} (Category: {doc_type}, Original: {original_name})")

        # -------------------------------------------------------------
        # Stage 1: Quality Check (OpenCV)
        # -------------------------------------------------------------
        quality_res = quality_checker.assess(file_to_process, doc_type)
        quality_score = quality_res.get("quality_score", 0)

        # -------------------------------------------------------------
        # Stage 2: OCR Extraction (Gemini Vision / Tesseract / Intelligent Fallback)
        # -------------------------------------------------------------
        if doc_type == "photograph":
            ocr_res = {"raw_text": "", "ocr_confidence": 1.0, "words_detected": 0, "engine": "face_detector"}
        else:
            ocr_res = ocr_engine.extract_text(file_to_process, doc_type, original_name, quality_res)

        raw_text = ocr_res.get("raw_text", "")
        ocr_confidence = ocr_res.get("ocr_confidence", 0.0)

        # -------------------------------------------------------------
        # Stage 3: LLM / Multimodal Vision / Structured Field Extraction
        # -------------------------------------------------------------
        if doc_type == "photograph":
            extracted_fields = {
                "document_type": "portrait",
                "full_name": form_data.get("full_name"),
                "date_of_birth": None,
                "id_number": None,
                "address": None,
                "issue_date": None,
                "expiry_date": None,
                "confidence": 1.0 if quality_res.get("is_acceptable") else 0.5
            }
        else:
            extracted_fields = field_extractor.extract_fields(raw_text, doc_type, image_path=file_to_process)

        # -------------------------------------------------------------
        # Stage 4: Rule-Based Validation Engine
        # -------------------------------------------------------------
        rule_res = rule_engine.evaluate(doc_type, extracted_fields, form_data, quality_res)

        # -------------------------------------------------------------
        # Stage 5: Explanation & Final Synthesized Result
        # -------------------------------------------------------------
        feedback = explanation_engine.generate_feedback(doc_type, quality_res, rule_res, ocr_res)

        # Merge checks (quality checks + rule checks)
        all_checks = quality_res.get("checks", []) + rule_res.get("checks", [])

        # Formulate final response schema
        response = {
            "document_type": doc_type,
            "status": feedback["status"], # "passed", "fix_needed", "unreadable"
            "quality_score": quality_score,
            "ocr_confidence": ocr_confidence,
            "raw_text": raw_text[:500] if raw_text else "",
            "extracted_fields": extracted_fields,
            "checks": all_checks,
            "issues": feedback["issues"],
            "suggestions": feedback["suggestions"],
            "summary": feedback["summary"],
            "requires_human_review": rule_res.get("requires_human_review", False),
            "quality_metrics": quality_res.get("metrics", {})
        }

        logger.info(f"<-- Result for {doc_type}: status={feedback['status']}, score={quality_score}, human_review={response['requires_human_review']}")
        return jsonify(response), 200

    except Exception as e:
        logger.error(f"Error during validation: {str(e)}", exc_info=True)
        return jsonify({
            "error": "Validation pipeline failed",
            "message": str(e),
            "status": "unreadable",
            "requires_human_review": True
        }), 500

    finally:
        # Cleanup temporary uploaded file if created here
        if temp_path and os.path.exists(temp_path):
            try:
                os.remove(temp_path)
            except Exception:
                pass


if __name__ == "__main__":
    port = int(os.getenv("PORT", 5001))
    logger.info(f"Starting KYC SmartCheck AI Engine on port {port}...")
    app.run(host="0.0.0.0", port=port, debug=False)
