import z from "zod";
import { confirmEmailSchema, forgetPasswordSchema, loginSchema, resendEamilOtpSchema, resetPasswordSchema, signupSchema } from "./auth.validation";

export type signUpDTO = z.infer<typeof signupSchema>

export type confirmEmailDTO = z.infer<typeof confirmEmailSchema>

export type resendEamilOtpDTO = z.infer<typeof resendEamilOtpSchema>

export type loginDTO = z.infer<typeof loginSchema>

export type forgetPassDTO = z.infer<typeof forgetPasswordSchema>

export type resetPassDTO = z.infer<typeof resetPasswordSchema>