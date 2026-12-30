<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->



<!-- BEGIN:nextjs-agent-upgrade -->

## navbar 
Create a simple responsive Navbar for my GreenBasket website.

Use Next.js App Router, TypeScript, and Tailwind CSS. Put the component in
src/components/HomePage/Navbar.tsx and use it in src/app/(root)layout.tsx.

Navbar design:
- Left side: GreenBasket logo and brand name. Use a green basket icon
  (lucide-react ShoppingBasket) inside a green rounded box, with the text
  "GreenBasket" beside it. Clicking it goes to "/".
- Right side links: Home (/), Shop (/shop), Login (/login), and
  Register (/register).
- Make Register a solid green button. Keep the other links simple text.
- White background, sticky at the top, light shadow, green hover color.
- On mobile, show a hamburger menu that opens and closes these links.
- Highlight the active page link in green.


<!-- END:nextjs-agent-upgrade -->

## sign-in sign-up page create
Create professional, modern Sign-In and Sign-Up pages for my GreenBasket
website.

Use Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui components
(if already set up), and lucide-react icons. Keep all custom files inside
src/ and use the @/ import alias. First check the existing project and
reuse its components and style. Do not change the Navbar design, only
update its Login link to /sign-in and Register link to /sign-up.

IMPORTANT: Do NOT install or implement Better Auth yet. No auth backend,
no database, no API route, and no .env changes. Only create the UI and
placeholder auth method functions, ready to connect Better Auth later.

Create these files:
- src/app/(auth)/sign-in/page.tsx
- src/app/(auth)/sign-up/page.tsx
- src/app/(auth)/forgot-password/page.tsx
- src/components/auth/AuthLayout.tsx
- src/components/auth/SignInForm.tsx
- src/components/auth/SignUpForm.tsx
- src/components/auth/SocialAuthButtons.tsx
- src/components/auth/PasswordInput.tsx
- src/lib/auth-methods.ts

Design (modern and professional):
- Split-screen layout on desktop: left side is a green GreenBasket brand
  panel with logo, a short headline, and 3 small benefits with icons
  (fresh groceries, fast delivery, secure payment). Right side is the
  form. On mobile, show only the form with the logo on top.
- Clean white form area, soft green accents (green-600), rounded-2xl
  card, subtle shadow, good spacing, nice focus rings. No purple/blue
  gradients.
- Fully responsive and accessible: labels for every input, visible focus,
  error text linked to its input, correct autocomplete attributes.

Sign-In page (/sign-in):
- Title "Welcome back" and subtitle "Sign in to your GreenBasket account".
- Email and password fields, show/hide password eye button.
- "Remember me" checkbox and "Forgot password?" link to /forgot-password.
- Solid green "Sign In" button with loading spinner while submitting.
- Divider "or continue with", then Google, Facebook, and GitHub buttons.
- Bottom text: "Don't have an account? Sign up" linking to /sign-up.

Sign-Up page (/sign-up):
- Title "Create your account" and subtitle
  "Join GreenBasket for fresh groceries delivered fast".
- Full name, email, password, and confirm password fields, with
  show/hide password buttons and a simple password strength indicator.
- Terms checkbox: "I agree to the Terms of Service and Privacy Policy".
- Solid green "Create Account" button with loading spinner.
- Same social buttons as Sign-In.
- Bottom text: "Already have an account? Sign in" linking to /sign-in.

Forgot Password page (/forgot-password):
- Simple page using the same AuthLayout: email field, "Send Reset Link"
  button, and a "Back to sign in" link.

Validation (show clear error messages under each field):
- Name is required. Email must be a valid email format.
- Password minimum 8 characters. Confirm password must match.
- Terms checkbox must be accepted before sign-up.
- Disable the submit button while submitting to prevent double clicks.

