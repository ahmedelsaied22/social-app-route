import {Router} from 'express'
import { AuthServices } from './auth.services'
import validation from '../../middleware/validation.middleware'
import { confirmEmailSchema, forgetPasswordSchema, loginSchema, resendEamilOtpSchema, resetPasswordSchema, signupSchema } from './auth.validation'
import { auth } from '../../middleware/auth.middleware'
import { multerFile } from '../../utils/multer/multer'
import chatRouter from '../chatModule/chat.controller'
const router = Router()

router.use('/:id/chat', chatRouter)

const authServices = new AuthServices()

router.post('/sign-up', validation(signupSchema), authServices.signUp)
router.post('/confirm-email', validation(confirmEmailSchema), authServices.confirmEmail)
router.post('/resend-email-otp', validation(resendEamilOtpSchema) , authServices.resendEamilOtp)
router.post('/login', validation(loginSchema), authServices.login)
router.get('/refresh-token', authServices.refreshToken)
router.get('/forget-password',validation(forgetPasswordSchema), authServices.forgetPassword)
router.get('/reset-password',validation(resetPasswordSchema), authServices.resetPassword)

router.get('/me', auth, authServices.me)

router.patch('/profile-image', auth,multerFile({}).single('image'), authServices.profileImage)


router.patch('/send-friend-request', auth, authServices.sendFriendRequest)
router.patch('/accept-friend-request/:id', auth, authServices.acceptFriendRequest)

export default router