import { LoaderCircle, ShoppingBasket } from "lucide-react";

const AppLoading = () => {
  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center gap-4 bg-white px-4"
      role="status"
      aria-live="polite"
    >
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-green-600 text-white shadow-sm">
        <ShoppingBasket className="h-7 w-7" aria-hidden="true" />
      </span>
      <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
        <LoaderCircle className="h-4 w-4 animate-spin text-green-600" aria-hidden="true" />
        Loading GreenBasket...
      </div>
      <span className="sr-only">Loading</span>
    </div>
  );
};

export default AppLoading;
