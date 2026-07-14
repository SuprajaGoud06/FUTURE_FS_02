import Lead from '../models/Lead.js';
import Activity from '../models/Activity.js';
import Note from '../models/Note.js';
import Task from '../models/Task.js';

// Helper to log activity
const logActivity = async (leadId, action, details, performedBy) => {
  await Activity.create({ lead: leadId, action, details, performedBy });
};

// @desc    Get all leads with pagination, search, and filters
// @route   GET /api/leads
// @access  Private
export const getLeads = async (req, res, next) => {
  try {
    const pageSize = Number(req.query.limit) || 10;
    const page = Number(req.query.page) || 1;

    const keyword = req.query.keyword
      ? {
          $or: [
            { fullName: { $regex: req.query.keyword, $options: 'i' } },
            { email: { $regex: req.query.keyword, $options: 'i' } },
            { company: { $regex: req.query.keyword, $options: 'i' } },
            { phone: { $regex: req.query.keyword, $options: 'i' } },
          ],
        }
      : {};

    const filters = {};
    if (req.query.status) filters.status = req.query.status;
    if (req.query.priority) filters.priority = req.query.priority;
    if (req.query.source) filters.source = req.query.source;

    let sort = { createdAt: -1 }; // Newest
    if (req.query.sort === 'Oldest') sort = { createdAt: 1 };
    if (req.query.sort === 'Alphabetical') sort = { fullName: 1 };

    const count = await Lead.countDocuments({ ...keyword, ...filters });
    const leads = await Lead.find({ ...keyword, ...filters })
      .sort(sort)
      .limit(pageSize)
      .skip(pageSize * (page - 1))
      .populate('assignedTo', 'name email');

    res.json({
      leads,
      page,
      pages: Math.ceil(count / pageSize),
      total: count,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get lead by ID
// @route   GET /api/leads/:id
// @access  Private
export const getLeadById = async (req, res, next) => {
  try {
    const lead = await Lead.findById(req.params.id)
      .populate('assignedTo', 'name email');

    if (lead) {
      const activities = await Activity.find({ lead: lead._id }).sort({ createdAt: -1 });
      const notes = await Note.find({ lead: lead._id }).sort({ createdAt: -1 }).populate('createdBy', 'name');
      const tasks = await Task.find({ lead: lead._id }).sort({ dueDate: 1 });

      res.json({ ...lead.toObject(), activities, notes, tasks });
    } else {
      res.status(404);
      throw new Error('Lead not found');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Create new lead
// @route   POST /api/leads
// @access  Private
export const createLead = async (req, res, next) => {
  try {
    const lead = new Lead({
      ...req.body,
      assignedTo: req.user._id,
    });

    const createdLead = await lead.save();
    await logActivity(createdLead._id, 'Lead Created', 'Lead was created manually', req.user._id);

    res.status(201).json(createdLead);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a lead
// @route   PUT /api/leads/:id
// @access  Private
export const updateLead = async (req, res, next) => {
  try {
    const lead = await Lead.findById(req.params.id);

    if (lead) {
      const oldStatus = lead.status;
      Object.assign(lead, req.body);
      
      const updatedLead = await lead.save();

      if (oldStatus !== updatedLead.status) {
        await logActivity(updatedLead._id, 'Status Changed', `Changed status from ${oldStatus} to ${updatedLead.status}`, req.user._id);
      } else {
        await logActivity(updatedLead._id, 'Lead Edited', 'Lead profile was updated', req.user._id);
      }

      res.json(updatedLead);
    } else {
      res.status(404);
      throw new Error('Lead not found');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a lead
// @route   DELETE /api/leads/:id
// @access  Private
export const deleteLead = async (req, res, next) => {
  try {
    const lead = await Lead.findById(req.params.id);

    if (lead) {
      await Lead.deleteOne({ _id: lead._id });
      await Note.deleteMany({ lead: lead._id });
      await Task.deleteMany({ lead: lead._id });
      await Activity.deleteMany({ lead: lead._id });
      res.json({ message: 'Lead removed' });
    } else {
      res.status(404);
      throw new Error('Lead not found');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Add a note to lead
// @route   POST /api/leads/:id/note
// @access  Private
export const addNote = async (req, res, next) => {
  try {
    const { title, description } = req.body;
    const lead = await Lead.findById(req.params.id);

    if (lead) {
      const note = await Note.create({
        lead: lead._id,
        title,
        description,
        createdBy: req.user._id,
      });

      await logActivity(lead._id, 'Note Added', `Added note: ${title}`, req.user._id);
      res.status(201).json(note);
    } else {
      res.status(404);
      throw new Error('Lead not found');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Add a task to lead
// @route   POST /api/leads/:id/task
// @access  Private
export const addTask = async (req, res, next) => {
  try {
    const { title, dueDate, priority } = req.body;
    const lead = await Lead.findById(req.params.id);

    if (lead) {
      const task = await Task.create({
        lead: lead._id,
        title,
        dueDate,
        priority,
        assignedTo: req.user._id,
      });

      await logActivity(lead._id, 'Task Assigned', `Assigned task: ${title}`, req.user._id);
      res.status(201).json(task);
    } else {
      res.status(404);
      throw new Error('Lead not found');
    }
  } catch (error) {
    next(error);
  }
};
