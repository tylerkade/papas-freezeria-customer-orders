import React from "react";
import Image from "next/image";

import CustomerCravingLogo from "@/public/Customer_Cravings_Returns_Logo.png";

const title = "Papa's Freezeria: All Customer Orders";

function Header() {
  return (
    <header className="flex flex-col items-center justify-center pt-5 text-center">
      <Image
        src={CustomerCravingLogo}
        alt="Customer Cravings Logo"
        width={256}
        loading="eager"
        fetchPriority="high"
      />
      <h1 className="mt-4 text-2xl font-semibold">{title}</h1>
    </header>
  );
}

export default Header;
