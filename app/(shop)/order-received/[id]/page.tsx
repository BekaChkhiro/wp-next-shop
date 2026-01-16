import { notFound } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import type { Metadata } from "next";

interface OrderReceivedPageProps {
  params: Promise<{
    id: string;
  }>;
}

export const metadata: Metadata = {
  title: "შეკვეთა მიღებულია",
  description: "თქვენი შეკვეთა წარმატებით გაფორმდა",
};

// This would normally fetch the order from WooCommerce REST API
// For now, we'll show a confirmation page
export default async function OrderReceivedPage({
  params,
}: OrderReceivedPageProps) {
  const { id } = await params;
  const orderId = parseInt(id, 10);

  if (isNaN(orderId)) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
        {/* Success Icon */}
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
          <CheckIcon className="h-8 w-8 text-green-600" />
        </div>

        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
          მადლობა შეკვეთისთვის!
        </h1>

        <p className="mt-2 text-gray-600">
          თქვენი შეკვეთა წარმატებით გაფორმდა
        </p>

        <div className="mt-6 inline-flex items-center gap-2 rounded-lg bg-gray-100 px-4 py-2">
          <span className="text-gray-600">შეკვეთის ნომერი:</span>
          <span className="font-bold text-gray-900">#{orderId}</span>
        </div>

        {/* Order Status */}
        <div className="mt-6">
          <Badge variant="success">
            დადასტურებულია
          </Badge>
        </div>

        {/* Info */}
        <div className="mt-8 rounded-xl bg-[#FEF2F2] p-4 text-left">
          <h3 className="font-semibold text-[#B91C1C]">რა მოხდება შემდეგ?</h3>
          <ul className="mt-2 space-y-2 text-sm text-[#DC2626]">
            <li className="flex items-start gap-2">
              <CheckCircleIcon className="mt-0.5 h-4 w-4 flex-shrink-0" />
              <span>თქვენ მიიღებთ დადასტურების ელ-ფოსტას შეკვეთის დეტალებით</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircleIcon className="mt-0.5 h-4 w-4 flex-shrink-0" />
              <span>
                ჩვენ დავამუშავებთ თქვენს შეკვეთას და მოგაწვდით ინფორმაციას
                მიწოდების შესახებ
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircleIcon className="mt-0.5 h-4 w-4 flex-shrink-0" />
              <span>შეკითხვების შემთხვევაში დაგვიკავშირდით</span>
            </li>
          </ul>
        </div>

        {/* Contact Info */}
        <div className="mt-6 text-sm text-gray-500">
          <p>გაქვთ შეკითხვა?</p>
          <p className="mt-1">
            დაგვიკავშირდით:{" "}
            <a
              href="mailto:info@winwin.ge"
              className="font-medium text-[#E93A41] hover:text-[#D12D34] transition-colors"
            >
              info@winwin.ge
            </a>
          </p>
        </div>

        {/* Actions */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link href="/products">
            <Button size="lg">შოპინგის გაგრძელება</Button>
          </Link>
          <Link href="/">
            <Button variant="outline" size="lg">
              მთავარ გვერდზე
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={2}
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4.5 12.75l6 6 9-13.5"
      />
    </svg>
  );
}

function CheckCircleIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="currentColor"
    >
      <path
        fillRule="evenodd"
        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z"
        clipRule="evenodd"
      />
    </svg>
  );
}
