const Application = require("../models/Application");
const Document = require("../models/Document");
const ValidationResult = require("../models/ValidationResult");
const AuditLog = require("../models/AuditLog");
const User = require("../models/User");
const { logAudit } = require("../services/auditService");

exports.getReviewerApplications = async (req, res) => {
  try {
    console.log("Hello");
    const { status, search } = req.query;

    const allApps = await Application.find({});

    // Fetch documents and validations for each application
    const populated = await Promise.all(
      allApps.map(async (app) => {
        const user = await User.findById(app.userId);
        const docs = await Document.find({
          applicationId: app._id,
          isActive: true,
        });
        const validations = await Promise.all(
          docs.map((d) => ValidationResult.findOne({ documentId: d._id })),
        );

        const hasFlags = validations.some(
          (v) => v && (v.requiresHumanReview || v.status !== "passed"),
        );
        const passedCount = validations.filter(
          (v) => v && v.status === "passed",
        ).length;

        return {
          ...app.toObject(),
          customerName: app.formData?.full_name || user?.name || "Unknown",
          customerEmail: app.formData?.email || user?.email || "",
          documentsCount: docs.length,
          documentsPassed: passedCount,
          hasFlags,
          validations: validations.filter(Boolean),
        };
      }),
    );

    // Apply filtering
    let filtered = populated;
    if (status && status !== "all") {
      if (status === "flagged") {
        filtered = filtered.filter(
          (a) =>
            a.hasFlags && a.status !== "approved" && a.status !== "rejected",
        );
      } else {
        filtered = filtered.filter((a) => a.status === status);
      }
    }

    if (search && search.trim()) {
      const q = search.toLowerCase().trim();
      filtered = filtered.filter(
        (a) =>
          a.customerName.toLowerCase().includes(q) ||
          a.customerEmail.toLowerCase().includes(q) ||
          String(a._id).toLowerCase().includes(q),
      );
    }

    // Calculate quick counts for dashboard badges
    const summary = {
      total: populated.length,
      ready_for_review: populated.filter((a) => a.status === "ready_for_review")
        .length,
      needs_action: populated.filter((a) => a.status === "needs_action").length,
      flagged: populated.filter(
        (a) => a.hasFlags && a.status !== "approved" && a.status !== "rejected",
      ).length,
      approved: populated.filter((a) => a.status === "approved").length,
      rejected: populated.filter((a) => a.status === "rejected").length,
    };

    return res.status(200).json({
      success: true,
      summary,
      applications: filtered,
    });
  } catch (error) {
    return res
      .status(500)
      .json({
        success: false,
        message: "Could not fetch reviewer applications",
        error: error.message,
      });
  }
};

exports.getApplicationDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const application = await Application.findById(id);

    if (!application) {
      return res
        .status(404)
        .json({ success: false, message: "Application not found" });
    }

    const customer = await User.findById(application.userId);
    const documents = await Document.find({
      applicationId: id,
      isActive: true,
    });

    const docDetails = await Promise.all(
      documents.map(async (doc) => {
        const validation = await ValidationResult.findOne({
          documentId: doc._id,
        });
        const allVersions = await Document.find({
          applicationId: id,
          type: doc.type,
        });
        return {
          document: doc,
          validation: validation || null,
          versions: allVersions,
        };
      }),
    );

    const auditLogs = await AuditLog.find({ applicationId: id });
    auditLogs.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

    return res.status(200).json({
      success: true,
      application,
      customer: customer
        ? { id: customer._id, name: customer.name, email: customer.email }
        : null,
      documents: docDetails,
      auditLogs,
    });
  } catch (error) {
    return res
      .status(500)
      .json({
        success: false,
        message: "Could not fetch application review details",
        error: error.message,
      });
  }
};

