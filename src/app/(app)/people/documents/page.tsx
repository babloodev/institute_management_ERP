import type { Metadata } from 'next';
import { ResourceView } from '@/components/crud/ResourceView';

export const metadata: Metadata = { title: 'Document Vault' };

export default function Page() {
  return <ResourceView resourceKey="documents" />;
}
