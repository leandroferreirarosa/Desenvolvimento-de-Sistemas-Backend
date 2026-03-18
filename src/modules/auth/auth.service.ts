import admin from "../../lib/firebase-admin.js"
import { prisma } from "../../lib/prisma.js"
import { sendEmailOTP } from "../../lib/mailer.js"
import { checkOTP, saveOTP, validateOTP } from "../../lib/otp.js"
import { sendSMS } from "../../lib/sms.js"

// OTP

export async function sendEmailOTPService(email: string) {
  const code = await saveOTP(email, "email")
  await sendEmailOTP(email, code)
}

export async function sendPhoneOTPService(phone: string) {
  const cleaned = phone.replace(/\D/g, "")
  const code = await saveOTP(phone, "phone")
  console.log(`[SMS] Para: ${cleaned} | Código: ${code}`)
  await sendSMS(cleaned, code)
}

export async function verifyOTPService(target: string, code: string) {
  await checkOTP(target, code)
}

// registro c email
export async function registerWithEmailService(data: {
  emailCode: string
  phoneCode: string
  email: string
  phone: string
  name: string
  cpf?: string
}) {
  await validateOTP(data.email, data.emailCode)

  const cleaned = data.phone.replace(/\D/g, "")
  await validateOTP(data.phone, data.phoneCode)

  const existingEmail = await prisma.user.findUnique({
    where: { email: data.email },
  })

  if (existingEmail) throw new Error("EMAIL_JA_CADASTRADO")

  const existingPhone = await prisma.user.findUnique({
    where: { phone: cleaned },
  })

  if (existingPhone) throw new Error("PHONE_JA_CADASTRADO")

  const user = await prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      phone: cleaned,
      cpf: data.cpf || null,
    },
  })

  return user
}

// registro c celular
export async function registerWithPhoneService(data: {
  phoneCode: string
  phone: string
  name: string
  email?: string
  cpf?: string
}) {
  const cleaned = data.phone.replace(/\D/g, "")
  await validateOTP(cleaned, data.phoneCode)

  const existingPhone = await prisma.user.findUnique({
    where: { phone: cleaned },
  })
  if (existingPhone) throw new Error("PHONE_JA_CADASTRADO")

  if (data.email) {
    const existingEmail = await prisma.user.findUnique({
      where: { email: data.email },
    })
    if (existingEmail) throw new Error("EMAIL_JA_CADASTRADO")
  }

  const user = await prisma.user.create({
    data: {
      name: data.name,
      phone: cleaned,
      email: data.email || null,
      cpf: data.cpf || null,
    },
  })

  return user
}

// login email
export async function loginWithEmailService(email: string, code: string) {
  await validateOTP(email, code)

  const user = await prisma.user.findUnique({ where: { email } })
  if (!user) throw new Error("USUARIO_NAO_CADASTRADO")
  if (!user.active) throw new Error("Conta desativada")

  return user
}

// login celular
export async function loginWithPhoneService(phone: string, code: string) {
  const cleaned = phone.replace(/\D/g, "")
  await validateOTP(cleaned, code)

  const user = await prisma.user.findUnique({ where: { phone: cleaned } })
  if (!user) throw new Error("USUARIO_NAO_CADASTRADO")
  if (!user.active) throw new Error("Conta desativada")

  return user
}

// login social
export async function loginSocialService(
  token: string,
  name: string,
  email: string,
) {
  const decoded = await admin.auth().verifyIdToken(token)

  let user = await prisma.user.findUnique({
    where: { firebaseId: decoded.uid },
  })

  if (!user) {
    user = await prisma.user.findUnique({ where: { email } })

    if (user) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { firebaseId: decoded.uid },
      })
    } else {
      user = await prisma.user.create({
        data: { firebaseId: decoded.uid, name, email },
      })
    }
  }

  if (!user.active) throw new Error("Conta desativada")

  return user
}

export async function verifyService(id: string) {
  const user = await prisma.user.findUnique({
    where: { id: id },
  })

  if (!user) throw new Error("Usuário não encontrado")
  if (!user.active) throw new Error("Conta desativada")
  return user
}