import type { FastifyInstance } from "fastify"
import {
  sendEmailOTPController,
  sendPhoneOTPController,
  registerWithEmailController,
  registerWithPhoneController,
  loginWithEmailController,
  loginWithPhoneController,
  loginSocialController,
  verifyController,
  verifyOTPController,
} from "./auth.controller.js"

export function authRoutes(app: FastifyInstance) {
  // OTP
  app.post("/otp/email", sendEmailOTPController)
  app.post("/otp/phone", sendPhoneOTPController)

  app.post("/otp/email/verify", verifyOTPController)
  app.post("/otp/phone/verify", verifyOTPController)

  // Registro
  app.post("/register/email", registerWithEmailController)
  app.post("/register/phone", registerWithPhoneController)

  // Login
  app.post("/login/email", loginWithEmailController)
  app.post("/login/phone", loginWithPhoneController)
  app.post("/login/social", loginSocialController)

  // Verify
  app.get("/verify", verifyController)
}