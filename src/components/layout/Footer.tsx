"use client";

import {
  useId,
  useState,
  type ChangeEvent,
  type FormEvent,
  type SVGProps,
} from "react";
import Link from "next/link";
import {
  Headset,
  Leaf,
  Mail,
  Send,
  ShieldCheck,
  ShoppingBasket,
  Truck,
} from "lucide-react";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type NewsletterStatus =
  | { type: "error" | "success"; message: string }
  | null;

const FacebookIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    focusable="false"
    {...props}
  >
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);

const InstagramIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    focusable="false"
    {...props}
  >
    <path d="M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227-.224.562-.479.96-.899 1.382-.419.419-.824.679-1.38.896-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.236-.421-.569-.224-.96-.479-1.379-.899-.421-.419-.69-.824-.9-1.38-.165-.42-.359-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.061-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.42-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06l.045.03zm0 3.678c-3.405 0-6.162 2.76-6.162 6.162 0 3.405 2.76 6.162 6.162 6.162 3.405 0 6.162-2.76 6.162-6.162 0-3.405-2.76-6.162-6.162-6.162zM12 16c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm7.846-10.405c0 .795-.646 1.44-1.44 1.44-.795 0-1.44-.646-1.44-1.44 0-.794.646-1.439 1.44-1.439.793-.001 1.44.645 1.44 1.439z" />
  </svg>
);

const YouTubeIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    focusable="false"
    {...props}
  >
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
);

const socialLinks = [
  { name: "Facebook", href: "#", Icon: FacebookIcon },
  { name: "Instagram", href: "#", Icon: InstagramIcon },
  { name: "YouTube", href: "#", Icon: YouTubeIcon },
];

const linkGroups = [
  {
    title: "Company",
    links: [
      { label: "About us", href: "/about" },
      { label: "Contact us", href: "/contact" },
      { label: "Privacy policy", href: "/privacy-policy" },
      { label: "Terms & conditions", href: "/terms-and-conditions" },
    ],
  },
  {
    title: "Shop",
    links: [
      { label: "All products", href: "/shop" },
      { label: "Categories", href: "/categories" },
      { label: "Offers", href: "/offers" },
      { label: "Cart", href: "/cart" },
    ],
  },
  {
    title: "Customers",
    links: [
      { label: "Sign in", href: "/sign-in" },
      { label: "Register", href: "/sign-up" },
      { label: "My dashboard", href: "/dashboard" },
      { label: "Support", href: "/support" },
    ],
  },
];

const trustItems = [
  { title: "Fast Delivery", Icon: Truck },
  { title: "100% Secure Checkout", Icon: ShieldCheck },
  { title: "Fresh Quality Guaranteed", Icon: Leaf },
  { title: "Friendly Support", Icon: Headset },
];

const paymentMethods = [
  "bKash",
  "Nagad",
  "Visa",
  "Mastercard",
  "Cash on Delivery",
];

