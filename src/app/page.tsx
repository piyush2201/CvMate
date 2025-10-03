import AppHeader from "@/components/app-header";
import ResumeCraftMain from "@/components/resume-craft-main";

export default function Home() {
  return (
    <>
      <AppHeader />
      <main className="flex-1 container mx-auto px-4 py-8">
        <ResumeCraftMain />
      </main>
    </>
  );
}
