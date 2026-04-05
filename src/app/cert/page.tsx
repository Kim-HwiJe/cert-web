import { auth } from '../../../auth'
import { redirect } from 'next/navigation'
import CertClientPage from './CertClientPage'

export default async function CertPage() {
  const session = await auth()

  if (!session?.user) {
    redirect('/login')
  }

  return <CertClientPage />
}