Auth methods (src/lib/auth-methods.ts):
Create ALL of these typed placeholder functions. Each one returns
{ success: false, message: "Authentication is not connected yet." }
and has a short TODO comment showing where the Better Auth call will go
later. Do not fake a successful login and do not redirect after submit.
- signInWithEmail({ email, password, rememberMe })
- signUpWithEmail({ name, email, password })
- signInWithGoogle()
- signInWithFacebook()
- signInWithGithub()
- forgotPassword({ email })
- sendVerificationEmail({ email })
- signOut()

## Connect my existing GreenBasket Sign-In and Sign-Up pages to Better Auth.

Better Auth with MongoDB is already installed and working in this project.
Do not reinstall it, do not change the database, and do not change or
print any .env values or secrets.

FIRST, inspect the existing project before editing:
- package.json (check the installed better-auth version)
- src/lib/auth.ts and src/lib/auth-client.ts (or wherever they are)
- src/app/api/auth/[...all]/route.ts
- src/lib/auth-methods.ts (placeholder methods from the UI step)
- src/components/auth/ forms and the Navbar component
Use the exact Better Auth client API for the installed version. If a
method name differs between versions (for example password reset),
check the installed package types/docs instead of guessing.

SETUP CHECKS (fix only if missing, keep changes minimal):
- Server auth config has emailAndPassword enabled.
- The auth route handler exports GET and POST correctly for Next.js.
- Auth client exists (createAuthClient from "better-auth/react") and is
  exported as authClient. Reuse the existing one if present.
- All custom files stay inside src/, imports use the @/ alias.

CONNECT THE METHODS:
Replace the placeholder bodies in src/lib/auth-methods.ts with real
Better Auth client calls. Keep the same function names and return shape
{ success, message } so the forms need minimal changes:
- signInWithEmail -> authClient.signIn.email({ email, password,
  rememberMe, callbackURL })
- signUpWithEmail -> authClient.signUp.email({ name, email, password,
  callbackURL })
- signInWithGoogle / signInWithFacebook / signInWithGithub ->
  authClient.signIn.social({ provider, callbackURL })
- forgotPassword -> the installed version's password-reset request
  method, with redirectTo "/reset-password"
- sendVerificationEmail -> authClient.sendVerificationEmail({ email,
  callbackURL })
- signOut -> authClient.signOut()
Return success: true only when Better Auth returns no error. On error,
return success: false with the real error message from Better Auth.
Never fake success.

SOCIAL LOGIN RULE:
Only keep a social button active if that provider is actually configured
in the server auth config. If Google/Facebook/GitHub is not configured,
disable that button with a "Coming soon" tooltip/title and list the
missing provider config in your final report. Do not invent client IDs
or secrets, and do not ask me to paste secrets in chat.

FORM BEHAVIOR:
- Sign-in success: redirect to callbackURL from the URL search params if
  it is a safe internal path (starts with "/" and not "//"), otherwise
  redirect to "/". Then call router.refresh().
- Sign-up success: if the response shows email verification is required,
  show "Account created. Please check your email to verify your account."
  and do not redirect. Otherwise redirect like sign-in.
- Wrong password / existing email / other errors: show the Better Auth
  error message in the existing alert box. Keep loading spinner and
  disabled button while submitting. Keep all existing validation and UI
  design unchanged.

NAVBAR SESSION:
Update the Navbar to use the real session (authClient.useSession):
- While session is loading, show a small skeleton so Login/Register do
  not flash.
- Logged out: Home, Shop, Login (/sign-in), Register (/sign-up).
- Logged in: Home, Shop, and use shadecn "npx shadcn@latest add avatar" import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"

export function AvatarWithBadge() {
  return (
    <Avatar>
      <AvatarImage src={user?.image} alt="@shadcn" />
      <AvatarFallback>CN</AvatarFallback>
      <AvatarBadge className="bg-green-600 dark:bg-green-800" />
    </Avatar>
  )
}
 a profile dropdown with the user's name,
  email, avatar or initials, and a working Logout that calls signOut(),
  redirects to "/", and refreshes the router.
