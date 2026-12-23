import type { Metadata } from 'next'
import { ClinicKit } from '@/components/peditalk/clinic-kit'

export const metadata: Metadata = {
  title: 'PediTalk Clinic Kit — Printable waiting-room QR tent cards',
  description: 'Print waiting-room QR tent cards that open PediTalk with UTM tracking. No staff account or license needed.',
}

export default function ClinicKitPage() {
  return <ClinicKit />
}
