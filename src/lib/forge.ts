import forge from 'node-forge'

export function issueUserCertificate(commonName: string, publicKeyPem: string) {
  const caPrivateKeyPem = process.env.CA_PRIVATE_KEY_PEM!
  const caCertPem = process.env.CA_CERT_PEM!

  const caPrivateKey = forge.pki.privateKeyFromPem(caPrivateKeyPem)
  const caCert = forge.pki.certificateFromPem(caCertPem)

  const userPublicKey = forge.pki.publicKeyFromPem(
    publicKeyPem,
  ) as forge.pki.rsa.PublicKey
  const cert = forge.pki.createCertificate()

  cert.publicKey = userPublicKey
  cert.serialNumber = String(Date.now())
  cert.validity.notBefore = new Date()
  cert.validity.notAfter = new Date()
  cert.validity.notAfter.setFullYear(cert.validity.notBefore.getFullYear() + 1)

  cert.setSubject([
    { name: 'commonName', value: commonName },
    { name: 'organizationName', value: 'CertWeb User' },
  ])

  cert.setIssuer(caCert.subject.attributes)

  cert.setExtensions([
    { name: 'basicConstraints', cA: false },
    { name: 'keyUsage', digitalSignature: true, keyEncipherment: true },
    { name: 'extKeyUsage', clientAuth: true, emailProtection: true },
    { name: 'subjectKeyIdentifier' },
  ])

  cert.sign(caPrivateKey, forge.md.sha256.create())

  return {
    certPem: forge.pki.certificateToPem(cert),
    serialNumber: cert.serialNumber,
    issuedAt: cert.validity.notBefore,
    expiresAt: cert.validity.notAfter,
  }
}

export function verifySignature(
  message: string,
  signatureBase64: string,
  certPem: string,
) {
  const cert = forge.pki.certificateFromPem(certPem)
  const publicKey = cert.publicKey as forge.pki.rsa.PublicKey

  const md = forge.md.sha256.create()
  md.update(message, 'utf8')

  const signatureBytes = forge.util.decode64(signatureBase64)
  return publicKey.verify(md.digest().bytes(), signatureBytes)
}

export function getPublicKeyPemFromCert(certPem: string) {
  const cert = forge.pki.certificateFromPem(certPem)
  return forge.pki.publicKeyToPem(cert.publicKey as forge.pki.rsa.PublicKey)
}
