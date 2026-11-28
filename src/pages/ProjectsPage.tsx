import Projects from "@/components/Projects";
import { Helmet } from "react-helmet-async";

const ProjectsPage = () => {
  return (
    <>
      <Helmet>
        <title>Projects & Portfolio - Muhammad Rakha Syamputra</title>
        <meta name="description" content="View the portfolio and tech projects by Muhammad Rakha Syamputra. Featuring web applications, software solutions, and IT management case studies." />
        <meta name="keywords" content="Muhammad Rakha Syamputra Projects, Proyek Muhammad Rakha Syamputra, IT Portfolio, Portofolio IT, Software Developer Portfolio, Portofolio Pengembang Perangkat Lunak, Web Development Projects, Proyek Pembuatan Website, IT Project Manager Case Studies, Studi Kasus Manajer Proyek IT" />
        <meta property="og:title" content="Projects & Portfolio - Muhammad Rakha Syamputra" />
        <meta property="og:description" content="Explore a collection of my recent IT projects, software development work, and product management showcases." />
        <meta property="og:url" content="https://www.mrakha.my.id/projects" />
        <link rel="canonical" href="https://www.mrakha.my.id/projects" />
        <script type="application/ld+json">
          {`
            {
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "CollectionPage",
                  "@id": "https://www.mrakha.my.id/projects#webpage",
                  "name": "Projects Portfolio of Muhammad Rakha Syamputra",
                  "description": "Koleksi proyek pengembangan web, aplikasi, dan IT Project Management oleh Muhammad Rakha Syamputra.",
                  "url": "https://www.mrakha.my.id/projects",
                  "isPartOf": {
                    "@id": "https://www.mrakha.my.id/#website"
                  },
                  "author": {
                    "@type": "Person",
                    "name": "Muhammad Rakha Syamputra"
                  }
                },
                {
                  "@type": "BreadcrumbList",
                  "@id": "https://www.mrakha.my.id/projects#breadcrumb",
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
                      "name": "Proyek",
                      "item": "https://www.mrakha.my.id/projects"
                    }
                  ]
                }
              ]
            }
          `}
        </script>
      </Helmet>
      <div className="page-enter">
        <Projects />
      </div>
    </>
  );
};

export default ProjectsPage;
