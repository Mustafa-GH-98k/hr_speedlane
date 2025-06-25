// eslint-disable-next-line @typescript-eslint/no-require-imports
export const sgMail = require('@sendgrid/mail');

const requiredEnvVars = ['SENDGRID_API_KEY'];

requiredEnvVars.forEach((envVar) => {
  if (!process.env[envVar]) {
    throw new Error(`${envVar} is not defined in the environment variables.`);
  }
});

sgMail.setApiKey(process.env.SENDGRID_API_KEY);
