const buildActionTemplate = ({
  userName,
  intro,
  instructions,
  buttonColor,
  buttonText,
  url,
  outro,
}) => ({
  body: {
    name: userName,
    intro,
    action: {
      instructions,
      button: {
        color: buttonColor,
        text: buttonText,
        link: url,
      },
    },
    outro,
  },
});

export const emailVerificationTemplate = (userName, emailVerificationUrl) =>
  buildActionTemplate({
    userName,
    intro: "Welcome! We're very excited to have you on board.",
    instructions: "To verify your email and get started, please click here:",
    buttonColor: "#22BC66",
    buttonText: "Confirm your account",
    url: emailVerificationUrl,
    outro: "Need help, or have questions? Just reply to this email, we'd love to help.",
  });

export const forgetPasswordTemplate = (userName, forgetPasswordUrl) =>
  buildActionTemplate({
    userName,
    intro: "You have received this email because a password reset request for your account was received.",
    instructions: "Click the button below to reset your password:",
    buttonColor: "#DC4D2F",
    buttonText: "Reset your password",
    url: forgetPasswordUrl,
    outro: "If you did not request a password reset, no further action is required on your part.",
  });

