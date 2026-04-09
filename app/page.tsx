import Quiz from "./components/Quiz";

export default function Home() {
  return (
    <main className="min-h-screen bg-stone-100 sm:flex sm:items-start sm:justify-center sm:py-8">
      <div className="w-full sm:max-w-[430px] min-h-screen sm:min-h-0 sm:rounded-3xl overflow-hidden sm:shadow-2xl sm:shadow-stone-300/50">
        <Quiz />
      </div>
    </main>
  );
}
