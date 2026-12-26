import type { Metadata } from 'next';
import { ResourceView } from '@/components/crud/ResourceView';

export const metadata: Metadata = { title: 'Submissions' };

export default function Page() {
  return <ResourceView resourceKey="submissions" />;
}
