import { prisma } from "./prisma.js"

export function generateOTPCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

export async function saveOTP(target: string, type: "email" | "phone") {
  // invalida codigos anteriores do mesmo target (email/phone)
  await prisma.otpCode.updateMany({
    where: { target, used: false },
    data: { used: true },
  })

  const code = generateOTPCode()
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000) // 10m

  await prisma.otpCode.create({
    data: { code, type, target, expiresAt },
  })

  return code
}

export async function validateOTP(target: string, code: string) {
  const otp = await prisma.otpCode.findFirst({
    where: {
      target,
      code,
      used: false,
      expiresAt: { gt: new Date() },
    },
  })

  if (!otp) throw new Error("Codigo inválido ou expirado.")

  await prisma.otpCode.update({
    where: { id: otp.id },
    data: { used: true },
  })

  return otp
}

export async function checkOTP(target: string, code: string) {
  const otp = await prisma.otpCode.findFirst({
    where: {
      target,
      code,
      used: false,
      expiresAt: { gt: new Date() },
    },
  })

  if (!otp) throw new Error("Codigo inválido ou expirado.")

  return otp
}