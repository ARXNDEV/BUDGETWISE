const cron = require('node-cron');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const { sendMonthlyReportEmail } = require('../services/emailService');

const startMonthlyReportJob = () => {
    // Runs at 00:00 on the 1st day of every month
    // Minute = 0, Hour = 0, Day of month = 1, Month = *, Day of week = *
    cron.schedule('0 0 1 * *', async () => {
        console.log('Running monthly email report job...');
        try {
            const now = new Date();

            // Calculate start and end date of the previous month
            const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
            const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);

            const users = await User.find();

            for (const user of users) {
                const transactions = await Transaction.find({
                    user: user._id,
                    date: { $gte: startOfLastMonth, $lte: endOfLastMonth }
                });

                if (transactions.length > 0) {
                    let income = 0;
                    let expense = 0;

                    transactions.forEach(tx => {
                        if (tx.type === 'income') income += tx.amount;
                        else if (tx.type === 'expense') expense += tx.amount;
                    });

                    const balance = income - expense;
                    await sendMonthlyReportEmail(user.email, user.name, income, expense, balance);
                }
            }
            console.log('Monthly report job finished fetching and sending emails.');
        } catch (error) {
            console.error('Error in monthly report job:', error);
        }
    });

    console.log('✅ Monthly report cron job scheduled.');
};

module.exports = startMonthlyReportJob;
