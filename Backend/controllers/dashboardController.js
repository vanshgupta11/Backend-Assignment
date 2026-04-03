const Record = require('../models/Record');
const mongoose = require('mongoose');

exports.getDashboardSummary = async (req, res) => {
    try {
        const userId = new mongoose.Types.ObjectId(req.user.id);

        const summary = await Record.aggregate([
            { $match: { userId: userId, deletedAt: null } },
            {
                $facet: {
                    "totalIncome": [
                        { $match: { type: 'income' } },
                        { $group: { _id: null, total: { $sum: '$amount' } } }
                    ],
                    "totalExpenses": [
                        { $match: { type: 'expense' } },
                        { $group: { _id: null, total: { $sum: '$amount' } } }
                    ],
                    "categoryBreakdown": [
                        { $group: { _id: "$category", total: { $sum: "$amount" } } },
                        { $project: { category: "$_id", total: 1, _id: 0 } }
                    ],
                    "monthlyTrends": [
                        {
                            $group: {
                                _id: { $dateToString: { format: "%Y-%m", date: "$date" } },
                                income: { $sum: { $cond: [{ $eq: ["$type", "income"] }, "$amount", 0] } },
                                expenses: { $sum: { $cond: [{ $eq: ["$type", "expense"] }, "$amount", 0] } }
                            }
                        },
                        { $sort: { "_id": 1 } },
                        { $project: { month: "$_id", income: 1, expenses: 1, _id: 0 } }
                    ],
                    "recentRecords": [
                        { $sort: { date: -1 } },
                        { $limit: 5 }
                    ]
                }
            }
        ]);

        const totalIncome = summary[0].totalIncome[0]?.total || 0;
        const totalExpenses = summary[0].totalExpenses[0]?.total || 0;
        const netBalance = totalIncome - totalExpenses;

        res.send({
            totalIncome,
            totalExpenses,
            netBalance,
            categoryBreakdown: summary[0].categoryBreakdown,
            monthlyTrends: summary[0].monthlyTrends,
            recentRecords: summary[0].recentRecords
        });
    } catch (error) {
        res.status(500).send({ error: 'An error occurred while fetching dashboard data.', message: error.message });
    }
};