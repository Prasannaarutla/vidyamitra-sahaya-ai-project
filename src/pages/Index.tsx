import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Features from "@/components/Features";
import HowItWorks from "@/components/HowItWorks";
import ContentGeneration from "@/components/ContentGeneration";
import OfflineFirst from "@/components/OfflineFirst";
import Gamification from "@/components/Gamification";
import TeacherPortal from "@/components/TeacherPortal";
import TechStack from "@/components/TechStack";
import Languages from "@/components/Languages";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen">
      <Header />
      <main>
        <Hero />
        <Features />
        <HowItWorks />
        <ContentGeneration />
        <OfflineFirst />
        <Gamification />
        <TeacherPortal />
        <TechStack />
        <Languages />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
