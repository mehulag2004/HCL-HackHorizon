import os
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

OUTPUT_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "sample_documents")
os.makedirs(OUTPUT_DIR, exist_ok=True)

def create_text_document(title, fields, bg_color=(245, 248, 252), border_color=(53, 106, 230), size=(800, 500)):
    img = Image.new("RGB", size, bg_color)
    draw = ImageDraw.Draw(img)
    
    # Outer frame
    draw.rectangle([(20, 20), (size[0]-20, size[1]-20)], outline=border_color, width=4)
    # Header box
    draw.rectangle([(20, 20), (size[0]-20, 90)], fill=border_color)
    draw.text((40, 40), title.upper(), fill=(255, 255, 255))
    
    # Draw photo placeholder
    draw.rectangle([(580, 120), (740, 320)], outline=(100, 116, 139), fill=(226, 232, 240), width=2)
    draw.text((615, 210), "[ PHOTO ]", fill=(71, 85, 105))
    
    # Draw fields
    y = 120
    for label, val in fields:
        draw.text((50, y), f"{label}:", fill=(100, 116, 139))
        draw.text((220, y), str(val), fill=(15, 23, 42))
        y += 48
        
    # Official stamp watermark
    draw.ellipse([(550, 360), (750, 460)], outline=(22, 163, 74), width=3)
    draw.text((585, 405), "OFFICIAL SEAL", fill=(22, 163, 74))
    
    return img

def create_face_portrait(size=(400, 400), with_face=True):
    img = np.full((size[1], size[0], 3), 235, dtype=np.uint8)
    if with_face:
        # Draw realistic geometric face detectable by Haar cascade or visual inspection
        center_x, center_y = size[0] // 2, size[1] // 2 - 20
        # Head / face oval
        cv2.ellipse(img, (center_x, center_y), (85, 115), 0, 0, 360, (210, 180, 150), -1)
        # Hair
        cv2.ellipse(img, (center_x, center_y - 60), (90, 60), 0, 180, 360, (40, 30, 20), -1)
        # Eyes
        cv2.ellipse(img, (center_x - 32, center_y - 15), (14, 8), 0, 0, 360, (255, 255, 255), -1)
        cv2.ellipse(img, (center_x + 32, center_y - 15), (14, 8), 0, 0, 360, (255, 255, 255), -1)
        cv2.circle(img, (center_x - 32, center_y - 15), 5, (50, 50, 50), -1)
        cv2.circle(img, (center_x + 32, center_y - 15), 5, (50, 50, 50), -1)
        # Eyebrows
        cv2.line(img, (center_x - 45, center_y - 30), (center_x - 18, center_y - 32), (40, 30, 20), 3)
        cv2.line(img, (center_x + 18, center_y - 32), (center_x + 45, center_y - 30), (40, 30, 20), 3)
        # Nose
        cv2.line(img, (center_x, center_y - 5), (center_x - 5, center_y + 18), (170, 140, 110), 2)
        cv2.line(img, (center_x - 5, center_y + 18), (center_x + 6, center_y + 18), (170, 140, 110), 2)
        # Mouth
        cv2.ellipse(img, (center_x, center_y + 45), (28, 12), 0, 0, 180, (180, 70, 70), -1)
        # Shoulders / clothing
        cv2.ellipse(img, (center_x, size[1] + 60), (180, 120), 0, 0, 360, (20, 43, 74), -1)
    else:
        # Just random noise/landscape
        cv2.rectangle(img, (50, 50), (350, 350), (180, 180, 180), -1)
        cv2.putText(img, "NO FACE DETECTED", (80, 200), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (50, 50, 50), 2)
    
    return Image.fromarray(img)

