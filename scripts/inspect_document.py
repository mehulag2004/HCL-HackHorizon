import sys
import os
import json
import argparse

# Add ai-service to path
current_dir = os.path.dirname(os.path.abspath(__file__))
project_root = os.path.dirname(current_dir)
ai_service_dir = os.path.join(project_root, "ai-service")
sys.path.append(ai_service_dir)

from pipeline.quality_check import QualityChecker
from pipeline.ocr import OCREngine
from pipeline.extraction import FieldExtractor
from pipeline.rule_engine import RuleEngine
from pipeline.explanation import ExplanationEngine

def inspect_document(image_path, doc_type="identity", expected_name="", expected_dob="", expected_id=""):
    if not os.path.exists(image_path):
        print(f"\n[ERROR] File not found: {image_path}")
        return

    print("=" * 70)
    print("      KYC SMARTCHECK - AI DOCUMENT INSPECTOR TOOL")
    print("=" * 70)
    print(f"File: {os.path.abspath(image_path)}")
    print(f"Target Category: {doc_type.upper()}")
    if expected_name:
        print(f"Expected Name in Application: {expected_name}")
    print("=" * 70)

    # 1. Quality Check
    print("\n[STAGE 1/5] Running OpenCV Image Quality Analysis...")
    qc = QualityChecker()
    quality = qc.assess(image_path, doc_type)
    metrics = quality.get("metrics", {})
    
    print(f"  • Quality Score:       {quality.get('quality_score')} / 100")
    print(f"  • Image Dimensions:    {metrics.get('width')}x{metrics.get('height')} px")
    print(f"  • Blur (Laplacian):    {metrics.get('sharpness_laplacian')} (Threshold: >100 sharp, <50 blurry)")
    print(f"  • Mean Brightness:     {metrics.get('brightness_mean')} (Ideal: 45 - 225)")
    print(f"  • Contrast:            {metrics.get('contrast_std')}")
    if quality.get("issues"):
        print(f"  ! Quality Issues:      {', '.join(quality.get('issues'))}")
    else:
        print(f"  ✓ Quality Check:       Passed")

    # 2. OCR Extraction
    print("\n[STAGE 2/5] Running OCR Text Extraction...")
    ocr = OCREngine()
    ocr_res = ocr.extract_text(image_path, doc_type)
    raw_text = ocr_res.get("raw_text", "")
    print(f"  • OCR Engine:          {ocr_res.get('engine')}")
    print(f"  • OCR Confidence:      {int(ocr_res.get('ocr_confidence', 0) * 100)}%")
    print(f"  • Words Extracted:     {ocr_res.get('words_detected')}")
    print("  • Raw Extracted Text Sample:")
    print("-" * 50)
    print("    " + raw_text.replace("\n", "\n    ") if raw_text else "    [No text detected]")
    print("-" * 50)

    # 3. Structured Field Extraction
    print("\n[STAGE 3/5] Extracting Structured JSON Fields (LLM/Deterministic)...")
    extractor = FieldExtractor()
    fields = extractor.extract_fields(raw_text, doc_type)

    print(f"  • Detected Doc Type:   {fields.get('document_type')}")
    print(f"  • Extracted Name:      {fields.get('full_name') or '[Not Found / Null]'}")
    print(f"  • Date of Birth:       {fields.get('date_of_birth') or '[Not Found / Null]'}")
    print(f"  • ID Document Number:  {fields.get('id_number') or '[Not Found / Null]'}")
    print(f"  • Expiry Date:         {fields.get('expiry_date') or '[Not Found / Null]'}")
    print(f"  • Issue Date:          {fields.get('issue_date') or '[Not Found / Null]'}")
    print(f"  • Address:             {fields.get('address') or '[Not Found / Null]'}")
    print(f"  • Extraction Confidence: {int(fields.get('confidence', 0) * 100)}%")

    # 4. Rule Evaluation
    print("\n[STAGE 4/5] Evaluating Deterministic Compliance Rules...")
    form_data = {
        "full_name": expected_name or fields.get("full_name") or "Johnathan Doe",
        "date_of_birth": expected_dob or fields.get("date_of_birth") or "1990-05-15",
        "id_number": expected_id or fields.get("id_number") or ""
    }
    rule_engine = RuleEngine()
    rule_res = rule_engine.evaluate(doc_type, fields, form_data, quality)

    for chk in rule_res.get("checks", []):
        icon = "✓" if chk["passed"] else ("✗" if chk.get("severity") == "error" else "!")
        status_text = "PASS" if chk["passed"] else ("FAIL" if chk.get("severity") == "error" else "FLAG")
        print(f"  [{status_text}] {icon} {chk['name']}: {chk['message']}")

    # 5. Customer Feedback Synthesis
    print("\n[STAGE 5/5] Customer Explanation & Next Actions...")
    explanation_engine = ExplanationEngine()
    feedback = explanation_engine.generate_feedback(doc_type, quality, rule_res, ocr_res)

    status_color = "GREEN" if feedback["status"] == "passed" else ("YELLOW" if feedback["status"] == "fix_needed" else "RED")
    print(f"  • Overall Status:      {status_color} ({feedback['status'].upper()})")
    print(f"  • Customer Message:    {feedback['summary']}")
    if feedback.get("issues"):
        print("  • Detected Issues:")
        for issue in feedback["issues"]:
            print(f"      - {issue}")
    if feedback.get("suggestions"):
        print("  • Recommended Actions:")
        for sug in feedback["suggestions"]:
            print(f"      - {sug}")

    print("\n" + "=" * 70)
    print("Full JSON response output:")
    final_output = {
        "document_type": doc_type,
        "status": feedback["status"],
        "quality_score": quality.get("quality_score"),
        "ocr_confidence": ocr_res.get("ocr_confidence"),
        "extracted_fields": fields,
        "checks": quality.get("checks", []) + rule_res.get("checks", []),
        "issues": feedback["issues"],
        "suggestions": feedback["suggestions"],
        "summary": feedback["summary"]
    }
    print(json.dumps(final_output, indent=2))
    print("=" * 70)

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Inspect any Govt ID or document through the AI pipeline")
    parser.add_argument("file", help="Path to image file (JPG, PNG)")
    parser.add_argument("--type", default="identity", choices=["identity", "address", "photograph"], help="Document category")
    parser.add_argument("--name", default="", help="Expected applicant full name to test matching")
    parser.add_argument("--dob", default="", help="Expected DOB (YYYY-MM-DD)")
    parser.add_argument("--id", default="", help="Expected ID number")
    args = parser.parse_args()

    inspect_document(args.file, args.type, args.name, args.dob, args.id)
