import cv2
import numpy as np
import os

class QualityChecker:
    def __init__(self):
        # Load Haar Cascade for face detection
        cascade_path = os.path.join(cv2.data.haarcascades, 'haarcascade_frontalface_default.xml')
        self.face_cascade = cv2.CascadeClassifier(cascade_path) if os.path.exists(cascade_path) else None

    def assess(self, image_path: str, doc_type: str = "identity") -> dict:
        """
        Assess image quality using OpenCV:
        - Resolution
        - Blur (Laplacian variance)
        - Brightness
        - Contrast
        - Cropping / border integrity
        - Face detection (for photographs)
        """
        if not os.path.exists(image_path):
            return {
                "quality_score": 0,
                "is_acceptable": False,
                "checks": [],
                "issues": ["Image file could not be found or read."],
                "metrics": {}
            }

        # Read image
        img = cv2.imread(image_path)
        if img is None:
            return {
                "quality_score": 0,
                "is_acceptable": False,
                "checks": [],
                "issues": ["Invalid or corrupted image format."],
                "metrics": {}
            }

        height, width = img.shape[:2]
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

        checks = []
        issues = []
        warnings = []
        score = 100

        # 1. Resolution Check
        min_w, min_h = (250, 250) if doc_type == "photograph" else (500, 350)
        resolution_passed = width >= min_w and height >= min_h
        if not resolution_passed:
            score -= 30
            issues.append(f"Image resolution is too low ({width}x{height}px). Minimum required is {min_w}x{min_h}px.")
            checks.append({
                "rule": "resolution",
                "name": "Image Resolution",
                "passed": False,
                "value": f"{width}x{height}",
                "message": f"Low resolution: {width}x{height}px."
            })
        else:
            checks.append({
                "rule": "resolution",
                "name": "Image Resolution",
                "passed": True,
                "value": f"{width}x{height}",
                "message": f"Optimal resolution ({width}x{height}px)."
            })

        # 2. Blur / Sharpness Check (Laplacian Variance)
        laplacian_var = float(cv2.Laplacian(gray, cv2.CV_64F).var())
        # Thresholds: < 50 severe blur, 50-100 moderate blur, > 100 sharp
        if laplacian_var < 50.0:
            score -= 40
            issues.append(f"Document image appears blurry (Sharpness index: {laplacian_var:.1f}). Text is unreadable.")
            checks.append({
                "rule": "blur",
                "name": "Image Sharpness",
                "passed": False,
                "value": round(laplacian_var, 1),
                "message": "Severe blur detected. Document details cannot be read."
            })
        elif laplacian_var < 100.0:
            score -= 15
            warnings.append(f"Image has minor blur (Sharpness index: {laplacian_var:.1f}).")
            checks.append({
                "rule": "blur",
                "name": "Image Sharpness",
                "passed": True,
                "value": round(laplacian_var, 1),
                "message": "Acceptable sharpness with slight softness."
            })
        else:
            checks.append({
                "rule": "blur",
                "name": "Image Sharpness",
                "passed": True,
                "value": round(laplacian_var, 1),
                "message": "Sharp and clear document."
            })

        # 3. Brightness / Illumination Check
        mean_brightness = float(np.mean(gray))
        if mean_brightness < 45.0:
            score -= 25
            issues.append("Image is too dark. Ensure good lighting when capturing the document.")
            checks.append({
                "rule": "brightness",
                "name": "Lighting & Exposure",
                "passed": False,
                "value": round(mean_brightness, 1),
                "message": "Image is severely underexposed/dark."
            })
        elif mean_brightness > 225.0:
            score -= 20
            warnings.append("Image is very bright or washed out by camera flash/glare.")
            checks.append({
                "rule": "brightness",
                "name": "Lighting & Exposure",
                "passed": False,
                "value": round(mean_brightness, 1),
                "message": "Strong glare or overexposure detected."
            })
        else:
            checks.append({
                "rule": "brightness",
                "name": "Lighting & Exposure",
                "passed": True,
                "value": round(mean_brightness, 1),
                "message": "Well-balanced illumination."
            })

        # 4. Contrast Check
        std_contrast = float(np.std(gray))
        if std_contrast < 30.0:
            score -= 20
            issues.append("Low contrast makes document text difficult to distinguish.")
            checks.append({
                "rule": "contrast",
                "name": "Document Contrast",
                "passed": False,
                "value": round(std_contrast, 1),
                "message": "Low image contrast."
            })
        else:
            checks.append({
                "rule": "contrast",
                "name": "Document Contrast",
                "passed": True,
                "value": round(std_contrast, 1),
                "message": "Sufficient contrast for OCR processing."
            })

        # 5. Cropping / Edge Boundary Check
        # Check if borders have dark background vs document boundary
        border_thickness = 10
        top_edge = gray[:border_thickness, :]
        bottom_edge = gray[-border_thickness:, :]
        left_edge = gray[:, :border_thickness]
        right_edge = gray[:, -border_thickness:]
        
        # Check standard deviations at edges; if edges cut through high variance text/graphics
        edge_std = np.mean([np.std(top_edge), np.std(bottom_edge), np.std(left_edge), np.std(right_edge)])
        if edge_std > 55.0 and doc_type != "photograph":
            score -= 10
            warnings.append("Document appears closely cropped or parts may be cut off near the frame edge.")
            checks.append({
                "rule": "boundary",
                "name": "Document Framing",
                "passed": True,
                "value": "tight_crop",
                "message": "Tight framing detected. Check that all edges are visible."
            })
        else:
            checks.append({
                "rule": "boundary",
                "name": "Document Framing",
                "passed": True,
                "value": "complete",
                "message": "Full document framing looks complete."
            })

        # 6. Face Detection (specifically for Photograph KYC document)
        if doc_type == "photograph" and self.face_cascade:
            faces = self.face_cascade.detectMultiScale(
                gray,
                scaleFactor=1.1,
                minNeighbors=4,
                minSize=(60, 60)
            )
            face_count = len(faces)
            if face_count == 0:
                score -= 35
                issues.append("No human face detected in the photo. Please upload a clear passport-style portrait.")
                checks.append({
                    "rule": "face_detection",
                    "name": "Facial Portrait Verification",
                    "passed": False,
                    "value": 0,
                    "message": "No face detected in portrait."
                })
            elif face_count > 1:
                score -= 20
                warnings.append("Multiple faces detected. Please upload an individual portrait.")
                checks.append({
                    "rule": "face_detection",
                    "name": "Facial Portrait Verification",
                    "passed": False,
                    "value": face_count,
                    "message": f"Found {face_count} faces in portrait."
                })
            else:
                checks.append({
                    "rule": "face_detection",
                    "name": "Facial Portrait Verification",
                    "passed": True,
                    "value": 1,
                    "message": "Single clear face detected."
                })

        # Normalize score
        final_score = max(0, min(100, score))
        is_acceptable = final_score >= 60 and len(issues) == 0

        return {
            "quality_score": final_score,
            "is_acceptable": is_acceptable,
            "checks": checks,
            "issues": issues,
            "warnings": warnings,
            "metrics": {
                "width": width,
                "height": height,
                "sharpness_laplacian": round(laplacian_var, 1),
                "brightness_mean": round(mean_brightness, 1),
                "contrast_std": round(std_contrast, 1)
            }
        }