exports.reviewApplication = async (req, res) => {
  try {
    const { id } = req.params;
    const { action, reviewerNotes, rejectionReason, actionRequestedNote } =
      req.body;

    const application = await Application.findById(id);
    if (!application) {
      return res
        .status(404)
        .json({ success: false, message: "Application not found" });
    }

    if (!["approve", "reject", "request_information"].includes(action)) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            "Invalid action. Allowed: approve, reject, request_information",
        });
    }

    let updatedStatus = application.status;
    const updates = {
      reviewerNotes: reviewerNotes || application.reviewerNotes,
      reviewedBy: req.user.name,
      reviewedAt: new Date(),
    };

    if (action === "approve") {
      updatedStatus = "approved";
      updates.status = "approved";
    } else if (action === "reject") {
      if (!rejectionReason || !rejectionReason.trim()) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "A rejection reason is mandatory when rejecting an application",
          });
      }
      updatedStatus = "rejected";
      updates.status = "rejected";
      updates.rejectionReason = rejectionReason.trim();
    } else if (action === "request_information") {
      if (!actionRequestedNote || !actionRequestedNote.trim()) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "Specific instructions are mandatory when requesting information",
          });
      }
      updatedStatus = "needs_action";
      updates.status = "needs_action";
      updates.actionRequestedNote = actionRequestedNote.trim();
    }

    const updatedApp = await Application.findByIdAndUpdate(id, updates, {
      new: true,
    });

    await logAudit({
      applicationId: id,
      actor: req.user.name,
      role: req.user.role,
      action: `REVIEWER_${action.toUpperCase()}`,
      details: {
        newStatus: updatedStatus,
        reviewerNotes,
        rejectionReason,
        actionRequestedNote,
      },
    });

    return res.status(200).json({
      success: true,
      message: `Application successfully marked as ${updatedStatus}`,
      application: updatedApp,
    });
  } catch (error) {
    return res
      .status(500)
      .json({
        success: false,
        message: "Error processing review decision",
        error: error.message,
      });
  }
};

exports.getAnalytics = async (req, res) => {
  try {
    const allApps = await Application.find({});
    const allValidations = await ValidationResult.find({});

    const totalApps = allApps.length;
    const approved = allApps.filter((a) => a.status === "approved").length;
    const rejected = allApps.filter((a) => a.status === "rejected").length;
    const readyForReview = allApps.filter(
      (a) => a.status === "ready_for_review",
    ).length;
    const needsAction = allApps.filter(
      (a) => a.status === "needs_action",
    ).length;

    // Issue breakdown
    const issueCounts = {
      "Image Blurry / Softness": 0,
      "Name Mismatch": 0,
      "Document Expired": 0,
      "Proof Not Recent": 0,
      "Low Contrast / Lighting": 0,
      "Document Category Mismatch": 0,
      "No Clear Face in Portrait": 0,
    };

    allValidations.forEach((v) => {
      (v.issues || []).forEach((issue) => {
        const lower = issue.toLowerCase();
        if (lower.includes("blur")) issueCounts["Image Blurry / Softness"]++;
        else if (lower.includes("name")) issueCounts["Name Mismatch"]++;
        else if (lower.includes("expired")) issueCounts["Document Expired"]++;
        else if (
          lower.includes("recent") ||
          lower.includes("old") ||
          lower.includes("freshness")
        )
          issueCounts["Proof Not Recent"]++;
        else if (
          lower.includes("dark") ||
          lower.includes("contrast") ||
          lower.includes("glare")
        )
          issueCounts["Low Contrast / Lighting"]++;
        else if (lower.includes("category") || lower.includes("type"))
          issueCounts["Document Category Mismatch"]++;
        else if (lower.includes("face"))
          issueCounts["No Clear Face in Portrait"]++;
      });
    });

    const issuesData = Object.entries(issueCounts).map(([name, count]) => ({
      name,
      count,
    }));

    // Status breakdown
    const statusData = [
      { name: "Approved", value: approved, color: "#16A34A" },
      { name: "Ready for Review", value: readyForReview, color: "#356AE6" },
      { name: "Needs Action", value: needsAction, color: "#F59E0B" },
      { name: "Rejected", value: rejected, color: "#DC2626" },
    ];

    // First time pass rate calculation: apps with 0 failed validations
    const passedValidations = allValidations.filter(
      (v) => v.status === "passed",
    ).length;
    const totalValidations = allValidations.length || 1;
    const passRate = Math.round((passedValidations / totalValidations) * 100);

    // Simulated benchmark data comparison (AI-assisted vs Traditional Manual)
    const benchmarkData = [
      {
        metric: "Avg Initial Check Time",
        manual: "48.0 hrs",
        aiAssisted: "2.4 secs",
        improvement: "99.9%",
      },
      {
        metric: "Customer Resubmission Cycle",
        manual: "4.2 days",
        aiAssisted: "12 mins",
        improvement: "98.0%",
      },
      {
        metric: "Reviewer Review Duration",
        manual: "18 mins",
        aiAssisted: "2.5 mins",
        improvement: "86.1%",
      },
      {
        metric: "First-Touch Pass Rate",
        manual: "54%",
        aiAssisted: "89%",
        improvement: "+35%",
      },
    ];

    return res.status(200).json({
      success: true,
      metrics: {
        totalApplications: totalApps,
        readyForReview,
        needsAction,
        approved,
        rejected,
        firstTimePassRate: passRate,
        totalDocumentsValidated: allValidations.length,
      },
      statusDistribution: statusData,
      issueDistribution: issuesData,
      benchmarkData,
    });
  } catch (error) {
    return res
      .status(500)
      .json({
        success: false,
        message: "Could not fetch analytics",
        error: error.message,
      });
  }
};
