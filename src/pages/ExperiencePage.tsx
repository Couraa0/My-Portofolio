import Experience from "@/components/sections/Experience";
import { SeoMeta } from "@/components/common/SeoMeta";

const EXPERIENCE_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfilePage",
      "@id": "https://mrakha.my.id/experience#webpage",
      name: "Professional Experience of Muhammad Rakha Syamputra",
      description:
        "Riwayat karier dan pengalaman profesional dalam IT Project Management dan Software Development.",
      url: "https://mrakha.my.id/experience",
      isPartOf: { "@id": "https://mrakha.my.id/#website" },
      mainEntity: {
        "@type": "Person",
        name: "Muhammad Rakha Syamputra",
        jobTitle: "IT Project Manager & Software Developer",
      },
    },
    {
      "@type": "BreadcrumbList",
      "@id": "https://mrakha.my.id/experience#breadcrumb",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Beranda", item: "https://mrakha.my.id/" },
        { "@type": "ListItem", position: 2, name: "Pengalaman", item: "https://mrakha.my.id/experience" },
      ],
    },
  ],
};

const ExperiencePage = () => {
  return (
    <>
      <SeoMeta
        title="Rakha | Experience"
        description="Explore the professional experience of Muhammad Rakha Syamputra. Proven track record as an IT Project Manager, Product Manager, and Software Developer."
        canonicalPath="/experience"
        keywords="Muhammad Rakha Syamputra Experience, Pengalaman Kerja Muhammad Rakha Syamputra, IT Project Manager Experience, Software Developer Career, Product Manager History"
        ogTitle="Experience & Work History — Muhammad Rakha Syamputra"
        ogDescription="Discover my professional journey, roles, and responsibilities in the tech industry."
        ogType="profile"
        jsonLd={EXPERIENCE_JSON_LD}
      />
      <div className="page-enter">
        <Experience />
      </div>
    </>
  );
};

export default ExperiencePage;
