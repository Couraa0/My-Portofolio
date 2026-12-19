import Skills from "@/components/Skills";
import { Helmet } from "react-helmet-async";

const SkillsPage = () => {
  return (
    <div className="page-enter">
      <Helmet>
        <title>Rakha | Skills</title>
      </Helmet>
      <Skills />
    </div>
  );
};

export default SkillsPage;
