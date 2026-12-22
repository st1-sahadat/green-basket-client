import Link from "next/link";
import {
  Leaf,
  ShieldCheck,
  ShoppingBasket,
  Truck,
} from "lucide-react";

const benefits = [
  {
    icon: Leaf,
    title: "Fresh groceries",
    description: "Hand-picked produce delivered at peak freshness.",
  },
  {
    icon: Truck,
    title: "Fast delivery",
    description: "Get your order at your door in as little as 30 minutes.",
  },
  {
    icon: ShieldCheck,
    title: "Secure payment",
    description: "Safe, encrypted checkout you can trust every time.",
  },
];

const AuthLayout = ({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) => {
  return (
    <div className="flex min-h-screen bg-white">
      {/* Desktop brand panel */}
      <aside className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-green-600 p-10 text-white lg:flex xl:p-14">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-green-500/40" />
        <div className="absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-green-700/50" />

        <Link href="/" className="relative z-10 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-green-600">
            <ShoppingBasket size={22} />
          </span>
          <span className="text-xl font-bold">GreenBasket</span>
        </Link>

        <div className="relative z-10 max-w-md">
          <h2 className="text-3xl font-bold leading-tight xl:text-4xl">
            Fresh groceries, delivered to your door.
          </h2>
          <p className="mt-4 text-green-50">
            Everything you need for a healthier kitchen, picked with care and
            brought to you fast.
          </p>

          <ul className="mt-10 space-y-5">
            {benefits.map(({ icon: Icon, title: benefitTitle, description }) => (
              <li key={benefitTitle} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/15">
                  <Icon size={18} />
                </span>
                <div>
                  <p className="font-semibold">{benefitTitle}</p>
                  <p className="text-sm text-green-50">{description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 text-sm text-green-100">
          © {new Date().getFullYear()} GreenBasket. All rights reserved.
        </p>
      </aside>

      {/* Form area */}
      <main className="flex w-full flex-1 flex-col items-center justify-center bg-white px-4 py-10 sm:px-8 lg:w-1/2">
        {/* Mobile logo */}
        <Link href="/" className="mb-6 flex items-center gap-2 lg:hidden">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-600 text-white">
            <ShoppingBasket size={20} />
          </span>
          <span className="text-lg font-bold text-green-600">GreenBasket</span>
        </Link>

        <div className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
            <p className="mt-1 text-sm text-gray-500">{subtitle}</p>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
};

export default AuthLayout;
