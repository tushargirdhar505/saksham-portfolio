import { Hero } from "@/components/hero/Hero";
import { LazyHelix } from "@/components/background/LazyHelix";
import { BackToTop } from "@/components/chrome/BackToTop";
import { SiteHeader } from "@/components/chrome/SiteHeader";
import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { Experience } from "@/components/sections/Experience";
import { Stack } from "@/components/sections/Stack";
import { Work } from "@/components/sections/Work";

export default function Page() {
  return (
    <>
      <LazyHelix />
      <SiteHeader />
      <main>
        <Hero />

        <About />
        <Work />
        <Experience />
        <Stack />
        <Contact />
      </main>
      <BackToTop />
    </>
  );
}
