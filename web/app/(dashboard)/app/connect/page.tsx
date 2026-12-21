import { Suspense } from 'react';
import { ConnectDevice } from '@/components/developers/connect-device';

export default function ConnectPage() {
  return (
    <Suspense fallback={null}>
      <ConnectDevice />
    </Suspense>
  );
}
