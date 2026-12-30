import Contact from "@/components/sections/Contact";
import { SeoMeta } from "@/components/common/SeoMeta";

const CONTACT_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ContactPage",
      "@id": "https://mrakha.my.id/contact#webpage",
      name: "Contact Muhammad Rakha Syamputra",
      description:
        "Hubungi Muhammad Rakha Syamputra untuk peluang kerja sama, konsultasi IT, dan manajemen proyek.",
      url: "https://mrakha.my.id/contact",
      isPartOf: { "@id": "https://mrakha.my.id/#website" },
      mainEntity: {
        "@type": "Person",
        name: "Muhammad Rakha Syamputra",
        email: "muhammadrakhasyamputra@gmail.com",
        url: "https://mrakha.my.id/",
        jobTitle: "IT Project Manager & Software Developer",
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
      "@id": "https://mrakha.my.id/contact#breadcrumb",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Beranda", item: "https://mrakha.my.id/" },
        { "@type": "ListItem", position: 2, name: "Kontak", item: "https://mrakha.my.id/contact" },
      ],
    },
  ],
};

const ContactPage = () => {
  return (
    <>
      <SeoMeta
        title="Rakha | Contact"
        description="Get in touch with Muhammad Rakha Syamputra. Hire an experienced IT Project Manager, Product Manager, and Software Developer in Indonesia. Let's discuss your next project."
        canonicalPath="/contact"
        keywords="Contact Muhammad Rakha Syamputra, Hubungi Muhammad Rakha Syamputra, Hire IT Project Manager, Hire Software Developer, Jasa Web Developer, IT Consultant Indonesia"
        ogTitle="Contact Muhammad Rakha Syamputra — Let's Work Together"
        ogDescription="Get in touch for IT Project Management, Software Development, and Product Management opportunities."
        jsonLd={CONTACT_JSON_LD}
      />
      <div className="page-enter">
        <Contact />
      </div>
    </>
  );
};

export default ContactPage;
