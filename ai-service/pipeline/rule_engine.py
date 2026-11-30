import datetime
import re
from rapidfuzz import fuzz

class RuleEngine:
    def __init__(self):
        # Current reference date (defaults to today)
        self.today = datetime.date.today()

    def evaluate(self, doc_type: str, extracted_fields: dict, form_data: dict, quality_result: dict) -> dict:
        """
        Evaluate deterministic rules comparing extracted fields with application form_data.
        Returns:
            {
                "checks": list[dict],
                "passed_count": int,
                "failed_count": int,
                "warning_count": int,
                "requires_human_review": bool
            }
        """
        checks = []
        requires_human_review = False

        app_name = (form_data.get("full_name") or "").strip()
        app_dob = (form_data.get("date_of_birth") or "").strip()
        app_id_num = (form_data.get("id_number") or "").strip()
        app_address = (form_data.get("address") or "").strip()

        ext_name = extracted_fields.get("full_name")
        ext_dob = extracted_fields.get("date_of_birth")
        ext_id_num = extracted_fields.get("id_number")
        ext_address = extracted_fields.get("address")
        ext_expiry = extracted_fields.get("expiry_date")
        ext_issue = extracted_fields.get("issue_date")
        ext_type = extracted_fields.get("document_type")

        # -------------------------------------------------------------
        # 1. Document Category & Consistency Check
        # -------------------------------------------------------------
        if doc_type == "identity":
            valid_identity_types = ["passport", "driver_license", "national_id", "identity"]
            if ext_type and ext_type not in valid_identity_types:
                checks.append({
                    "rule": "document_type_mismatch",
                    "name": "Document Category Consistency",
                    "passed": False,
                    "severity": "error",
                    "message": f"Uploaded document appears to be a {ext_type.replace('_', ' ').title()}, not an official Government Identity document."
                })
            else:
                checks.append({
                    "rule": "document_type_mismatch",
                    "name": "Document Category Consistency",
                    "passed": True,
                    "severity": "info",
                    "message": "Document matches the required Identity Proof category."
                })

        elif doc_type == "address":
            valid_address_types = ["utility_bill", "bank_statement", "address", "driver_license"]
            if ext_type and ext_type not in valid_address_types:
                checks.append({
                    "rule": "document_type_mismatch",
                    "name": "Document Category Consistency",
                    "passed": False,
                    "severity": "warning",
                    "message": f"Uploaded document appears to be {ext_type.replace('_', ' ').title()}. Please ensure it clearly displays your residential address."
                })
                requires_human_review = True
            else:
                checks.append({
                    "rule": "document_type_mismatch",
                    "name": "Document Category Consistency",
                    "passed": True,
                    "severity": "info",
                    "message": "Document matches the required Address Proof category."
                })

        # -------------------------------------------------------------
        # 2. Name Matching Rule (Fuzzy Token Set Ratio)
        # -------------------------------------------------------------
        if doc_type in ["identity", "address"]:
            if ext_name:
                ratio = fuzz.token_set_ratio(app_name.lower(), ext_name.lower())
                if ratio >= 85:
                    checks.append({
                        "rule": "name_match",
                        "name": "Full Name Verification",
                        "passed": True,
                        "score": round(ratio, 1),
                        "severity": "info",
                        "message": f"Name verified: '{ext_name}' matches application name '{app_name}' ({ratio}% match)."
                    })
                elif ratio >= 65:
                    requires_human_review = True
                    checks.append({
                        "rule": "name_match",
                        "name": "Full Name Verification",
                        "passed": False,
                        "score": round(ratio, 1),
                        "severity": "warning",
                        "message": f"Partial name match ({ratio}%): Document has '{ext_name}', but application has '{app_name}'. Requires reviewer inspection."
                    })
                else:
                    checks.append({
                        "rule": "name_match",
                        "name": "Full Name Verification",
                        "passed": False,
                        "score": round(ratio, 1),
                        "severity": "error",
                        "message": f"Name mismatch: Document shows '{ext_name}', but application is registered for '{app_name}'."
                    })
            else:
                # Could not extract name
                if doc_type == "identity":
                    checks.append({
                        "rule": "name_match",
                        "name": "Full Name Verification",
                        "passed": False,
                        "severity": "error",
                        "message": "Full name could not be detected or read from the document."
                    })
                    requires_human_review = True

        # -------------------------------------------------------------
        # 3. Date of Birth Matching Rule
        # -------------------------------------------------------------
        if doc_type == "identity" and app_dob:
            if ext_dob:
                if ext_dob == app_dob:
                    checks.append({
                        "rule": "dob_match",
                        "name": "Date of Birth Verification",
                        "passed": True,
                        "severity": "info",
                        "message": f"Date of birth verified: {ext_dob}."
                    })
                else:
                    checks.append({
                        "rule": "dob_match",
                        "name": "Date of Birth Verification",
                        "passed": False,
                        "severity": "error",
                        "message": f"Date of birth discrepancy: Document has {ext_dob}, but application states {app_dob}."
                    })
            else:
                checks.append({
                    "rule": "dob_match",
                    "name": "Date of Birth Verification",
                    "passed": False,
                    "severity": "warning",
                    "message": "Date of birth could not be extracted from the document."
                })
                requires_human_review = True

        # -------------------------------------------------------------
        # 4. ID Number Matching / Format Rule
        # -------------------------------------------------------------
        if doc_type == "identity":
            if ext_id_num:
                if app_id_num:
                    clean_ext = re.sub(r'[^A-Za-z0-9]', '', ext_id_num)
                    clean_app = re.sub(r'[^A-Za-z0-9]', '', app_id_num)
                    if clean_ext == clean_app or clean_ext.endswith(clean_app) or clean_app.endswith(clean_ext):
                        checks.append({
                            "rule": "id_number_match",
                            "name": "ID Number Consistency",
                            "passed": True,
                            "severity": "info",
                            "message": f"ID number matches application: {ext_id_num}."
                        })
                    else:
                        requires_human_review = True
                        checks.append({
                            "rule": "id_number_match",
                            "name": "ID Number Consistency",
                            "passed": False,
                            "severity": "warning",
                            "message": f"ID number difference: Document shows {ext_id_num}, application has {app_id_num}."
                        })
                else:
                    checks.append({
                        "rule": "id_number_match",
                        "name": "ID Number Verification",
                        "passed": True,
                        "severity": "info",
                        "message": f"Extracted valid ID number: {ext_id_num}."
                    })
            else:
                checks.append({
                    "rule": "id_number_match",
                    "name": "ID Number Verification",
                    "passed": False,
                    "severity": "warning",
                    "message": "ID document number could not be clearly extracted."
                })
                requires_human_review = True

        # -------------------------------------------------------------
        # 5. Document Expiry Date Rule
        # -------------------------------------------------------------
        if ext_expiry:
            try:
                exp_date = datetime.datetime.strptime(ext_expiry, "%Y-%m-%d").date()
                if exp_date < self.today:
                    checks.append({
                        "rule": "document_expiry",
                        "name": "Document Validity & Expiry",
                        "passed": False,
                        "severity": "error",
                        "message": f"Document expired on {ext_expiry}. Please upload an active, unexpired document."
                    })
                else:
                    days_left = (exp_date - self.today).days
                    checks.append({
                        "rule": "document_expiry",
                        "name": "Document Validity & Expiry",
                        "passed": True,
                        "severity": "info",
                        "message": f"Document is active and valid (Expires: {ext_expiry}, in {days_left} days)."
                    })
            except Exception:
                pass

        # -------------------------------------------------------------
        # 6. Address Proof Freshness / Recency Rule
        # -------------------------------------------------------------
        if doc_type == "address":
            if ext_issue:
                try:
                    iss_date = datetime.datetime.strptime(ext_issue, "%Y-%m-%d").date()
                    age_days = (self.today - iss_date).days
                    # Utility bills/bank statements usually must be <= 90-180 days old
                    if age_days > 180:
                        checks.append({
                            "rule": "document_freshness",
                            "name": "Proof Recency (Freshness)",
                            "passed": False,
                            "severity": "error",
                            "message": f"Address document is {age_days} days old (Issued {ext_issue}). Must be issued within the last 180 days."
                        })
                    else:
                        checks.append({
                            "rule": "document_freshness",
                            "name": "Proof Recency (Freshness)",
                            "passed": True,
                            "severity": "info",
                            "message": f"Document meets recency guidelines (Issued {ext_issue}, {age_days} days ago)."
                        })
                except Exception:
                    pass

            # Address fuzzy comparison
            if ext_address and app_address:
                addr_ratio = fuzz.token_set_ratio(ext_address.lower(), app_address.lower())
                if addr_ratio >= 70:
                    checks.append({
                        "rule": "address_match",
                        "name": "Residential Address Verification",
                        "passed": True,
                        "score": round(addr_ratio, 1),
                        "severity": "info",
                        "message": f"Address matches application address ({addr_ratio}% match)."
                    })
                else:
                    requires_human_review = True
                    checks.append({
                        "rule": "address_match",
                        "name": "Residential Address Verification",
                        "passed": False,
                        "score": round(addr_ratio, 1),
                        "severity": "warning",
                        "message": f"Address difference detected: Document shows '{ext_address[:60]}...'. Application states '{app_address[:60]}...'."
                    })

        # -------------------------------------------------------------
        # 7. Quality Check Propagation
        # -------------------------------------------------------------
        quality_score = quality_result.get("quality_score", 100)
        if quality_score < 50:
            requires_human_review = True
        elif not quality_result.get("is_acceptable", True):
            requires_human_review = True

        passed_count = sum(1 for c in checks if c["passed"])
        failed_count = sum(1 for c in checks if not c["passed"] and c.get("severity") == "error")
        warning_count = sum(1 for c in checks if not c["passed"] and c.get("severity") == "warning")

        return {
            "checks": checks,
            "passed_count": passed_count,
            "failed_count": failed_count,
            "warning_count": warning_count,
            "requires_human_review": requires_human_review or (warning_count > 0)
        }
