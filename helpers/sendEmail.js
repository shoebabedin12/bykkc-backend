const nodemailer = require("nodemailer");

async function sendEmail(email, verify, template){
    let transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS, 
        },
      });
    
      // send mail with defined transport object
      let info = await transporter.sendMail({
        from: process.env.EMAIL_USER, // sender address
        to: email, // list of receivers
        subject: "Your BYKKC verification code", // Subject line
        text: `Your BYKKC verification code is: ${verify}`, // plain text body
        html: template(verify), // html body
      });
}

module.exports = sendEmail;