Do not add cart or dashboard links in this step.

## Dashboard implement prompt
Update only the Navbar in my GreenBasket project. Better Auth and the
dashboard are already done — do not touch the dashboard layout, sidebar,
or .env. Check the existing Navbar and auth-client first and reuse them.

Use authClient.useSession(). While loading, show a small skeleton.
Before login keep: Home, Shop, Login, Register.
After login show: Home (/), Shop (/shop), Dashboard, and a profile
dropdown. Hide Login/Register.

Dashboard link by session.user.role:
admin -> /dashboard/admin
manager -> /dashboard/manager
customer or missing role -> /dashboard/customer

Profile dropdown: avatar or initials + name, menu with name, email,
Dashboard (same role link), and Logout. Logout calls
authClient.signOut(), redirects to "/", and router.refresh().
Mobile menu shows the same links. Active link green.

Run npm run build, fix any error, and report files changed + result.


## create footer and color add:
"do not change the ones that have already been created. do not change any mongodb, better auth functionality."
Create a modern, professional, fully responsive Footer for all
public-facing pages of my GreenBasket website. Follow the layout
structure of the reference image I shared (newsletter band on top,
logo + link columns, trust badges row, bottom bar), but use my own
GreenBasket design — do not copy the other brand, its purple color,
or its Trustpilot score/reviews.

First check my existing Navbar colors, app layout, and routes, and
reuse them. Match the Navbar theme: white and light green (green-50)
backgrounds, green-600 buttons and hover states, dark green/gray text.
Keep all custom files inside src/, use the @/ alias, Tailwind, shadcn
(if set up), and lucide-react icons.

Create src/components/layout/Footer.tsx with these sections:
1. Newsletter band (light green): heading "Sign up to our news &
   offers", short text about fresh offers and discounts, email input
   with mail icon and a green "Sign up" button with send icon.
   Validate the email and show an error or success message. No backend
   yet — put a TODO comment where the newsletter API will connect,
   and do not claim the email was saved.
2. Main area: GreenBasket logo and brand name, one short line about
   fresh groceries delivered fast, and social icons (Facebook,
   Instagram, YouTube) with aria-labels. Then 3 link columns:
   - Company: About us, Contact us, Privacy policy, Terms & conditions
   - Shop: All products (/shop), Categories, Offers, Cart (/cart)
   - Customers: Sign in (/sign-in), Register (/sign-up), My dashboard,
     Support
   Use real routes that exist in the project; for pages that do not
   exist yet, still add the link and list the missing routes in your
   final report.
3. Trust row with 4 items and lucide icons: Fast Delivery,
   100% Secure Checkout, Fresh Quality Guaranteed, Friendly Support.
4. Bottom bar: "© {current year} GreenBasket. All rights reserved."
   on the left, and simple text payment badges on the right:
   bKash, Nagad, Visa, Mastercard, Cash on Delivery. No external images.
5. "@/components/App-Sidebar" go this file and add top header "Green basket, role " add button user information image, name, email, logout button after logout redirect home page,

Show the footer only on public pages. If there is a public layout, put
it there. Otherwise render it in the root layout but hide it on
/dashboard, /sign-in, /sign-up, and /forgot-password. Do not move any
route files and do not touch the dashboard layout or sidebar.

Responsive: columns stack nicely on mobile, newsletter form stacks,
trust items become 2 columns, bottom bar centers. Accessible labels,
visible focus, green hover on links.


