import Mailgen from 'mailgen';
import nodemailer from 'nodemailer';
const sendEmail=async (options) => {
   const mailGenerator= new Mailgen({
        theme:'default',
        product:{
            name:"Ticket Booking system",
            link:"https://ticketbooking.com"
        }
    })
    const emailTextual=mailGenerator.generatePlaintext(options.mailgenContent)
    const emailHTML=mailGenerator.generate(options.mailgenContent)
   const transporter= nodemailer.createTransport({
        host:process.env.MAIL_PORT_SMTP_HOST,
        port:process.env.MAIL_PORT_SMTP_PORT,
        auth:{
            user:process.env.MAIL_PORT_SMTP_USER,
            pass:process.env.MAIL_PORT_SMTP_PASS,
        }
    })
    const mail={
        from:"saithshaheer5@gmail.com",
        subject:options.subject,
        to:options.email,
        text:emailTextual,
        html:emailHTML
    }
    try {
        await transporter.sendMail(mail)
    } catch (error) {
       console.error('Email service failed',error)   
    }
}
export default sendEmail;