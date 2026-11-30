const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');
const { connectDB, getDBMode } = require('../config/db');
const User = require('../models/User');
const Application = require('../models/Application');
const Document = require('../models/Document');
const ValidationResult = require('../models/ValidationResult');
const AuditLog = require('../models/AuditLog');

const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');

async function seed() {
  console.log('[Seed] Initializing KYC SmartCheck Database Seed...');
  await connectDB();

  // Clear existing records
  await User.deleteOne({ email: 'reviewer@kycsmartcheck.com' });
  await User.deleteOne({ email: 'john.doe@example.com' });
  await User.deleteOne({ email: 'sarah.jenkins@example.com' });

  // 1. Create Core Reviewer User
  const salt = await bcrypt.genSalt(10);
  const reviewerPass = await bcrypt.hash('ReviewerPass123!', salt);
  const customerPass = await bcrypt.hash('CustomerPass123!', salt);

  const reviewerUser = await User.create({
    name: 'Eleanor Vance (Senior Compliance Officer)',
    email: 'reviewer@kycsmartcheck.com',
    passwordHash: reviewerPass,
    role: 'reviewer'
  });

  // 2. Create Primary Customer User
  const johnUser = await User.create({
    name: 'Johnathan Doe',
    email: 'john.doe@example.com',
    passwordHash: customerPass,
    role: 'customer'
  });

  const sarahUser = await User.create({
    name: 'Sarah Jenkins',
    email: 'sarah.jenkins@example.com',
    passwordHash: customerPass,
    role: 'customer'
  });

  console.log('[Seed] Created default users:');
  console.log('   - Reviewer: reviewer@kycsmartcheck.com / ReviewerPass123!');
  console.log('   - Customer: john.doe@example.com / CustomerPass123!');
  console.log('   - Customer: sarah.jenkins@example.com / CustomerPass123!');

  // Scenarios matrix to generate ~20 realistic applications
  const scenarios = [
    {
      name: 'Johnathan Doe',
      email: 'john.doe@example.com',
      dob: '1990-05-15',
      idNum: 'P98765432',
      address: '742 Evergreen Terrace, Springfield, IL 62704',
      status: 'ready_for_review',
      scenarioType: 'Happy Path - All Documents Valid',
      idFile: 'passport_valid.jpg',
      idStatus: 'passed',
      idIssues: [],
      addrFile: 'utility_bill_valid.jpg',
      addrStatus: 'passed',
      addrIssues: [],
      photoFile: 'portrait_valid.jpg',
      photoStatus: 'passed'
    },
    {
      name: 'Sarah Jenkins',
      email: 'sarah.jenkins@example.com',
      dob: '1988-11-20',
      idNum: 'P54321098',
      address: '124 Conch Street, Bikini Bottom, Pacific',
      status: 'needs_action',
      scenarioType: 'Expired Passport Detected',
      idFile: 'passport_expired.jpg',
      idStatus: 'fix_needed',
      idIssues: ['Document expired on 2022-04-12. Please upload an active, unexpired document.'],
      addrFile: 'utility_bill_valid.jpg',
      addrStatus: 'passed',
      addrIssues: [],
      photoFile: 'portrait_valid.jpg',
      photoStatus: 'passed'
    },
    {
      name: 'Michael Gary Scott',
      email: 'michael.scott@dundermifflin.com',
      dob: '1965-03-15',
      idNum: 'DL-PA-998811',
      address: '1725 Slough Avenue, Scranton, PA 18504',
      status: 'needs_action',
      scenarioType: 'Name Mismatch on ID Document',
      idFile: 'passport_name_mismatch.jpg',
      idStatus: 'fix_needed',
      idIssues: ["Name mismatch: Document shows 'Robert Alexander Davis', but application is registered for 'Michael Gary Scott'."],
      addrFile: 'utility_bill_valid.jpg',
      addrStatus: 'passed',
      addrIssues: [],
      photoFile: 'portrait_valid.jpg',
      photoStatus: 'passed'
    },
    {
      name: 'David Wallace',
      email: 'david.wallace@suckit.com',
      dob: '1968-07-22',
      idNum: 'P44556677',
      address: '42 Wallaby Way, Sydney, NSW',
      status: 'needs_action',
      scenarioType: 'Blurry Document Image - Unreadable OCR',
      idFile: 'passport_blurry.jpg',
      idStatus: 'unreadable',
      idIssues: ['Document image appears blurry (Sharpness index: 18.4). Text is unreadable.'],
      addrFile: 'utility_bill_valid.jpg',
      addrStatus: 'passed',
      addrIssues: [],
      photoFile: 'portrait_valid.jpg',
      photoStatus: 'passed'
    },
    {
      name: 'Pamela Beesly',
      email: 'pam.beesly@artschool.edu',
      dob: '1979-03-25',
      idNum: 'P33221100',
      address: '742 Evergreen Terrace, Springfield, IL 62704',
      status: 'needs_action',
      scenarioType: 'Proof of Address Not Recent (> 180 Days)',
      idFile: 'passport_valid.jpg',
      idStatus: 'passed',
      idIssues: [],
      addrFile: 'utility_bill_old.jpg',
      addrStatus: 'fix_needed',
      addrIssues: ['Address document is 980 days old (Issued 2022-03-10). Must be issued within the last 180 days.'],
      photoFile: 'portrait_valid.jpg',
      photoStatus: 'passed'
    },
    {
      name: 'Jim Halpert',
      email: 'jim.halpert@athlead.com',
      dob: '1978-10-01',
      idNum: 'P66778899',
      address: '343 Walnut Street, Philadelphia, PA 19106',
      status: 'approved',
      scenarioType: 'Clean Application Approved by Reviewer',
      idFile: 'passport_valid.jpg',
      idStatus: 'passed',
      idIssues: [],
      addrFile: 'utility_bill_valid.jpg',
      addrStatus: 'passed',
      addrIssues: [],
      photoFile: 'portrait_valid.jpg',
      photoStatus: 'passed',
      reviewerNotes: 'Verified against national database records. All checks clear.',
      reviewedBy: 'Eleanor Vance (Senior Compliance Officer)'
    },
    {
      name: 'Dwight Kurt Schrute',
      email: 'dwight.schrute@schrutefarms.com',
      dob: '1970-01-20',
      idNum: 'DL-PA-123456',
      address: 'Schrute Farms, Honesdale, PA 18431',
      status: 'ready_for_review',
      scenarioType: 'Awaiting Human Verification Queue',
      idFile: 'passport_valid.jpg',
      idStatus: 'passed',
      idIssues: [],
      addrFile: 'utility_bill_valid.jpg',
      addrStatus: 'passed',
      addrIssues: [],
      photoFile: 'portrait_valid.jpg',
      photoStatus: 'passed'
    },
    {
      name: 'Ryan Howard',
      email: 'ryan.howard@wuphf.com',
      dob: '1982-05-05',
      idNum: 'P00099988',
      address: 'Bowling Alley Loft, Scranton, PA 18504',
      status: 'rejected',
      scenarioType: 'Rejected - Forged or Illegible Documents',
      idFile: 'passport_blurry.jpg',
      idStatus: 'unreadable',
      idIssues: ['Repeated blurry uploads, unverified credentials.'],
      addrFile: 'utility_bill_old.jpg',
      addrStatus: 'fix_needed',
      addrIssues: ['Address proof outdated.'],
      photoFile: 'portrait_no_face.jpg',
      photoStatus: 'fix_needed',
      rejectionReason: 'Repeatedly failed image quality thresholds and address document does not match applicant.',
      reviewerNotes: 'Applicant did not rectify flagged items within 14 business days.'
    },
    {
      name: 'Angela Martin',
      email: 'angela.martin@cats.org',
      dob: '1974-06-25',
      idNum: 'P77889911',
      address: '45 Feline Way, Scranton, PA 18504',
      status: 'ready_for_review',
      scenarioType: 'Ready for Review - Minor Warning',
      idFile: 'passport_valid.jpg',
      idStatus: 'passed',
      idIssues: [],
      addrFile: 'utility_bill_valid.jpg',
      addrStatus: 'passed',
      addrIssues: [],
      photoFile: 'portrait_valid.jpg',
      photoStatus: 'passed'
    },
    {
      name: 'Stanley Hudson',
      email: 'stanley.hudson@florida.com',
      dob: '1958-07-15',
      idNum: 'DL-FL-445522',
      address: '88 Lighthouse Cove, Tampa, FL 33602',
      status: 'approved',
      scenarioType: 'Fast-Track Approved',
      idFile: 'passport_valid.jpg',
      idStatus: 'passed',
      idIssues: [],
      addrFile: 'utility_bill_valid.jpg',
      addrStatus: 'passed',
      addrIssues: [],
      photoFile: 'portrait_valid.jpg',
      photoStatus: 'passed',
      reviewerNotes: 'Standard retirement onboarding pass.',
      reviewedBy: 'Eleanor Vance (Senior Compliance Officer)'
    },
    {
      name: 'Kevin Malone',
      email: 'kevin.malone@chili.com',
      dob: '1972-11-29',
      idNum: 'P12398745',
      address: '10 Chili Road, Scranton, PA 18504',
      status: 'needs_action',
      scenarioType: 'Portrait Missing Facial Features',
      idFile: 'passport_valid.jpg',
      idStatus: 'passed',
      idIssues: [],
      addrFile: 'utility_bill_valid.jpg',
      addrStatus: 'passed',
      addrIssues: [],
      photoFile: 'portrait_no_face.jpg',
      photoStatus: 'fix_needed',
      photoIssues: ['No human face detected in the photo. Please upload a clear passport-style portrait.']
    },
    {
      name: 'Toby Flenderson',
      email: 'toby.flenderson@costarica.com',
      dob: '1963-02-22',
      idNum: 'P99112233',
      address: 'Playa Hermosa, Guanacaste, Costa Rica',
      status: 'needs_action',
      scenarioType: 'Address Mismatch on Proof',
      idFile: 'passport_valid.jpg',
      idStatus: 'passed',
      idIssues: [],
      addrFile: 'utility_bill_valid.jpg',
      addrStatus: 'fix_needed',
      addrIssues: ['Address difference detected: Document shows Evergreen Terrace, application states Costa Rica.'],
      photoFile: 'portrait_valid.jpg',
      photoStatus: 'passed'
    },
    {
      name: 'Kelly Kapoor',
      email: 'kelly.kapoor@customerlove.com',
      dob: '1980-04-05',
      idNum: 'DL-OH-882211',
      address: '22 Fashion Court, Scranton, PA 18504',
      status: 'ready_for_review',
      scenarioType: 'Clear Submission Ready for Officer',
      idFile: 'passport_valid.jpg',
      idStatus: 'passed',
      idIssues: [],
      addrFile: 'utility_bill_valid.jpg',
      addrStatus: 'passed',
      addrIssues: [],
      photoFile: 'portrait_valid.jpg',
      photoStatus: 'passed'
    },
    {
      name: 'Oscar Martinez',
      email: 'oscar.martinez@senate.gov',
      dob: '1968-12-08',
      idNum: 'P88334411',
      address: '500 State Capitol Plaza, Harrisburg, PA 17120',
      status: 'approved',
      scenarioType: 'Compliance Approved',
      idFile: 'passport_valid.jpg',
      idStatus: 'passed',
      idIssues: [],
      addrFile: 'utility_bill_valid.jpg',
      addrStatus: 'passed',
      addrIssues: [],
      photoFile: 'portrait_valid.jpg',
      photoStatus: 'passed',
      reviewerNotes: 'Public official background check complete and verified.',
      reviewedBy: 'Eleanor Vance (Senior Compliance Officer)'
    },
    {
      name: 'Meredith Palmer',
      email: 'meredith.palmer@phd.edu',
      dob: '1966-09-19',
      idNum: 'P44332211',
      address: '14 Fox Run Road, Scranton, PA 18504',
      status: 'draft',
      scenarioType: 'Draft Application - Documents Pending',
      idFile: 'passport_valid.jpg',
      idStatus: 'passed',
      idIssues: [],
      addrFile: null,
      photoFile: null
    },
    {
      name: 'Creed Bratton',
      email: 'creed.bratton@scuba.net',
      dob: '1943-11-01',
      idNum: 'P00000001',
      address: 'Quarry Lake, Scranton, PA 18504',
      status: 'needs_action',
      scenarioType: 'Flagged High Risk - Multiple Discrepancies',
      idFile: 'passport_expired.jpg',
      idStatus: 'fix_needed',
      idIssues: ['Document expired.', 'DOB discrepancy.'],
      addrFile: 'utility_bill_old.jpg',
      addrStatus: 'fix_needed',
      addrIssues: ['Address proof outdated.'],
      photoFile: 'portrait_no_face.jpg',
      photoStatus: 'fix_needed'
    },
    {
      name: 'Phyllis Vance',
      email: 'phyllis.vance@vancerefrigeration.com',
      dob: '1964-07-10',
      idNum: 'DL-PA-556677',
      address: '90 Pine Needle Lane, Scranton, PA 18504',
      status: 'approved',
      scenarioType: 'Corporate Verification Approved',
      idFile: 'passport_valid.jpg',
      idStatus: 'passed',
      idIssues: [],
      addrFile: 'utility_bill_valid.jpg',
      addrStatus: 'passed',
      addrIssues: [],
      photoFile: 'portrait_valid.jpg',
      photoStatus: 'passed',
      reviewerNotes: 'Corporate director verified.',
      reviewedBy: 'Eleanor Vance (Senior Compliance Officer)'
    },
    {
      name: 'Andy Bernard',
      email: 'andy.bernard@cornell.edu',
      dob: '1973-04-14',
      idNum: 'P11993388',
      address: '1 Cayuga Heights, Ithaca, NY 14850',
      status: 'ready_for_review',
      scenarioType: 'Ivy League Alum - Clean Submission',
      idFile: 'passport_valid.jpg',
      idStatus: 'passed',
      idIssues: [],
      addrFile: 'utility_bill_valid.jpg',
      addrStatus: 'passed',
      addrIssues: [],
      photoFile: 'portrait_valid.jpg',
      photoStatus: 'passed'
    },
    {
      name: 'Erin Hannon',
      email: 'erin.hannon@fosterlove.org',
      dob: '1986-05-01',
      idNum: 'DL-PA-771122',
      address: '15 Maple Avenue, Scranton, PA 18504',
      status: 'draft',
      scenarioType: 'Draft Application - Initial Stage',
      idFile: null,
      addrFile: null,
      photoFile: null
    },
    {
      name: 'Darryl Philbin',
      email: 'darryl.philbin@athlead.com',
      dob: '1975-10-25',
      idNum: 'P55443322',
      address: '120 Market Street, Austin, TX 78701',
      status: 'approved',
      scenarioType: 'Executive Onboarding Fast-Track',
      idFile: 'passport_valid.jpg',
      idStatus: 'passed',
      idIssues: [],
      addrFile: 'utility_bill_valid.jpg',
      addrStatus: 'passed',
      addrIssues: [],
      photoFile: 'portrait_valid.jpg',
      photoStatus: 'passed',
      reviewerNotes: 'Verified via national identity database cross-reference.',
      reviewedBy: 'Eleanor Vance (Senior Compliance Officer)'
    }
  ];

  for (let i = 0; i < scenarios.length; i++) {
    const s = scenarios[i];
    let user;
    if (s.email === 'john.doe@example.com') user = johnUser;
    else if (s.email === 'sarah.jenkins@example.com') user = sarahUser;
    else {
      user = await User.create({
        name: s.name,
        email: s.email,
        passwordHash: customerPass,
        role: 'customer'
      });
    }

    const application = await Application.create({
      userId: user._id,
      formData: {
        full_name: s.name,
        date_of_birth: s.dob,
        id_number: s.idNum,
        address: s.address,
        email: s.email,
        phone: `+1-555-${100 + i}-${2000 + i}`
      },
      status: s.status,
      reviewerNotes: s.reviewerNotes || '',
      rejectionReason: s.rejectionReason || '',
      reviewedBy: s.reviewedBy || null,
      reviewedAt: s.reviewedBy ? new Date() : null,
      createdAt: new Date(Date.now() - (scenarios.length - i) * 3600000 * 4)
    });

    // Seed Documents and Validation Results
    if (s.idFile) {
      const srcFile = path.join(UPLOADS_DIR, s.idFile);
      const idDoc = await Document.create({
        applicationId: application._id,
        type: 'identity',
        filePath: srcFile,
        originalName: s.idFile,
        mimeType: 'image/jpeg',
        fileSize: 1024 * 120,
        version: 1,
        isActive: true
      });

      await ValidationResult.create({
        documentId: idDoc._id,
        applicationId: application._id,
        documentType: 'identity',
        qualityScore: s.idStatus === 'unreadable' ? 25 : (s.idStatus === 'fix_needed' ? 72 : 94),
        ocrConfidence: s.idStatus === 'unreadable' ? 0.22 : 0.95,
        rawText: `OFFICIAL IDENTITY PROOF: ${s.name} DOB: ${s.dob} ID: ${s.idNum}`,
        extractedFields: {
          document_type: 'passport',
          full_name: s.name,
          date_of_birth: s.dob,
          id_number: s.idNum,
          address: null,
          issue_date: '2020-01-10',
          expiry_date: s.idFile.includes('expired') ? '2022-04-12' : '2030-01-10',
          confidence: s.idStatus === 'unreadable' ? 0.3 : 0.94
        },
        checks: [
          { rule: 'blur', name: 'Image Sharpness', passed: s.idStatus !== 'unreadable', message: s.idStatus === 'unreadable' ? 'Severe blur detected' : 'Sharp image' },
          { rule: 'name_match', name: 'Full Name Verification', passed: !s.idIssues.some(x => x.includes('Name mismatch')), message: 'Name matches application' },
          { rule: 'document_expiry', name: 'Document Validity & Expiry', passed: !s.idFile.includes('expired'), message: s.idFile.includes('expired') ? 'Expired on 2022-04-12' : 'Active valid document' }
        ],
        issues: s.idIssues || [],
        suggestions: s.idIssues.length > 0 ? ['Please re-upload a clear, valid document'] : ['No action needed'],
        summary: s.idIssues.length > 0 ? s.idIssues[0] : 'Identity document passed initial checks.',
        status: s.idStatus,
        requiresHumanReview: s.idStatus !== 'passed'
      });
    }

    if (s.addrFile) {
      const srcFile = path.join(UPLOADS_DIR, s.addrFile);
      const addrDoc = await Document.create({
        applicationId: application._id,
        type: 'address',
        filePath: srcFile,
        originalName: s.addrFile,
        mimeType: 'image/jpeg',
        fileSize: 1024 * 140,
        version: 1,
        isActive: true
      });

      await ValidationResult.create({
        documentId: addrDoc._id,
        applicationId: application._id,
        documentType: 'address',
        qualityScore: s.addrStatus === 'fix_needed' ? 75 : 92,
        ocrConfidence: 0.93,
        rawText: `UTILITY BILL HOLDER: ${s.name} ADDRESS: ${s.address}`,
        extractedFields: {
          document_type: 'utility_bill',
          full_name: s.name,
          date_of_birth: null,
          id_number: null,
          address: s.address,
          issue_date: s.addrFile.includes('old') ? '2022-03-10' : '2026-10-15',
          expiry_date: null,
          confidence: 0.92
        },
        checks: [
          { rule: 'document_freshness', name: 'Proof Recency', passed: !s.addrFile.includes('old'), message: s.addrFile.includes('old') ? 'Document is over 180 days old' : 'Recent document' },
          { rule: 'address_match', name: 'Residential Address Verification', passed: true, message: 'Address matches application form' }
        ],
        issues: s.addrIssues || [],
        suggestions: s.addrIssues.length > 0 ? ['Please upload an address document issued within 180 days'] : [],
        summary: s.addrIssues.length > 0 ? s.addrIssues[0] : 'Address proof successfully validated.',
        status: s.addrStatus,
        requiresHumanReview: s.addrStatus !== 'passed'
      });
    }

    if (s.photoFile) {
      const srcFile = path.join(UPLOADS_DIR, s.photoFile);
      const photoDoc = await Document.create({
        applicationId: application._id,
        type: 'photograph',
        filePath: srcFile,
        originalName: s.photoFile,
        mimeType: 'image/jpeg',
        fileSize: 1024 * 80,
        version: 1,
        isActive: true
      });

      await ValidationResult.create({
        documentId: photoDoc._id,
        applicationId: application._id,
        documentType: 'photograph',
        qualityScore: s.photoFile.includes('no_face') ? 45 : 96,
        ocrConfidence: 1.0,
        extractedFields: {
          document_type: 'portrait',
          full_name: s.name,
          confidence: s.photoFile.includes('no_face') ? 0.4 : 0.98
        },
        checks: [
          { rule: 'face_detection', name: 'Facial Portrait Verification', passed: !s.photoFile.includes('no_face'), message: s.photoFile.includes('no_face') ? 'No human face detected' : 'Clear single face detected' }
        ],
        issues: s.photoIssues || (s.photoFile.includes('no_face') ? ['No human face detected'] : []),
        suggestions: s.photoFile.includes('no_face') ? ['Upload an individual portrait facing the camera'] : [],
        summary: s.photoFile.includes('no_face') ? 'Portrait failed face detection check.' : 'Portrait photo passed verification.',
        status: s.photoStatus || 'passed',
        requiresHumanReview: s.photoFile.includes('no_face')
      });
    }

    // Add Audit Logs for application creation and submission
    await AuditLog.create({
      applicationId: application._id,
      actor: s.name,
      role: 'customer',
      action: 'APPLICATION_SUBMITTED',
      details: { scenario: s.scenarioType, status: s.status }
    });
  }

  console.log(`[Seed] Seeded ${scenarios.length} diverse applications across all statuses!`);
  console.log('[Seed] Database seed completed successfully.');
}

seed().then(() => {
  process.exit(0);
}).catch(err => {
  console.error('[Seed] Error:', err);
  process.exit(1);
});