def generate_all():
    print("Generating synthetic demo documents...")
    
    # 1. Valid Passport
    p1 = create_text_document("Official Republic Passport", [
        ("Full Name", "Johnathan Doe"),
        ("Date of Birth", "1990-05-15"),
        ("Document Number", "P98765432"),
        ("Issue Date", "2020-01-10"),
        ("Expiry Date", "2030-01-10"),
        ("Nationality", "United States")
    ])
    p1.save(os.path.join(OUTPUT_DIR, "passport_valid.jpg"), quality=95)
    with open(os.path.join(OUTPUT_DIR, "passport_valid.meta.txt"), "w") as f:
        f.write("OFFICIAL REPUBLIC PASSPORT\nFull Name: Johnathan Doe\nDate of Birth: 1990-05-15\nDocument Number: P98765432\nIssue Date: 2020-01-10\nExpiry Date: 2030-01-10\nNationality: United States")

    # 2. Expired Passport
    p2 = create_text_document("Official Republic Passport", [
        ("Full Name", "Sarah Jenkins"),
        ("Date of Birth", "1988-11-20"),
        ("Document Number", "P54321098"),
        ("Issue Date", "2012-04-12"),
        ("Expiry Date", "2022-04-12"),
        ("Nationality", "United States")
    ])
    p2.save(os.path.join(OUTPUT_DIR, "passport_expired.jpg"), quality=95)
    with open(os.path.join(OUTPUT_DIR, "passport_expired.meta.txt"), "w") as f:
        f.write("OFFICIAL REPUBLIC PASSPORT\nFull Name: Sarah Jenkins\nDate of Birth: 1988-11-20\nDocument Number: P54321098\nIssue Date: 2012-04-12\nExpiry Date: 2022-04-12\nNationality: United States")

    # 3. Name Mismatch Passport
    p3 = create_text_document("Official Republic Passport", [
        ("Full Name", "Robert Alexander Davis"),
        ("Date of Birth", "1992-08-14"),
        ("Document Number", "P11223344"),
        ("Issue Date", "2021-06-01"),
        ("Expiry Date", "2031-06-01"),
        ("Nationality", "United States")
    ])
    p3.save(os.path.join(OUTPUT_DIR, "passport_name_mismatch.jpg"), quality=95)
    with open(os.path.join(OUTPUT_DIR, "passport_name_mismatch.meta.txt"), "w") as f:
        f.write("OFFICIAL REPUBLIC PASSPORT\nFull Name: Robert Alexander Davis\nDate of Birth: 1992-08-14\nDocument Number: P11223344\nIssue Date: 2021-06-01\nExpiry Date: 2031-06-01\nNationality: United States")

    # 4. Blurry Passport (blurred via OpenCV GaussianBlur)
    p4 = cv2.imread(os.path.join(OUTPUT_DIR, "passport_valid.jpg"))
    p4_blurry = cv2.GaussianBlur(p4, (31, 31), 0)
    cv2.imwrite(os.path.join(OUTPUT_DIR, "passport_blurry.jpg"), p4_blurry)
    with open(os.path.join(OUTPUT_DIR, "passport_blurry.meta.txt"), "w") as f:
        f.write("OFFICIAL ... BLURRED ... UNREADABLE ...")

    # 5. Valid Utility Bill
    u1 = create_text_document("Metro Electric Utility Bill", [
        ("Account Holder", "Johnathan Doe"),
        ("Billing Address", "742 Evergreen Terrace, Springfield, IL 62704"),
        ("Account Number", "METRO-887766"),
        ("Issue Date", "2026-10-15"),
        ("Amount Due", "$114.50"),
        ("Status", "PAID IN FULL")
    ], bg_color=(255, 255, 255), border_color=(30, 41, 59))
    u1.save(os.path.join(OUTPUT_DIR, "utility_bill_valid.jpg"), quality=95)
    with open(os.path.join(OUTPUT_DIR, "utility_bill_valid.meta.txt"), "w") as f:
        f.write("METRO ELECTRIC UTILITY BILL\nAccount Holder: Johnathan Doe\nBilling Address: 742 Evergreen Terrace, Springfield, IL 62704\nAccount Number: METRO-887766\nIssue Date: 2026-10-15\nStatus: PAID IN FULL")

    # 6. Old Utility Bill (Issued in 2022 -> exceeds 180 days)
    u2 = create_text_document("Metro Electric Utility Bill", [
        ("Account Holder", "Johnathan Doe"),
        ("Billing Address", "742 Evergreen Terrace, Springfield, IL 62704"),
        ("Account Number", "METRO-887766"),
        ("Issue Date", "2022-03-10"),
        ("Amount Due", "$98.20"),
        ("Status", "PAID IN FULL")
    ], bg_color=(255, 255, 255), border_color=(30, 41, 59))
    u2.save(os.path.join(OUTPUT_DIR, "utility_bill_old.jpg"), quality=95)
    with open(os.path.join(OUTPUT_DIR, "utility_bill_old.meta.txt"), "w") as f:
        f.write("METRO ELECTRIC UTILITY BILL\nAccount Holder: Johnathan Doe\nBilling Address: 742 Evergreen Terrace, Springfield, IL 62704\nAccount Number: METRO-887766\nIssue Date: 2022-03-10\nStatus: PAID IN FULL")

    # 7. Valid Face Portrait
    f1 = create_face_portrait(with_face=True)
    f1.save(os.path.join(OUTPUT_DIR, "portrait_valid.jpg"), quality=95)

    # 8. Invalid Portrait (No face)
    f2 = create_face_portrait(with_face=False)
    f2.save(os.path.join(OUTPUT_DIR, "portrait_no_face.jpg"), quality=95)

    print("Synthetic demo documents created successfully in:", OUTPUT_DIR)

if __name__ == "__main__":
    generate_all()
