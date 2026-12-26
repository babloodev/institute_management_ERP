import type { Metadata } from 'next';
import { ResourceView } from '@/components/crud/ResourceView';

export const metadata: Metadata = { title: 'Examinations' };

export default function Page() {
  return <ResourceView resourceKey="exams" />;
}
