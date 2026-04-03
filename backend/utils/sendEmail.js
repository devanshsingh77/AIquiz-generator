const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({

  service: "gmail",

  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }

});

const sendResultEmail = async (email, score, total) => {

  const mailOptions = {

    from: process.env.EMAIL_USER,
    to: email,

    subject: "Quiz Result",

    text: `Your quiz score is ${score}/${total}`

  };

  await transporter.sendMail(mailOptions);

};

module.exports = sendResultEmail;