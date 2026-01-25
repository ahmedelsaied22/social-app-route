import z from 'zod'

export const signupSchema = z.object({
    firstName: z.string(),
    lastName: z.string(),
    email: z.email(),
    password: z.string(),
    age: z.number().optional(),
    phone: z.string().optional(),
})


export const confirmEmailSchema = z.object({
    email: z.email(),
    otp: z.string()
})

export const resendEamilOtpSchema = z.object({
    email: z.email()
})

export const loginSchema = z.object({
    email: z.email(),
    password: z.string()
})

export const forgetPasswordSchema = z.object({
    email: z.email()
})

export const resetPasswordSchema = z.object({
    email: z.email(),
    otp: z.string().length(6),
    newPass: z.string()
})