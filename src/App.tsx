import { HeroSection } from './components/sections/HeroSection';
import { AboutSection } from './components/sections/AboutSection';
import { SkillsSection } from './components/sections/SkillsSection';
import { ProjectsSection } from './components/sections/ProjectsSection';
import { ContactSection } from './components/sections/ContactSection';
import { CustomCursor } from './components/ui/CustomCursor';

function App() {
  return (
    <>
      <CustomCursor />

      <main className="w-full bg-[#0C0C0C] min-h-screen font-sans selection:bg-[#BBCCD7] selection:text-[#0C0C0C]">
        <HeroSection />

        <AboutSection />
        <SkillsSection />

        <ProjectsSection />
        <ContactSection />
      </main>
    </>
  );
}

export default App;
