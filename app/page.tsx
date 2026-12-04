import { Suspense } from "react";

import CustomerFinder, {
  CustomerFinderFromUrl,
} from "@/app/components/CustomerFinder";

export default function Home() {
  // Reading the URL happens in the browser only. Until then, the prerendered
  // page shows the unfiltered list instead of a blank space.
  return (
    <Suspense fallback={<CustomerFinder />}>
      <CustomerFinderFromUrl />
    </Suspense>
  );
}
