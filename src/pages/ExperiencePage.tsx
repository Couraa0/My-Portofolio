import Experience from "@/components/sections/Experience";
import { Helmet } from "react-helmet-async";

const ExperiencePage = () => {
  return (
    <>
      <Helmet>
        <title>Rakha | Experience</title>
        <meta name="description" content="Explore the professional experience of Muhammad Rakha Syamputra. Proven track record as an IT Project Manager, Product Manager, and Software Developer." />
        <meta name="keywords" content="Muhammad Rakha Syamputra Experience, Pengalaman Kerja Muhammad Rakha Syamputra, Pengalaman IT Project Manager, Software Developer Experience, Pengalaman Pengembang Perangkat Lunak, Fullstack Developer Career, Karir Fullstack Developer, Product Manager History, Riwayat Manajer Produk" />
        <meta property="og:title" content="Experience & Work History - Muhammad Rakha Syamputra" />
        <meta property="og:description" content="Discover my professional journey, roles, and responsibilities in the tech industry." />
        <meta property="og:url" content="https://mrakha.my.id/experience" />
        <link rel="canonical" href="https://mrakha.my.id/experience" />
        <script type="application/ld+json">
          {`
            {
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "ProfilePage",
                  "@id": "https://mrakha.my.id/experience#webpage",
                  "name": "Professional Experience of Muhammad Rakha Syamputra",
                  "description": "Riwayat karier dan pengalaman profesional dalam IT Project Management dan Software Development.",
                  "url": "https://mrakha.my.id/experience",
                  "isPartOf": {
                    "@id": "https://mrakha.my.id/#website"
                  },
                  "mainEntity": {
                    "@type": "Person",
                    "name": "Muhammad Rakha Syamputra",
                    "jobTitle": "IT Project Manager & Software Developer"
                  }
                },
                {
                  "@type": "BreadcrumbList",
                  "@id": "https://mrakha.my.id/experience#breadcrumb",
                  "itemListElement": [
                    {
                      "@type": "ListItem",
                      "position": 1,
                      "name": "Beranda",
                      "item": "https://mrakha.my.id/"
                    },
                    {
                      "@type": "ListItem",
                      "position": 2,
                      "name": "Pengalaman",
                      "item": "https://mrakha.my.id/experience"
                    }
                  ]
                }
              ]
            }
          `}
        </script>
      </Helmet>
      <div className="page-enter">
        <Experience />
      </div>
    </>
  );
};

export default ExperiencePage;
