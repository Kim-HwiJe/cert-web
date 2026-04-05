import { Schema, model, models } from 'mongoose'

const LoginChallengeSchema = new Schema(
  {
    userEmail: { type: String, required: true, index: true },
    challenge: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    used: { type: Boolean, default: false },
  },
  { timestamps: true },
)

const LoginChallenge =
  models.LoginChallenge || model('LoginChallenge', LoginChallengeSchema)

export default LoginChallenge
