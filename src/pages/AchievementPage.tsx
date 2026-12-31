import Achievements from "@/components/sections/Achievements";
import { SeoMeta } from "@/components/common/SeoMeta";

const ACHIEVEMENTS_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfilePage",
      "@id": "https://mrakha.my.id/achievements#webpage",
      name: "Achievements & Certifications of Muhammad Rakha Syamputra",
      description:
        "Daftar sertifikasi profesional, penghargaan, dan pencapaian teknologi Muhammad Rakha Syamputra.",
      url: "https://mrakha.my.id/achievements",
      isPartOf: { "@id": "https://mrakha.my.id/#website" },
      mainEntity: {
        "@type": "Person",
        name: "Muhammad Rakha Syamputra",
        jobTitle: "IT Project Manager & Software Developer",
      },
    },
    {
      "@type": "BreadcrumbList",
      "@id": "https://mrakha.my.id/achievements#breadcrumb",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Beranda", item: "https://mrakha.my.id/" },
        { "@type": "ListItem", position: 2, name: "Prestasi", item: "https://mrakha.my.id/achievements" },
      ],
    },
  ],
};

const AchievementPage = () => {
  return (
    <>
      <SeoMeta
        title="Rakha | Achievements"
        description="Discover the awards, certifications, and achievements of Muhammad Rakha Syamputra in the field of IT, software development, and product management."
        canonicalPath="/achievements"
        keywords="Muhammad Rakha Syamputra Achievements, Sertifikasi Muhammad Rakha Syamputra, Prestasi Muhammad Rakha Syamputra, IT Certifications, Software Developer Awards"
        ogTitle="Achievements & Awards — Muhammad Rakha Syamputra"
        ogDescription="Check out my professional certifications, honors, and awards in the technology industry."
        ogType="profile"
        jsonLd={ACHIEVEMENTS_JSON_LD}
      />
      <div className="page-enter">
        <Achievements />
      </div>
    </>
  );
};

export default AchievementPage;