const Footer = () => {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<NewsletterStatus>(null);
  const emailId = useId();
  const messageId = `${emailId}-message`;
  const currentYear = new Date().getFullYear();

  const handleEmailChange = (event: ChangeEvent<HTMLInputElement>) => {
    setEmail(event.target.value);
    if (status) setStatus(null);
  };

  const handleNewsletterSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      setStatus({ type: "error", message: "Please enter your email address." });
      return;
    }

    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setStatus({
        type: "error",
        message: "Please enter a valid email address.",
      });
      return;
    }

    // TODO: Connect the newsletter signup to the newsletter API and save
    // `trimmedEmail` once the backend endpoint is available.
    setStatus({
      type: "success",
      message:
        "Email looks good! Newsletter signup is not connected yet, so no email was saved.",
    });
    setEmail("");
  };

  const isError = status?.type === "error";

  return (
    <footer className=" container mx-auto border-t border-green-100 bg-white text-gray-700">
      {/* Newsletter band */}
      <section
        aria-labelledby="newsletter-heading"
        className="border-b border-green-100 bg-green-50"
      >
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,34rem)] lg:items-center lg:gap-12 lg:px-8 lg:py-12">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-green-700">
              Stay fresh
            </p>
            <h2
              id="newsletter-heading"
              className="mt-2 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl"
            >
              Sign up to our news &amp; offers
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-gray-600">
              Be first to hear about fresh offers, seasonal picks, and exclusive
              discounts on your favourite groceries.
            </p>
          </div>

          <form onSubmit={handleNewsletterSubmit} noValidate className="w-full">
            <label htmlFor={emailId} className="sr-only">
              Email address
            </label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative min-w-0 flex-1">
                <Mail
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-green-600"
                />
                <input
                  id={emailId}
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={handleEmailChange}
                  aria-invalid={isError ? true : undefined}
                  aria-describedby={status ? messageId : undefined}
                  className={`h-12 w-full rounded-xl border bg-white pl-11 pr-4 text-sm text-gray-900 shadow-sm outline-none transition placeholder:text-gray-400 focus-visible:ring-2 ${
                    isError
                      ? "border-red-400 focus-visible:border-red-500 focus-visible:ring-red-500/20"
                      : "border-green-200 focus-visible:border-green-600 focus-visible:ring-green-600/30"
                  }`}
                />
              </div>
              <button
                type="submit"
                className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-green-600 px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2"
              >
                <Send aria-hidden="true" className="h-4 w-4" />
                Sign up
              </button>
            </div>
            <p
              id={messageId}
              role={isError ? "alert" : "status"}
              aria-live="polite"
              className={`mt-2 min-h-5 text-sm ${
                isError ? "text-red-600" : "text-green-700"
              }`}
            >
              {status?.message}
            </p>
          </form>
        </div>
      </section>

      {/* Brand + link columns */}
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-3 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:gap-8">
          <div className="sm:col-span-3 lg:col-span-1">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600/40 focus-visible:ring-offset-2"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-600 text-white">
                <ShoppingBasket size={22} aria-hidden="true" />
              </span>
              <span className="text-xl font-bold text-green-600">
                GreenBasket
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-6 text-gray-600">
              Fresh groceries, hand-picked for quality and delivered fast to
              your door.
            </p>
            <ul
              className="mt-6 flex items-center gap-3"
              aria-label="GreenBasket on social media"
            >
              {socialLinks.map(({ name, href, Icon }) => (
                <li key={name}>
                  <a
                    href={href}
                    aria-label={name}
                    title={name}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-green-100 bg-green-50 text-green-700 transition-colors hover:border-green-600 hover:bg-green-600 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600/40 focus-visible:ring-offset-2"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {linkGroups.map((group) => (
            <div key={group.title}>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-900">
                {group.title}
              </h3>
              <ul className="mt-4 space-y-3">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="rounded-sm text-sm text-gray-600 transition-colors hover:text-green-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600/40 focus-visible:ring-offset-2"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Trust row */}
      <section
        aria-label="Why shop with GreenBasket"
        className="border-y border-green-100 bg-green-50/70"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-4 py-8 sm:gap-4 sm:px-6 lg:grid-cols-4 lg:px-8">
          {trustItems.map(({ title, Icon }) => (
            <div
              key={title}
              className="flex flex-col items-start gap-3 rounded-xl border border-green-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-50 text-green-600">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="text-sm font-semibold leading-snug text-gray-800">
                {title}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom bar */}
      <div className="bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 text-center sm:px-6 md:flex-row md:text-left lg:px-8">
          <p className="text-sm text-gray-500">
            © {currentYear} GreenBasket. All rights reserved.
          </p>
          <ul
            aria-label="Accepted payment methods"
            className="flex flex-wrap items-center justify-center gap-2 md:justify-end"
          >
            {paymentMethods.map((method) => (
              <li
                key={method}
                className="rounded-md border border-green-100 bg-green-50/60 px-2.5 py-1 text-xs font-semibold text-gray-700"
              >
                {method}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