## Implement Prompt 1, Prompt 2, Prompt 3
"Do not change the ones that have already been created but you can redesign better design. Do not change any mongodb, better auth functionality. "
Prompt 1 — Product card + cart
Build the shared product card and cart for GreenBasket. Inspect the
existing project, product type, navbar, and style first and reuse them.
Do not change auth, dashboard, or .env.
Create src/components/shop/ProductCard.tsx and a cart context
(src/context/CartContext.tsx) if they do not exist. Product fields:
name, slug, image, storeName, category, unit, unitValue, price,
discountPercent, discountPrice, availability, inStock, stock.
Card shows image, name, store name, category, unit, price in BDT,
discount badge only when discountPercent > 0, availability, and an
Add to Cart button (disabled when out of stock). Card links to
/shop/[slug]. Cart stores items with quantity in localStorage, and
Add to Cart updates the navbar cart count immediately (total quantity,
badge hidden at 0). Wrap the app with the cart provider.
Run npm run build, fix errors, report files changed + result.

Prompt 2 — Homepage sections
Build the GreenBasket homepage sections below the existing hero.
Inspect the project first, reuse ProductCard, cart, navbar/footer
colors (green/white), and separate components in src/components/home/.
Fetch products from ${process.env.NEXT_PUBLIC_SERVER_URI}/api/v1/products
(handle array or { data: [...] } response; loading, error, empty states).
Sections:
1. Featured Products: products with isFeatured, else first 8, in
   responsive ProductCards.
2. Special Offers: only discountPercent > 0, show image, original price
   crossed out, discounted price, discount badge, Shop Now button
   linking to the product details page.
3. Why Choose GreenBasket: Fresh and Quality Products, Affordable
   Prices, Fast Home Delivery, Secure Payment System, with lucide icons.
4. Shop by Category: Fruits, Cosmetics, Monohori cards linking to
   /shop?category=<name>.
5. How It Works: Browse Products, Add to Cart, Fast Home Delivery.

Use the installed motion/framer-motion package (install "motion" only
if neither exists): fade/slide in with whileInView (once), subtle hover
scale on cards and buttons. No excessive animation.
Run npm run build, fix errors, report files changed + result.

Prompt 3 — Shop + product details + login redirect
Build the GreenBasket Shop and Product Details pages. Inspect the
project first and reuse ProductCard, cart, auth, and existing style.
Do not change dashboard or .env.
Shop (/shop): fetch all products from
${process.env.NEXT_PUBLIC_SERVER_URI}/api/v1/products (handle array or
{ data: [...] }; loading, error, empty states). Category filter:
All Products, Fruits, Cosmetics, Monohori — also read ?category= from
the URL. Responsive ProductCards with image, name, category, unit,
price, discount, availability, and a View Details button.
Details (/shop/[slug]): check the session on the server first. If not
logged in, redirect to /sign-in?callbackUrl=/shop/<slug>; after login,
return to that details page (only accept safe internal callbackUrl
paths). If logged in, show image, name, category, description, unit,
regular price, discounted price, discount badge only when
discountPercent > 0, stock availability, store name, and Add to Cart
(disabled when out of stock). Get the product from the backend single
product endpoint if it exists, otherwise fetch the list and find by
slug. Add to Cart updates the navbar cart count immediately.

## Implement Prompt 0 - 5
Prompt 0 — Audit first (no code)

Audit my GreenBasket frontend and backend before building dashboards.
Do not write code yet. Check: existing dashboard routes and sidebar,
Better Auth session/roles (role values are "admin", "store-manager",
"customer"; routes /dashboard/admin, /dashboard/manager,
/dashboard/customer), backend API routes/models for products, bookings/
cart, orders, payments/transactions, users, and stores. Report:
1) Which endpoints already exist for stats, orders, transactions,
   managers, products CRUD, cart, and profile.
2) How a store manager is assigned to a store (which field/model).
3) How the backend verifies the logged-in user and role.
4) Exact order-status and payment-status values used.
5) Image upload setup, if any.
6) Missing endpoints/fields needed for admin, store-manager, and
   customer dashboards. Do not invent data or endpoints in the report.

