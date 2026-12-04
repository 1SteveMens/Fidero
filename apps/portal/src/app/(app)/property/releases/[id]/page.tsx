'use client';
import { useParams } from 'next/navigation';
import { ReleaseApproval } from '@/components/release-approval';

/** The client's release approval page (W-09 "Your approval", 5.4; prototype p-approve). */
export default function ReleaseApprovalPage() {
  const { id } = useParams<{ id: string }>();
  return <ReleaseApproval id={id} />;
}
