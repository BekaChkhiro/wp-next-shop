import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 bg-gradient-to-b from-gray-50 to-white">
      <div className="mx-auto max-w-md text-center">
        <div className="mb-6">
          <span className="text-8xl font-bold text-[#E93A41]">404</span>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
          გვერდი ვერ მოიძებნა
        </h1>
        <p className="mt-4 text-gray-600">
          მოთხოვნილი გვერდი არ არსებობს ან წაშლილია.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link href="/">
            <Button>
              მთავარ გვერდზე
            </Button>
          </Link>
          <Link href="/products">
            <Button variant="outline">
              პროდუქტები
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
