import { redirect } from 'next/navigation';
import { ROUTES } from '@/lib/routes';

export const metadata = {
  title: 'Travel Services | Friendli Tripz',
  description: 'Bus, Train, Hotel, Bulk & Wedding Travel, and Personalised Travel Assistance.',
};

export default function PackagesHiddenPage() {
  redirect(ROUTES.TRAVEL_ASSISTANCE);
}
