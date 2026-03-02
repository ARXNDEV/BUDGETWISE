const nodemailer = require('nodemailer');

// To use this, add EMAIL_USER and EMAIL_PASS to your server/.env file.
const transporter = nodemailer.createTransport({
    service: 'gmail', // You can use other services as well
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS, // Needs to be an App Password if using Gmail with 2FA
    },
});

const sendMonthlyReportEmail = async (userEmail, userName, income, expense, balance) => {
    // If email credentials aren't set, we just log a mock alert
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        console.log(`[MOCK EMAIL] To: ${userEmail} | Income: ₹${income} | Expense: ₹${expense} | Balance: ₹${balance}`);
        return;
    }

    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: userEmail,
        subject: `Your BudgetWise Monthly Report`,
        html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Hello ${userName},</h2>
        <p>Here is your monthly summary for your BudgetWise account:</p>
        <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <ul style="list-style-type: none; padding: 0;">
            <li style="margin-bottom: 10px;"><strong>Total Income:</strong> <span style="color: #10b981;">₹${income.toLocaleString('en-IN')}</span></li>
            <li style="margin-bottom: 10px;"><strong>Total Expense:</strong> <span style="color: #ef4444;">₹${expense.toLocaleString('en-IN')}</span></li>
            <li><strong>Net Balance:</strong> <span style="color: ${balance >= 0 ? '#10b981' : '#ef4444'};">₹${balance.toLocaleString('en-IN')}</span></li>
          </ul>
        </div>
        <p>${balance >= 0 ? "Great job! You stayed in the positive this month." : "Looks like your expenses exceeded your income this month. Let's aim to save next month!"}</p>
        <br>
        <p>Happy Tracking,</p>
        <p><strong>The BudgetWise Team</strong></p>
      </div>
    `,
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(`Monthly report sent successfully to ${userEmail}`);
    } catch (error) {
        console.error(`Error sending monthly report to ${userEmail}:`, error.message);
    }
};

module.exports = {
    sendMonthlyReportEmail,
};
