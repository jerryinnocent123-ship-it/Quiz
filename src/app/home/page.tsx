"use client";

import { useRouter } from "next/navigation";
import Header from "@/components/header";

export default function Home() {
  const router = useRouter();

  const goToQuiz = () => {
    router.push("/quiz");
  };

  return (
    <div>
      <Header />

      <p className="mt-4 text-xl">
        Get started by taking a quiz.
      </p>

      <div className="mt-6">
        <button
          onClick={goToQuiz}
          className="px-4 py-2 text-white bg-green-500 rounded hover:bg-green-600"
        >
          Take Quiz
        </button>
      </div>
    </div>
  );
}