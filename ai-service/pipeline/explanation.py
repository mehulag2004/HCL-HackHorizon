import os
import json
import logging
import urllib.request

logger = logging.getLogger(__name__)

class ExplanationEngine:
    def __init__(self):
        self.gemini_api_key = os.getenv("GEMINI_API_KEY", "")
        self.openai_api_key = os.getenv("OPENAI_API_KEY", "")

    def generate_feedback(self, doc_type: str, quality_res: dict, rule_res: dict, ocr_res: dict) -> dict:
        """
        Synthesize checks into:
        - status: "passed" (GREEN), "fix_needed" (YELLOW), "unreadable" (RED)
        - issues: list[str]
        - suggestions: list[str]
        - summary: str
        """
        quality_score = quality_res.get("quality_score", 100)
        quality_issues = quality_res.get("issues", [])
        quality_warnings = quality_res.get("warnings", [])
        sharpness = quality_res.get("metrics", {}).get("sharpness_laplacian", 100.0)

        rule_checks = rule_res.get("checks", [])
        failed_rules = [c for c in rule_checks if not c["passed"] and c.get("severity") == "error"]
        warning_rules = [c for c in rule_checks if not c["passed"] and c.get("severity") == "warning"]

        ocr_words = ocr_res.get("words_detected", 0)
        ocr_conf = ocr_res.get("ocr_confidence", 0.0)

        issues = []
        suggestions = []

        # Collect issues from quality
        for qi in quality_issues:
            issues.append(qi)
        for qw in quality_warnings:
            issues.append(qw)

        # Collect issues from rules
        for fr in failed_rules:
            issues.append(fr["message"])
        for wr in warning_rules:
            issues.append(wr["message"])

        # Determine overall status:
        # RED: ONLY when measured image quality is severely broken (e.g. extreme blur < 45 or pitch black)
        if quality_score < 40 or sharpness < 45.0:
            status = "unreadable"
            summary = "We could not read the text in your uploaded document. The image appears blurry or lighting is insufficient."
            suggestions.append("Ensure the document is laid flat on a well-lit surface with no glare or deep shadows.")
            suggestions.append("Hold your camera steady and ensure all text is sharply focused in frame.")

        # YELLOW: Fix needed (identifiable discrepancy, expiration, name mismatch, etc.)
        elif len(failed_rules) > 0 or len(quality_issues) > 0 or len(warning_rules) > 0 or quality_score < 70:
            status = "fix_needed"
            summary = "A few items in your document need attention before your application can be verified."

            for c in rule_checks:
                if not c["passed"]:
                    rule_id = c["rule"]
                    if rule_id == "name_match":
                        suggestions.append("Verify that the name on your document matches the full name in your application form.")
                    elif rule_id == "document_expiry":
                        suggestions.append("Please upload an unexpired, currently active government identity document.")
                    elif rule_id == "document_freshness":
                        suggestions.append("Please upload an address proof or utility bill issued within the last 180 days.")
                    elif rule_id == "dob_match":
                        suggestions.append("Double check that your Date of Birth in the form matches your official document.")
                    elif rule_id == "document_type_mismatch":
                        suggestions.append(f"Ensure you are uploading an appropriate {doc_type} document.")

            if any("blur" in i.lower() for i in issues):
                suggestions.append("Avoid camera shake and ensure the camera lens focuses sharply on the text.")
            if any("dark" in i.lower() for i in issues):
                suggestions.append("Turn on room lights or take the photo near natural daylight.")

        # GREEN: Passed
        else:
            status = "passed"
            summary = f"Your {doc_type.replace('_', ' ').title()} has passed initial quality and verification checks."
            suggestions.append("No further action required for this document. It is ready for final reviewer sign-off.")

        return {
            "status": status,
            "summary": summary,
            "issues": issues,
            "suggestions": list(dict.fromkeys(suggestions))
        }
