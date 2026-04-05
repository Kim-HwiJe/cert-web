import { auth } from '../../../auth'
import { redirect } from 'next/navigation'
import EnvelopeClientPage from './EnvelopeClientPage'

export default async function EnvelopePage() {
  const session = await auth()

  if (!session?.user) {
    redirect('/login')
  }

  return <EnvelopeClientPage />
}
