import { redirect } from 'next/navigation';
import { ROUTES } from '@/lib/routes';

export default function SearchPage() {
  redirect(ROUTES.TRAVEL_ASSISTANCE);
}
