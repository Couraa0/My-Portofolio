import Projects from "@/components/sections/Projects";
import { SeoMeta } from "@/components/common/SeoMeta";

const PROJECTS_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      "@id": "https://mrakha.my.id/projects#webpage",
      name: "Projects Portfolio of Muhammad Rakha Syamputra",
      description:
        "Koleksi proyek pengembangan web, aplikasi, dan IT Project Management oleh Muhammad Rakha Syamputra.",
      url: "https://mrakha.my.id/projects",
      isPartOf: { "@id": "https://mrakha.my.id/#website" },
      author: { "@type": "Person", name: "Muhammad Rakha Syamputra" },
    },
    {
      "@type": "BreadcrumbList",
      "@id": "https://mrakha.my.id/projects#breadcrumb",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Beranda", item: "https://mrakha.my.id/" },
        { "@type": "ListItem", position: 2, name: "Proyek", item: "https://mrakha.my.id/projects" },
      ],
    },
  ],
};

const ProjectsPage = () => {
  return (
    <>
      <SeoMeta
        title="Rakha | Projects"
        description="View the portfolio and tech projects by Muhammad Rakha Syamputra. Featuring web applications, software solutions, and IT management case studies."
        canonicalPath="/projects"
        keywords="Muhammad Rakha Syamputra Projects, Proyek Muhammad Rakha Syamputra, IT Portfolio, Software Developer Portfolio, Web Development Projects, IT Project Manager Case Studies"
        ogTitle="Projects & Portfolio — Muhammad Rakha Syamputra"
        ogDescription="Explore a collection of my recent IT projects, software development work, and product management showcases."
        jsonLd={PROJECTS_JSON_LD}
      />
      <div className="page-enter">
        <Projects />
      </div>
    </>
  );
};

export default ProjectsPage;
