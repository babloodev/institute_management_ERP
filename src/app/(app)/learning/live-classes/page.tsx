import type { Metadata } from 'next';
import { ResourceView } from '@/components/crud/ResourceView';

export const metadata: Metadata = { title: 'Live Classes' };

export default function Page() {
  return <ResourceView resourceKey="liveClasses" />;
}
