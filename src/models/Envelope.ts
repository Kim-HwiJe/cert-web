import { Schema, model, models } from 'mongoose'

const EnvelopeSchema = new Schema(
  {
    senderEmail: { type: String, required: true, index: true },
    receiverEmail: { type: String, required: true, index: true },
    encryptedMessage: { type: String, required: true },
    encryptedKey: { type: String, required: true },
    signature: { type: String, required: true },
    senderCertPem: { type: String, required: true },
  },
  { timestamps: true },
)

const Envelope = models.Envelope || model('Envelope', EnvelopeSchema)

export default Envelope
