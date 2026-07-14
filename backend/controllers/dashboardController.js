import Lead from '../models/Lead.js';
import Activity from '../models/Activity.js';

// @desc    Get dashboard statistics
// @route   GET /api/dashboard
// @access  Private
export const getDashboardStats = async (req, res, next) => {
  try {
    const totalLeads = await Lead.countDocuments();
    const newLeads = await Lead.countDocuments({ status: 'New' });
    const contacted = await Lead.countDocuments({ status: 'Contacted' });
    const converted = await Lead.countDocuments({ status: 'Converted' });
    const lost = await Lead.countDocuments({ status: 'Lost' });

    // Dummy revenue calc based on converted leads
    const convertedLeads = await Lead.find({ status: 'Converted' });
    const revenue = convertedLeads.reduce((acc, lead) => acc + (lead.expectedDealSize || 0), 0);

    // Group for pie chart
    const statusDistribution = await Lead.aggregate([
      { $group: { _id: '$status', value: { $sum: 1 } } }
    ]);
    const pieData = statusDistribution.map(s => ({ name: s._id, value: s.value }));

    // Group by source
    const sourceDistribution = await Lead.aggregate([
      { $group: { _id: '$source', value: { $sum: 1 } } }
    ]);
    const sourceData = sourceDistribution.map(s => ({ name: s._id, value: s.value }));

    // Recent Activity
    const recentActivity = await Activity.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('lead', 'fullName')
      .populate('performedBy', 'name');

    // Latest Leads
    const latestLeads = await Lead.find()
      .sort({ createdAt: -1 })
      .limit(5);

    // Monthly data (dummy logic for last 6 months)
    const monthlyData = [
      { name: 'Jan', leads: 40, converted: 24 },
      { name: 'Feb', leads: 30, converted: 13 },
      { name: 'Mar', leads: 20, converted: 38 },
      { name: 'Apr', leads: 27, converted: 39 },
      { name: 'May', leads: 18, converted: 48 },
      { name: 'Jun', leads: 23, converted: 38 },
    ];

    res.json({
      summary: { totalLeads, newLeads, contacted, converted, lost, revenue },
      charts: { pieData, sourceData, monthlyData },
      recentActivity,
      latestLeads,
    });
  } catch (error) {
    next(error);
  }
};
