import About from "@/components/sections/About";
import Stats from "@/components/sections/Stats";
import GithubStats from "@/components/sections/GithubStats";
import SocialFeed from "@/components/sections/SocialFeed";
import { Helmet } from "react-helmet-async";

const AboutPage = () => {
  return (
    <>
      <Helmet>
        <title>Rakha | About</title>
        <meta name="description" content="Learn more about Muhammad Rakha Syamputra — Web Developer at PT Metropolitan Land Tbk, former IT Project Manager at Citiasia Internasional, and Information Systems student specializing in Fullstack Development, Product Management, and AI/LLM solutions." />
        <meta name="keywords" content="About Muhammad Rakha Syamputra, Who Is Muhammad Rakha Syamputra, Siapa Muhammad Rakha Syamputra, Tentang Muhammad Rakha Syamputra, Profil Rakha Syamputra, Latar Belakang Muhammad Rakha Syamputra, IT Project Manager Background, Latar Belakang Manajer Proyek IT, Software Developer Bio, Biodata Pengembang Perangkat Lunak, Product Manager Profile, Profil Manajer Produk" />
        <meta property="og:title" content="About Muhammad Rakha Syamputra" />
        <meta property="og:description" content="Get to know the person behind the projects. Discover my journey and background in technology." />
        <meta property="og:url" content="https://mrakha.my.id/about" />
        <link rel="canonical" href="https://mrakha.my.id/about" />
        <script type="application/ld+json">
          {`
            {
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "AboutPage",
                  "@id": "https://mrakha.my.id/about#webpage",
                  "name": "About Muhammad Rakha Syamputra",
                  "description": "Biografi, latar belakang, dan keahlian Muhammad Rakha Syamputra.",
                  "url": "https://mrakha.my.id/about",
                  "isPartOf": {
                    "@id": "https://mrakha.my.id/#website"
                  },
                  "mainEntity": {
                    "@type": "Person",
                    "name": "Muhammad Rakha Syamputra",
                    "jobTitle": "IT Project Manager & Software Developer",
                    "url": "https://mrakha.my.id/",
                    "sameAs": [
                      "https://www.linkedin.com/in/rakha05/",
                      "https://github.com/Couraa0",
                      "https://www.instagram.com/couraa0"
                    ]
                  }
                },
                {
                  "@type": "BreadcrumbList",
                  "@id": "https://mrakha.my.id/about#breadcrumb",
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
                      "name": "Tentang Saya",
                      "item": "https://mrakha.my.id/about"
                    }
                  ]
                }
              ]
            }
          `}
        </script>
      </Helmet>
      <div className="page-enter bg-background pb-16">
        <About />
        <SocialFeed />
        <GithubStats />
        <Stats />
      </div>
    </>
  );
};

export default AboutPage;
