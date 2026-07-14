import Lead from '../models/Lead.js';
import Activity from '../models/Activity.js';

// @desc    Submit public contact form
// @route   POST /api/public/contact
// @access  Public
export const submitContactForm = async (req, res, next) => {
  try {
    const { name, email, phone, message, source } = req.body;

    const lead = await Lead.create({
      fullName: name,
      email,
      phone,
      source: source || 'Website',
      notes: message ? `Contact Form Message: ${message}` : '',
      status: 'New',
    });

    await Activity.create({
      lead: lead._id,
      action: 'Lead Created',
      details: 'Created automatically via public contact form API',
    });

    res.status(201).json({ success: true, message: 'Message received successfully.' });
  } catch (error) {
    next(error);
  }
};
