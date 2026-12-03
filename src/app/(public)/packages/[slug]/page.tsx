import { redirect } from 'next/navigation';
import { ROUTES } from '@/lib/routes';

export default function PackageDetailHiddenPage() {
  redirect(ROUTES.TRAVEL_ASSISTANCE);
}
