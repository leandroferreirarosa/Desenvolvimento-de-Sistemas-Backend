import { cnpj, cpf } from "cpf-cnpj-validator"

export function validateCNPJ(cnpjValue: string) {
  return cnpj.isValid(cnpjValue)
}

export function validateCPF(cpfValue: string) {
  return cpf.isValid(cpfValue)
}

export function validateEmail(email: string) {
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
  return emailRegex.test(email)
}

export function validatePhone(phone: string) {
  const phoneRegex = /^\d{10,11}$/
  return phoneRegex.test(phone)
}