import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Brain } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center space-y-6 max-w-md">
        <div className="w-16 h-16 rounded-2xl gradient-bg flex items-center justify-center mx-auto">
          <Brain className="w-8 h-8 text-white" />
        </div>
        <div>
          <h2 className="text-4xl font-bold text-gray-900">404</h2>
          <p className="text-gray-500 mt-2">This page doesn&apos;t exist.</p>
        </div>
        <Link href="/">
          <Button variant="gradient">Back to Home</Button>
        </Link>
      </div>
    </div>
  );
}
