import Achievements from "@/components/Achievements";
import { Helmet } from "react-helmet-async";

const AchievementPage = () => {
  return (
    <>
      <Helmet>
        <title>Achievements & Awards - Muhammad Rakha Syamputra</title>
        <meta name="description" content="Discover the awards, certifications, and achievements of Muhammad Rakha Syamputra in the field of IT, software development, and product management." />
        <meta name="keywords" content="Muhammad Rakha Syamputra Achievements, Sertfikasi Muhammad Rakha Syamputra, Prestasi Muhammad Rakha Syamputra, Penghargaan Muhammad Rakha Syamputra, IT Certifications, Sertifikasi IT, Software Developer Awards, Penghargaan Pengembang Perangkat Lunak, Product Manager Certifications, Sertifikasi Manajer Produk, Tech Accomplishments, Prestasi Teknologi" />
        <meta property="og:title" content="Achievements & Awards - Muhammad Rakha Syamputra" />
        <meta property="og:description" content="Check out my professional certifications, honors, and awards in the technology industry." />
        <meta property="og:url" content="https://www.mrakha.my.id/achievements" />
        <link rel="canonical" href="https://www.mrakha.my.id/achievements" />
        <script type="application/ld+json">
          {`
            {
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "ProfilePage",
                  "@id": "https://www.mrakha.my.id/achievements#webpage",
                  "name": "Achievements & Certifications of Muhammad Rakha Syamputra",
                  "description": "Daftar sertifikasi profesional, penghargaan, dan pencapaian teknologi Muhammad Rakha Syamputra.",
                  "url": "https://www.mrakha.my.id/achievements",
                  "isPartOf": {
                    "@id": "https://www.mrakha.my.id/#website"
                  },
                  "mainEntity": {
                    "@type": "Person",
                    "name": "Muhammad Rakha Syamputra",
                    "jobTitle": "IT Project Manager & Software Developer"
                  }
                },
                {
                  "@type": "BreadcrumbList",
                  "@id": "https://www.mrakha.my.id/achievements#breadcrumb",
                  "itemListElement": [
                    {
                      "@type": "ListItem",
                      "position": 1,
                      "name": "Beranda",
                      "item": "https://www.mrakha.my.id/"
                    },
                    {
                      "@type": "ListItem",
                      "position": 2,
                      "name": "Prestasi",
                      "item": "https://www.mrakha.my.id/achievements"
                    }
                  ]
                }
              ]
            }
          `}
        </script>
      </Helmet>
      <div className="page-enter">
        <Achievements />
      </div>
    </>
  );
};

export default AchievementPage;
