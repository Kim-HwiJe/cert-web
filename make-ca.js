const forge = require('node-forge')

const keys = forge.pki.rsa.generateKeyPair(2048)
const cert = forge.pki.createCertificate()

cert.publicKey = keys.publicKey
cert.serialNumber = String(Date.now())
cert.validity.notBefore = new Date()
cert.validity.notAfter = new Date()
cert.validity.notAfter.setFullYear(cert.validity.notBefore.getFullYear() + 5)

const attrs = [
  { name: 'commonName', value: 'CertWeb Root CA' },
  { name: 'countryName', value: 'KR' },
  { shortName: 'ST', value: 'Seoul' },
  { name: 'localityName', value: 'Seoul' },
  { name: 'organizationName', value: 'CertWeb' },
  { shortName: 'OU', value: 'PKI Lab' },
]

cert.setSubject(attrs)
cert.setIssuer(attrs)
cert.setExtensions([
  { name: 'basicConstraints', cA: true },
  {
    name: 'keyUsage',
    keyCertSign: true,
    cRLSign: true,
    digitalSignature: true,
  },
  { name: 'subjectKeyIdentifier' },
])

cert.sign(keys.privateKey, forge.md.sha256.create())

const privateKeyPem = forge.pki.privateKeyToPem(keys.privateKey)
const certPem = forge.pki.certificateToPem(cert)

console.log('CA_PRIVATE_KEY_PEM=')
console.log(JSON.stringify(privateKeyPem))
console.log('')
console.log('CA_CERT_PEM=')
console.log(JSON.stringify(certPem))
