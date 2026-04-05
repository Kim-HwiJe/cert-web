import { Schema, model, models } from 'mongoose'

const CertificateSchema = new Schema(
  {
    userEmail: { type: String, required: true, index: true },
    commonName: { type: String, required: true },
    publicKeyPem: { type: String, required: true },
    certPem: { type: String, required: true },
    serialNumber: { type: String, required: true, unique: true },
    issuedAt: { type: Date, required: true },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true },
)

const Certificate =
  models.Certificate || model('Certificate', CertificateSchema)

export default Certificate