Prompt 1 — Dashboard foundation
Build the shared GreenBasket dashboard foundation. Inspect existing
dashboard layout, AppSidebar, auth, and routes first and reuse them.
Roles: "admin" -> /dashboard/admin, "store-manager" ->
/dashboard/manager, "customer" -> /dashboard/customer.
Protect dashboards: no session -> /sign-in with safe callbackUrl;
wrong role -> own dashboard. Sidebar links per role: admin (Overview,
Store Managers, Transactions, Profile), manager (Overview, My Store,
Add Product, Manage Orders, Profile), customer (Overview, My Cart,
My Orders, Profile). Add app loading screen, dashboard skeleton
loaders, custom 404 page, error page with retry + Home/Dashboard
buttons, and reusable empty-state and API-error components.
Run npm run build, fix errors, report files changed + result.

Prompt 2 — Admin dashboard
Build the GreenBasket Admin dashboard with real backend data only.
Inspect existing APIs first; if an endpoint is missing, create it in
the backend following existing patterns, with admin-only authorization
checked on the backend, not only in the UI.
Overview stats from API: Total Customers, Total Store Managers, Total
Stores, Total Products, Total Orders, Pending Orders, Delivered
Orders, Total Revenue from successful payments only.
Manage Store Managers: table of all store managers with activate/
deactivate action (confirm dialog, toast, refresh list).
Manage Transactions: table with transaction ID, order number,
customer, amount, payment status; filter by payment status.
Admin Profile: view and update name, image, and other existing
profile fields. Skeletons while loading, empty state when no
transactions, clear error message if API fails.
Run npm run build, fix errors, report endpoints used/created + result.

Prompt 3 — Store Manager dashboard
Build the GreenBasket Store Manager dashboard with real backend data.
A manager must only see/manage their assigned store — enforce this on
the backend for every request, not only in the UI. Inspect how the
manager-store assignment is stored and reuse it; if it does not exist,
stop and report what is missing instead of guessing.
Overview stats for my store: Total Products, Available Products, Low
Stock (stock <= 5), Out of Stock, Total Orders, Pending Orders,
Completed Orders, Total Sales.
My Store: table/cards of my store products with Edit and Delete
(confirm dialog, toast, auto-refresh). Add Product form: image upload
(use existing upload setup; if none, image URL field + report it),
category select, store name (my assigned store), name, description,
price, unit, discounted price, stock; success toast and save to
MongoDB via API. Manage Orders: order number, customer, date, total,
payment status, order status; update status using existing values
(pending/confirmed/processing/ready for delivery/out for delivery/
delivered/cancelled) with toast and refresh. Manager Profile: view
and update personal information. Skeletons, empty states, API errors.
Run npm run build, fix errors, report endpoints used/created + result.

Prompt 4 — Customer dashboard
Build the GreenBasket Customer dashboard with real backend data.
Inspect existing cart/booking and order APIs first and reuse them.
Overview stats: Total Orders, Pending Orders, Completed Orders,
Cancelled Orders, plus Recent Orders list with statuses.
My Cart: only for logged-in customers (hide/disable for admin and
store-manager); show cart items, quantity update, remove item, total,
and empty-cart state; navbar cart count stays in sync.
My Orders: order number, store name, date, total amount, payment
status, order status; Cancel button only for cancellable orders
(pending/confirmed), with confirm dialog, toast, and refresh.
Profile: view and update personal information.
Skeletons while loading, empty states for no orders/cart, clear API
error messages. Run npm run build, fix errors, report result.

Prompt 5 — Advanced search, filtering, polish
Add advanced product search and filtering to the GreenBasket Shop page
using real backend products. Inspect the existing shop page and API
first. Search by name, category, store, and brand; filters: category
(Fruits, Cosmetics, Monohori), price range, discount only, in-stock
only; sort by price low-high, price high-low, name, and rating.
Keep filters in URL search params so links can share them. Show
skeleton loaders while fetching, "No products found" empty state with
Clear Filters button, and a clear error message with Retry if the API
fails. Add loading indicators on form submit and checkout buttons.
Do not change dashboard logic. delete the extra code,  Run npm run build, fix errors, report
files changed + result.