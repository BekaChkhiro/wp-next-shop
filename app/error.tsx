"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 bg-gradient-to-b from-gray-50 to-white">
      <div className="mx-auto max-w-md text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-red-100">
          <svg
            className="h-10 w-10 text-[#E93A41]"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
          დაფიქსირდა შეცდომა
        </h1>
        <p className="mt-4 text-gray-600">
          რაღაც არასწორად წავიდა. გთხოვთ, სცადოთ თავიდან ან დაბრუნდეთ მთავარ გვერდზე.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button onClick={reset}>
            თავიდან ცდა
          </Button>
          <Link href="/">
            <Button variant="outline">
              მთავარ გვერდზე
            </Button>
          </Link>
        </div>

        {error.digest && (
          <p className="mt-6 text-xs text-gray-400">
            შეცდომის კოდი: {error.digest}
          </p>
        )}
      </div>
    </div>
  );
}
