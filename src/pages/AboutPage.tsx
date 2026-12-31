import About from "@/components/sections/About";
import Stats from "@/components/sections/Stats";
import GithubStats from "@/components/sections/GithubStats";
import SocialFeed from "@/components/sections/SocialFeed";
import ScrollSectionConnector from "@/components/common/ScrollSectionConnector";
import { SeoMeta } from "@/components/common/SeoMeta";

const ABOUT_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "AboutPage",
      "@id": "https://mrakha.my.id/about#webpage",
      name: "About Muhammad Rakha Syamputra",
      description: "Biografi, latar belakang, dan keahlian Muhammad Rakha Syamputra.",
      url: "https://mrakha.my.id/about",
      isPartOf: { "@id": "https://mrakha.my.id/#website" },
      mainEntity: {
        "@type": "Person",
        name: "Muhammad Rakha Syamputra",
        jobTitle: "IT Project Manager & Software Developer",
        url: "https://mrakha.my.id/",
        sameAs: [
          "https://bio.mrakha.my.id",
          "https://www.linkedin.com/in/rakha05/",
          "https://github.com/Couraa0",
          "https://www.instagram.com/couraa0",
        ],
      },
    },
    {
      "@type": "BreadcrumbList",
      "@id": "https://mrakha.my.id/about#breadcrumb",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Beranda", item: "https://mrakha.my.id/" },
        { "@type": "ListItem", position: 2, name: "Tentang Saya", item: "https://mrakha.my.id/about" },
      ],
    },
  ],
};

const AboutPage = () => {
  return (
    <>
      <SeoMeta
        title="Rakha | About"
        description="Learn more about Muhammad Rakha Syamputra — Web Developer at PT Metropolitan Land Tbk, former IT Project Manager at Citiasia Internasional, and Information Systems student specializing in Fullstack Development, Product Management, and AI/LLM solutions."
        canonicalPath="/about"
        keywords="About Muhammad Rakha Syamputra, Tentang Muhammad Rakha Syamputra, Profil Rakha Syamputra, IT Project Manager Background, Software Developer Bio, Product Manager Profile"
        ogTitle="About Muhammad Rakha Syamputra"
        ogDescription="Get to know the person behind the projects. Discover my journey and background in technology."
        ogType="profile"
        jsonLd={ABOUT_JSON_LD}
      />
      <div className="page-enter pb-6">
        <About />
        <ScrollSectionConnector direction="ltr" variant="double-loop" />
        <SocialFeed />
        <ScrollSectionConnector direction="rtl" variant="loop" />
        <GithubStats />
        <ScrollSectionConnector direction="ltr" variant="loop" />
        <Stats />
      </div>
    </>
  );
};

export default AboutPage;
