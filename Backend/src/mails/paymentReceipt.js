import Mailgen from "mailgen";
import { config } from "../config/env.js";
import sendMail from "./mailer.js";

const mailGenerator = new Mailgen({
  theme: "default",
  product: { name: "Connexto", link: config.corsOrigin.split(",")[0].trim() }
});

export async function sendPaymentReceiptEmail(toEmail, name, receiptDetails) {
  const email = {
    body: {
      name: name || "Valued Customer",
      intro: "Thank you for your payment! Your subscription to Connexto Premium is now active.",
      table: {
        data: [
          {
            item: "Subscription Plan",
            description: "Connexto Premium (Monthly)",
            price: receiptDetails.amount,
          },
          {
            item: "Invoice number",
            description: receiptDetails.transactionId,
            price: "",
          },
          {
            item: "Date",
            description: receiptDetails.date,
            price: "",
          }
        ],
        columns: {
  
          customWidth: {
            item: "40%",
            description: "40%",
            price: "20%"
          },
         
          customAlignment: {
            price: "right"
          }
        }
      },
      action: receiptDetails.invoiceUrl ? {
        instructions: "You can download your official invoice using the button below:",
        button: {
          color: "#0284c7",
          text: "View invoice",
          link: receiptDetails.invoiceUrl
        }
      } : undefined,
      outro: "You now have full access to all premium features. If you have any questions or need assistance, feel free to reply to this email."
    }
  };

  const html = mailGenerator.generate(email);
  const text = [
    "Connexto Premium payment receipt",
    "Invoice number: " + receiptDetails.transactionId,
    "Amount paid: " + receiptDetails.amount,
    "Payment date: " + receiptDetails.date,
    receiptDetails.invoiceUrl ? "View invoice: " + receiptDetails.invoiceUrl : "",
  ].join("\n");

  return sendMail({
    to: toEmail,
    subject: `Payment Receipt: Connexto Premium - ${receiptDetails.transactionId}`,
    html,
    text
  });
}
