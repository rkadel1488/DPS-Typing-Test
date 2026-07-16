const express = require('express');
const PDFDocument = require('pdfkit');
const Result = require('../models/Result');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// Generates a simple participation/winner certificate PDF for one result.
// This is intentionally minimal — swap in your school's logo/signature
// images and a nicer layout once the flow is confirmed end-to-end.
router.get('/:resultId', requireAuth, requireRole('admin', 'teacher'), async (req, res, next) => {
  try {
    const result = await Result.findById(req.params.resultId)
      .populate('student', 'name class section house')
      .populate('competition', 'name level');

    if (!result) return res.status(404).json({ message: 'Result not found' });

    const rankLabel = req.query.rank || 'Participation';

    const doc = new PDFDocument({ layout: 'landscape', size: 'A4', margin: 50 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename=certificate-${result._id}.pdf`);
    doc.pipe(res);

    doc.rect(20, 20, doc.page.width - 40, doc.page.height - 40).lineWidth(2).stroke();

    doc.fontSize(28).text('DPS Typing Championship', { align: 'center' });
    doc.moveDown(0.3);
    doc.fontSize(16).text(result.competition?.name || 'Inter House Typing Competition', { align: 'center' });
    doc.moveDown(1.5);

    doc.fontSize(14).text('This certificate is proudly presented to', { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(26).text(result.student?.name || 'Student', { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(14).text(
      `Class ${result.student?.class || ''}-${result.student?.section || ''} | ${result.house} House`,
      { align: 'center' }
    );
    doc.moveDown(1);

    doc.fontSize(16).text(`Position: ${rankLabel}`, { align: 'center' });
    doc.moveDown(0.3);
    doc.fontSize(12).text(
      `Net WPM: ${result.netWpm}  |  Accuracy: ${result.accuracy}%`,
      { align: 'center' }
    );
    doc.moveDown(2);

    doc.fontSize(11).text(`Date: ${new Date().toLocaleDateString()}`, 60, doc.page.height - 100);
    doc.text('Principal Signature: _______________', doc.page.width - 260, doc.page.height - 100);

    doc.end();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
