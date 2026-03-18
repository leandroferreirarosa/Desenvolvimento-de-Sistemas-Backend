import twilio from "twilio"

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN,
)

export async function sendSMS(phone: string, code: string) {
  await client.messages.create({
    body: `Seu código iFood Copy: ${code}. Válido por 10 minutos.`,
    from: process.env.TWILIO_PHONE_NUMBER || "",
    to: `+55${phone}`,
  })
}