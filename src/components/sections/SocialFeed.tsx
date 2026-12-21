import { useState, useEffect, useCallback, useRef } from "react";
import {
  Linkedin,
  Instagram,
  Sparkles,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import useEmblaCarousel from "embla-carousel-react";
import AnimatedSection from "@/components/common/AnimatedSection";
import { getSocialPosts } from "@/lib/supabase";

// Declare global instgrm for Instagram embed script
declare global {
  interface Window {
    instgrm?: {
      Embeds: {
        process: () => void;
      };
    };
  }
}

// LinkedIn posts data
const linkedInPosts = [
  {
    id: "li1",
    label: "LinkedIn Update #1",
    embedId: "7412766318019637248",
    url: "https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7412766318019637248?collapsed=1",
  },
  {
    id: "li2",
    label: "LinkedIn Update #2",
    embedId: "7412761993625034752",
    url: "https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7412761993625034752?collapsed=1",
  },
  {
    id: "li3",
    label: "LinkedIn Update #3",
    embedId: "7454536085126180866",
    url: "https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7454536085126180866?collapsed=1",
  },
  {
    id: "li4",
    label: "LinkedIn Update #4",
    embedId: "7493962462820593664",
    url: "https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7493962462820593664?collapsed=1",
  },
  {
    id: "li5",
    label: "LinkedIn Update #5",
    embedId: "7493968287555522561",
    url: "https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7493968287555522561?collapsed=1",
  },
];

// Instagram posts data
const instagramPosts = [
  {
    id: "ig1",
    label: "Instagram Post #1",
    permalink: "https://www.instagram.com/p/Dasn4-8z_Gr/",
    embedHtml: `<blockquote class="instagram-media" data-instgrm-permalink="https://www.instagram.com/p/Dasn4-8z_Gr/?utm_source=ig_embed&amp;utm_campaign=loading" data-instgrm-version="14" style="background:#FFF; border:0; border-radius:8px; box-shadow:0 0 1px 0 rgba(0,0,0,0.5),0 1px 10px 0 rgba(0,0,0,0.15); margin:1px; max-width:540px; min-width:326px; padding:0; width:100%;"><div style="padding:16px; text-align:center;"><a href="https://www.instagram.com/p/Dasn4-8z_Gr/?utm_source=ig_embed&amp;utm_campaign=loading" target="_blank" style="text-decoration:none; color:#c9c8cd; font-family:Arial,sans-serif; font-size:14px;">Loading Instagram Post...</a></div></blockquote>`,
  },
  {
    id: "ig2",
    label: "Instagram Post #2",
    permalink: "https://www.instagram.com/p/DBl83zez2FI/",
    embedHtml: `<blockquote class="instagram-media" data-instgrm-permalink="https://www.instagram.com/p/DBl83zez2FI/?utm_source=ig_embed&amp;utm_campaign=loading" data-instgrm-version="14" style="background:#FFF; border:0; border-radius:8px; box-shadow:0 0 1px 0 rgba(0,0,0,0.5),0 1px 10px 0 rgba(0,0,0,0.15); margin:1px; max-width:540px; min-width:326px; padding:0; width:100%;"><div style="padding:16px; text-align:center;"><a href="https://www.instagram.com/p/DBl83zez2FI/?utm_source=ig_embed&amp;utm_campaign=loading" target="_blank" style="text-decoration:none; color:#c9c8cd; font-family:Arial,sans-serif; font-size:14px;">Loading Instagram Post...</a></div></blockquote>`,
  },
  {
    id: "ig3",
    label: "Instagram Post #3",
    permalink: "https://www.instagram.com/p/DY9_YuvyGcj/",
    embedHtml: `<blockquote class="instagram-media" data-instgrm-permalink="https://www.instagram.com/p/DY9_YuvyGcj/?utm_source=ig_embed&amp;utm_campaign=loading" data-instgrm-version="14" style="background:#FFF; border:0; border-radius:8px; box-shadow:0 0 1px 0 rgba(0,0,0,0.5),0 1px 10px 0 rgba(0,0,0,0.15); margin:1px; max-width:540px; min-width:326px; padding:0; width:100%;"><div style="padding:16px; text-align:center;"><a href="https://www.instagram.com/p/DY9_YuvyGcj/?utm_source=ig_embed&amp;utm_campaign=loading" target="_blank" style="text-decoration:none; color:#c9c8cd; font-family:Arial,sans-serif; font-size:14px;">Loading Instagram Post...</a></div></blockquote>`,
  },
  {
    id: "ig4",
    label: "Instagram Post #4",
    permalink: "https://www.instagram.com/p/DcBA0fxEgGG/",
    embedHtml: `<blockquote class="instagram-media" data-instgrm-permalink="https://www.instagram.com/p/DcBA0fxEgGG/?utm_source=ig_embed&amp;utm_campaign=loading" data-instgrm-version="14" style=" background:#FFF; border:0; border-radius:3px; box-shadow:0 0 1px 0 rgba(0,0,0,0.5),0 1px 10px 0 rgba(0,0,0,0.15); margin: 1px; max-width:540px; min-width:326px; padding:0; width:99.375%; width:-webkit-calc(100% - 2px); width:calc(100% - 2px);"><div style="padding:16px;"> <a href="https://www.instagram.com/p/DcBA0fxEgGG/?utm_source=ig_embed&amp;utm_campaign=loading" style=" background:#FFFFFF; line-height:0; padding:0 0; text-align:center; text-decoration:none; width:100%;" target="_blank"> <div style=" display: flex; flex-direction: row; align-items: center;"> <div style="background-color: #F4F4F4; border-radius: 50%; flex-grow: 0; height: 40px; margin-right: 14px; width: 40px;"></div> <div style="display: flex; flex-direction: column; flex-grow: 1; justify-content: center;"> <div style=" background-color: #F4F4F4; border-radius: 4px; flex-grow: 0; height: 14px; margin-bottom: 6px; width: 100px;"></div> <div style=" background-color: #F4F4F4; border-radius: 4px; flex-grow: 0; height: 14px; width: 60px;"></div></div></div><div style="padding: 19% 0;"></div> <div style="display:block; height:50px; margin:0 auto 12px; width:50px;"><svg width="50px" height="50px" viewBox="0 0 60 60" version="1.1" xmlns="https://www.w3.org/2000/svg" xmlns:xlink="https://www.w3.org/1999/xlink"><g stroke="none" stroke-width="1" fill="none" fill-rule="evenodd"><g transform="translate(-511.000000, -20.000000)" fill="#000000"><g><path d="M556.869,30.41 C554.814,30.41 553.148,32.076 553.148,34.131 C553.148,36.186 554.814,37.852 556.869,37.852 C558.924,37.852 560.59,36.186 560.59,34.131 C560.59,32.076 558.924,30.41 556.869,30.41 M541,60.657 C535.114,60.657 530.342,55.887 530.342,50 C530.342,44.114 535.114,39.342 541,39.342 C546.887,39.342 551.658,44.114 551.658,50 C551.658,55.887 546.887,60.657 541,60.657 M541,33.886 C532.1,33.886 524.886,41.1 524.886,50 C524.886,58.899 532.1,66.113 541,66.113 C549.9,66.113 557.115,58.899 557.115,50 C557.115,41.1 549.9,33.886 541,33.886 M565.378,62.101 C565.244,65.022 564.756,66.606 564.346,67.663 C563.803,69.06 563.154,70.057 562.106,71.106 C561.058,72.155 560.06,72.803 558.662,73.347 C557.607,73.757 556.021,74.244 553.102,74.378 C549.944,74.521 548.997,74.552 541,74.552 C533.003,74.552 532.056,74.521 528.898,74.378 C525.979,74.244 524.393,73.757 523.338,73.347 C521.94,72.803 520.942,72.155 519.894,71.106 C518.846,70.057 518.197,69.06 517.654,67.663 C517.244,66.606 516.755,65.022 516.623,62.101 C516.479,58.943 516.448,57.996 516.448,50 C516.448,42.003 516.479,41.056 516.623,37.899 C516.755,34.978 517.244,33.391 517.654,32.338 C518.197,30.938 518.846,29.942 519.894,28.894 C520.942,27.846 521.94,27.196 523.338,26.654 C524.393,26.244 525.979,25.756 528.898,25.623 C532.057,25.479 533.004,25.448 541,25.448 C548.997,25.448 549.943,25.479 553.102,25.623 C556.021,25.756 557.607,26.244 558.662,26.654 C560.06,27.196 561.058,27.846 562.106,28.894 C563.154,29.942 563.803,30.938 564.346,32.338 C564.756,33.391 565.244,34.978 565.378,37.899 C565.522,41.056 565.552,42.003 565.552,50 C565.552,57.996 565.522,58.943 565.378,62.101 M570.82,37.631 C570.674,34.438 570.167,32.258 569.425,30.349 C568.659,28.377 567.633,26.702 565.965,25.035 C564.297,23.368 562.623,22.342 560.652,21.575 C558.743,20.834 556.562,20.326 553.369,20.18 C550.169,20.033 549.148,20 541,20 C532.853,20 531.831,20.033 528.631,20.18 C525.438,20.326 523.257,20.834 521.349,21.575 C519.376,22.342 517.703,23.368 516.035,25.035 C514.368,26.702 513.342,28.377 512.574,30.349 C511.834,32.258 511.326,34.438 511.181,37.631 C511.035,40.831 511,41.851 511,50 C511,58.147 511.035,59.17 511.181,62.369 C511.326,65.562 511.834,67.743 512.574,69.651 C513.342,71.625 514.368,73.296 516.035,74.965 C517.703,76.634 519.376,77.658 521.349,78.425 C523.257,79.167 525.438,79.673 528.631,79.82 C531.831,79.965 532.853,80.001 541,80.001 C549.148,80.001 550.169,79.965 553.369,79.82 C556.562,79.673 558.743,79.167 560.652,78.425 C562.623,77.658 564.297,76.634 565.965,74.965 C567.633,73.296 568.659,71.625 569.425,69.651 C570.167,67.743 570.674,65.562 570.82,62.369 C570.966,59.17 571,58.147 571,50 C571,41.851 570.966,40.831 570.82,37.631"></path></g></g></g></svg></div><div style="padding-top: 8px;"> <div style=" color:#3897f0; font-family:Arial,sans-serif; font-size:14px; font-style:normal; font-weight:550; line-height:18px;">Lihat postingan ini di Instagram</div></div><div style="padding: 12.5% 0;"></div> <div style="display: flex; flex-direction: row; margin-bottom: 14px; align-items: center;"><div> <div style="background-color: #F4F4F4; border-radius: 50%; height: 12.5px; width: 12.5px; transform: translateX(0px) translateY(7px);"></div> <div style="background-color: #F4F4F4; height: 12.5px; transform: rotate(-45deg) translateX(3px) translateY(1px); width: 12.5px; flex-grow: 0; margin-right: 14px; margin-left: 2px;"></div> <div style="background-color: #F4F4F4; border-radius: 50%; height: 12.5px; width: 12.5px; transform: translateX(9px) translateY(-18px);"></div></div><div style="margin-left: 8px;"> <div style=" background-color: #F4F4F4; border-radius: 50%; flex-grow: 0; height: 20px; width: 20px;"></div> <div style=" width: 0; height: 0; border-top: 2px solid transparent; border-left: 6px solid #f4f4f4; border-bottom: 2px solid transparent; transform: translateX(16px) translateY(-4px) rotate(30deg)"></div></div><div style="margin-left: auto;"> <div style=" width: 0px; border-top: 8px solid #F4F4F4; border-right: 8px solid transparent; transform: translateY(16px);"></div> <div style=" background-color: #F4F4F4; flex-grow: 0; height: 12px; width: 16px; transform: translateY(-4px);"></div> <div style=" width: 0; height: 0; border-top: 8px solid #F4F4F4; border-left: 8px solid transparent; transform: translateY(-4px) translateX(8px);"></div></div></div> <div style="display: flex; flex-direction: column; flex-grow: 1; justify-content: center; margin-bottom: 24px;"> <div style=" background-color: #F4F4F4; border-radius: 4px; flex-grow: 0; height: 14px; margin-bottom: 6px; width: 224px;"></div> <div style=" background-color: #F4F4F4; border-radius: 4px; flex-grow: 0; height: 14px; width: 144px;"></div></div></a><p style=" color:#c9c8cd; font-family:Arial,sans-serif; font-size:14px; line-height:17px; margin-bottom:0; margin-top:8px; overflow:hidden; padding:8px 0 7px; text-align:center; text-overflow:ellipsis; white-space:nowrap;"><a href="https://www.instagram.com/p/DcBA0fxEgGG/?utm_source=ig_embed&amp;utm_campaign=loading" style=" color:#c9c8cd; font-family:Arial,sans-serif; font-size:14px; font-style:normal; font-weight:normal; line-height:17px; text-decoration:none;" target="_blank">Sebuah kiriman dibagikan oleh Muhammad Rakha Syamputra (@couraa0)</a></p></div></blockquote>`,
  },
  {
    id: "ig5",
    label: "Instagram Post #5",
    permalink: "https://www.instagram.com/p/DcAuzqDGCtM/",
    embedHtml: `<blockquote class="instagram-media" data-instgrm-permalink="https://www.instagram.com/p/DcAuzqDGCtM/?utm_source=ig_embed&amp;utm_campaign=loading" data-instgrm-version="14" style=" background:#FFF; border:0; border-radius:3px; box-shadow:0 0 1px 0 rgba(0,0,0,0.5),0 1px 10px 0 rgba(0,0,0,0.15); margin: 1px; max-width:540px; min-width:326px; padding:0; width:99.375%; width:-webkit-calc(100% - 2px); width:calc(100% - 2px);"><div style="padding:16px;"> <a href="https://www.instagram.com/p/DcAuzqDGCtM/?utm_source=ig_embed&amp;utm_campaign=loading" style=" background:#FFFFFF; line-height:0; padding:0 0; text-align:center; text-decoration:none; width:100%;" target="_blank"> <div style=" display: flex; flex-direction: row; align-items: center;"> <div style="background-color: #F4F4F4; border-radius: 50%; flex-grow: 0; height: 40px; margin-right: 14px; width: 40px;"></div> <div style="display: flex; flex-direction: column; flex-grow: 1; justify-content: center;"> <div style=" background-color: #F4F4F4; border-radius: 4px; flex-grow: 0; height: 14px; margin-bottom: 6px; width: 100px;"></div> <div style=" background-color: #F4F4F4; border-radius: 4px; flex-grow: 0; height: 14px; width: 60px;"></div></div></div><div style="padding: 19% 0;"></div> <div style="display:block; height:50px; margin:0 auto 12px; width:50px;"><svg width="50px" height="50px" viewBox="0 0 60 60" version="1.1" xmlns="https://www.w3.org/2000/svg" xmlns:xlink="https://www.w3.org/1999/xlink"><g stroke="none" stroke-width="1" fill="none" fill-rule="evenodd"><g transform="translate(-511.000000, -20.000000)" fill="#000000"><g><path d="M556.869,30.41 C554.814,30.41 553.148,32.076 553.148,34.131 C553.148,36.186 554.814,37.852 556.869,37.852 C558.924,37.852 560.59,36.186 560.59,34.131 C560.59,32.076 558.924,30.41 556.869,30.41 M541,60.657 C535.114,60.657 530.342,55.887 530.342,50 C530.342,44.114 535.114,39.342 541,39.342 C546.887,39.342 551.658,44.114 551.658,50 C551.658,55.887 546.887,60.657 541,60.657 M541,33.886 C532.1,33.886 524.886,41.1 524.886,50 C524.886,58.899 532.1,66.113 541,66.113 C549.9,66.113 557.115,58.899 557.115,50 C557.115,41.1 549.9,33.886 541,33.886 M565.378,62.101 C565.244,65.022 564.756,66.606 564.346,67.663 C563.803,69.06 563.154,70.057 562.106,71.106 C561.058,72.155 560.06,72.803 558.662,73.347 C557.607,73.757 556.021,74.244 553.102,74.378 C549.944,74.521 548.997,74.552 541,74.552 C533.003,74.552 532.056,74.521 528.898,74.378 C525.979,74.244 524.393,73.757 523.338,73.347 C521.94,72.803 520.942,72.155 519.894,71.106 C518.846,70.057 518.197,69.06 517.654,67.663 C517.244,66.606 516.755,65.022 516.623,62.101 C516.479,58.943 516.448,57.996 516.448,50 C516.448,42.003 516.479,41.056 516.623,37.899 C516.755,34.978 517.244,33.391 517.654,32.338 C518.197,30.938 518.846,29.942 519.894,28.894 C520.942,27.846 521.94,27.196 523.338,26.654 C524.393,26.244 525.979,25.756 528.898,25.623 C532.057,25.479 533.004,25.448 541,25.448 C548.997,25.448 549.943,25.479 553.102,25.623 C556.021,25.756 557.607,26.244 558.662,26.654 C560.06,27.196 561.058,27.846 562.106,28.894 C563.154,29.942 563.803,30.938 564.346,32.338 C564.756,33.391 565.244,34.978 565.378,37.899 C565.522,41.056 565.552,42.003 565.552,50 C565.552,57.996 565.522,58.943 565.378,62.101 M570.82,37.631 C570.674,34.438 570.167,32.258 569.425,30.349 C568.659,28.377 567.633,26.702 565.965,25.035 C564.297,23.368 562.623,22.342 560.652,21.575 C558.743,20.834 556.562,20.326 553.369,20.18 C550.169,20.033 549.148,20 541,20 C532.853,20 531.831,20.033 528.631,20.18 C525.438,20.326 523.257,20.834 521.349,21.575 C519.376,22.342 517.703,23.368 516.035,25.035 C514.368,26.702 513.342,28.377 512.574,30.349 C511.834,32.258 511.326,34.438 511.181,37.631 C511.035,40.831 511,41.851 511,50 C511,58.147 511.035,59.17 511.181,62.369 C511.326,65.562 511.834,67.743 512.574,69.651 C513.342,71.625 514.368,73.296 516.035,74.965 C517.703,76.634 519.376,77.658 521.349,78.425 C523.257,79.167 525.438,79.673 528.631,79.82 C531.831,79.965 532.853,80.001 541,80.001 C549.148,80.001 550.169,79.965 553.369,79.82 C556.562,79.673 558.743,79.167 560.652,78.425 C562.623,77.658 564.297,76.634 565.965,74.965 C567.633,73.296 568.659,71.625 569.425,69.651 C570.167,67.743 570.674,65.562 570.82,62.369 C570.966,59.17 571,58.147 571,50 C571,41.851 570.966,40.831 570.82,37.631"></path></g></g></g></svg></div><div style="padding-top: 8px;"> <div style=" color:#3897f0; font-family:Arial,sans-serif; font-size:14px; font-style:normal; font-weight:550; line-height:18px;">Lihat postingan ini di Instagram</div></div><div style="padding: 12.5% 0;"></div> <div style="display: flex; flex-direction: row; margin-bottom: 14px; align-items: center;"><div> <div style="background-color: #F4F4F4; border-radius: 50%; height: 12.5px; width: 12.5px; transform: translateX(0px) translateY(7px);"></div> <div style="background-color: #F4F4F4; height: 12.5px; transform: rotate(-45deg) translateX(3px) translateY(1px); width: 12.5px; flex-grow: 0; margin-right: 14px; margin-left: 2px;"></div> <div style="background-color: #F4F4F4; border-radius: 50%; height: 12.5px; width: 12.5px; transform: translateX(9px) translateY(-18px);"></div></div><div style="margin-left: 8px;"> <div style=" background-color: #F4F4F4; border-radius: 50%; flex-grow: 0; height: 20px; width: 20px;"></div> <div style=" width: 0; height: 0; border-top: 2px solid transparent; border-left: 6px solid #f4f4f4; border-bottom: 2px solid transparent; transform: translateX(16px) translateY(-4px) rotate(30deg)"></div></div><div style="margin-left: auto;"> <div style=" width: 0px; border-top: 8px solid #F4F4F4; border-right: 8px solid transparent; transform: translateY(16px);"></div> <div style=" background-color: #F4F4F4; flex-grow: 0; height: 12px; width: 16px; transform: translateY(-4px);"></div> <div style=" width: 0; height: 0; border-top: 8px solid #F4F4F4; border-left: 8px solid transparent; transform: translateY(-4px) translateX(8px);"></div></div></div> <div style="display: flex; flex-direction: column; flex-grow: 1; justify-content: center; margin-bottom: 24px;"> <div style=" background-color: #F4F4F4; border-radius: 4px; flex-grow: 0; height: 14px; margin-bottom: 6px; width: 224px;"></div> <div style=" background-color: #F4F4F4; border-radius: 4px; flex-grow: 0; height: 14px; width: 144px;"></div></div></a><p style=" color:#c9c8cd; font-family:Arial,sans-serif; font-size:14px; line-height:17px; margin-bottom:0; margin-top:8px; overflow:hidden; padding:8px 0 7px; text-align:center; text-overflow:ellipsis; white-space:nowrap;"><a href="https://www.instagram.com/p/DcAuzqDGCtM/?utm_source=ig_embed&amp;utm_campaign=loading" style=" color:#c9c8cd; font-family:Arial,sans-serif; font-size:14px; font-style:normal; font-weight:normal; line-height:17px; text-decoration:none;" target="_blank">Sebuah kiriman dibagikan oleh Himpunan Mahasiswa Sistem Informasi UNSIKA (@himsika)</a></p></div></blockquote>`,
  },
];

export default function SocialFeed() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<"linkedin" | "instagram">(
    "linkedin"
  );
  const [dynamicLinkedIn, setDynamicLinkedIn] = useState(linkedInPosts);
  const [dynamicInstagram, setDynamicInstagram] = useState(instagramPosts);
  const [loadingStates, setLoadingStates] = useState<Record<string, boolean>>({});
  const [igScriptBlocked, setIgScriptBlocked] = useState(false);

  // Fetch from Supabase; fall back to hardcoded data if empty or error
  useEffect(() => {
    getSocialPosts()
      .then((posts) => {
        if (posts.length === 0) return; // keep fallback
        const li = posts
          .filter((p) => p.platform === 'linkedin')
          .map((post) => ({
            id: post.id!,
            label: post.label,
            embedId: post.embed_url.match(/ugcPost:(\d+)/)?.[1] || post.id!,
            url: post.embed_url,
          }));
        const ig = posts
          .filter((p) => p.platform === 'instagram')
          .map((post) => ({
            id: post.id!,
            label: post.label,
            permalink: post.embed_url,
            embedHtml: `<blockquote class="instagram-media" data-instgrm-permalink="${post.embed_url}?utm_source=ig_embed&amp;utm_campaign=loading" data-instgrm-version="14" style="background:#FFF; border:0; border-radius:8px; box-shadow:0 0 1px 0 rgba(0,0,0,0.5),0 1px 10px 0 rgba(0,0,0,0.15); margin:1px; max-width:540px; min-width:326px; padding:0; width:100%;"><div style="padding:16px; text-align:center;"><a href="${post.embed_url}?utm_source=ig_embed&amp;utm_campaign=loading" target="_blank" style="text-decoration:none; color:#c9c8cd; font-family:Arial,sans-serif; font-size:14px;">Loading Instagram Post...</a></div></blockquote>`,
          }));
        if (li.length > 0) setDynamicLinkedIn(li);
        if (ig.length > 0) setDynamicInstagram(ig);
      })
      .catch(() => {
        // silently keep fallback data
      });
  }, []);

  // Reset loading states when dynamicLinkedIn changes
  useEffect(() => {
    setLoadingStates(
      dynamicLinkedIn.reduce((acc, p) => ({ ...acc, [p.id]: true }), {})
    );
  }, [dynamicLinkedIn]);

  // Monitor if Instagram script fails to load (e.g. blocked by adblocker)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!window.instgrm) {
        setIgScriptBlocked(true);
      }
    }, 3500);
    return () => clearTimeout(timer);
  }, []);

  // LinkedIn carousel
  const [liActiveIndex, setLiActiveIndex] = useState(1);
  const [liEmblaRef, liEmblaApi] = useEmblaCarousel({
    loop: true,
    align: "center",
    containScroll: false,
    startIndex: 1,
  });

  // Instagram carousel
  const [igActiveIndex, setIgActiveIndex] = useState(1);
  const [igEmblaRef, igEmblaApi] = useEmblaCarousel({
    loop: true,
    align: "center",
    containScroll: false,
    startIndex: 1,
  });

  const handleIframeLoad = (id: string) => {
    setLoadingStates((prev) => ({ ...prev, [id]: false }));
  };

  // LinkedIn carousel tracking
  const onLiSelect = useCallback(() => {
    if (!liEmblaApi) return;
    setLiActiveIndex(liEmblaApi.selectedScrollSnap());
  }, [liEmblaApi]);

  useEffect(() => {
    if (!liEmblaApi) return;
    onLiSelect();
    liEmblaApi.on("select", onLiSelect);
    return () => {
      liEmblaApi.off("select", onLiSelect);
    };
  }, [liEmblaApi, onLiSelect]);

  // Instagram carousel tracking
  const onIgSelect = useCallback(() => {
    if (!igEmblaApi) return;
    setIgActiveIndex(igEmblaApi.selectedScrollSnap());
  }, [igEmblaApi]);

  useEffect(() => {
    if (!igEmblaApi) return;
    onIgSelect();
    igEmblaApi.on("select", onIgSelect);
    return () => {
      igEmblaApi.off("select", onIgSelect);
    };
  }, [igEmblaApi, onIgSelect]);

  // Error Suppression for navigator.getInstalledRelatedApps() in cross-origin iframes
  useEffect(() => {
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      if (
        event.reason &&
        (event.reason.message?.includes("getInstalledRelatedApps") ||
          event.reason.toString().includes("getInstalledRelatedApps") ||
          event.reason.name === "InvalidStateError")
      ) {
        event.preventDefault();
      }
    };

    const handleError = (event: ErrorEvent) => {
      if (
        event.message?.includes("getInstalledRelatedApps") ||
        event.error?.message?.includes("getInstalledRelatedApps")
      ) {
        event.preventDefault();
      }
    };

    window.addEventListener("unhandledrejection", handleUnhandledRejection);
    window.addEventListener("error", handleError);

    return () => {
      window.removeEventListener(
        "unhandledrejection",
        handleUnhandledRejection
      );
      window.removeEventListener("error", handleError);
    };
  }, []);

  // Pre-load Instagram embed script
  useEffect(() => {
    const loadIGScript = () => {
      const processIG = () => {
        if (window.instgrm) {
          window.instgrm.Embeds.process();
        }
      };

      if (!window.instgrm) {
        const existingScript = document.querySelector(
          'script[src*="instagram.com/embed.js"]'
        );
        if (!existingScript) {
          const script = document.createElement("script");
          script.async = true;
          script.src = "https://www.instagram.com/embed.js";
          document.body.appendChild(script);
          script.onload = () => {
            setTimeout(processIG, 100);
          };
        } else {
          const checkExist = setInterval(() => {
            if (window.instgrm) {
              processIG();
              clearInterval(checkExist);
            }
          }, 100);
          setTimeout(() => clearInterval(checkExist), 5000);
        }
      } else {
        processIG();
      }
    };

    loadIGScript();

    const fallbackTimer = setTimeout(() => {
      if (window.instgrm) {
        window.instgrm.Embeds.process();
      }
    }, 1500);

    return () => clearTimeout(fallbackTimer);
  }, []);

  // Process Instagram embeds whenever the Instagram tab is selected
  useEffect(() => {
    if (activeTab === "instagram") {
      const processIG = () => {
        if (window.instgrm) {
          window.instgrm.Embeds.process();
        }
      };

      // Run multiple times with delay to account for React lifecycle rendering
      processIG();
      const timer1 = setTimeout(processIG, 50);
      const timer2 = setTimeout(processIG, 250);
      const timer3 = setTimeout(processIG, 750);
      const timer4 = setTimeout(processIG, 1500);

      return () => {
        clearTimeout(timer1);
        clearTimeout(timer2);
        clearTimeout(timer3);
        clearTimeout(timer4);
      };
    }
  }, [activeTab]);

  return (
    <section
      id="social-feed"
      className="py-24 bg-background relative z-10 overflow-hidden text-left border-t border-border/30"
    >
      {/* Background glow orbs */}
      <div
        className="absolute top-1/4 right-[10%] w-[300px] h-[300px] rounded-full opacity-[0.03] dark:opacity-[0.05] blur-[100px] pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, hsl(215 100% 55%) 0%, transparent 70%)",
        }}
      />
      <div
        className="absolute bottom-1/4 left-[10%] w-[300px] h-[300px] rounded-full opacity-[0.03] dark:opacity-[0.05] blur-[100px] pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, hsl(196 100% 47%) 0%, transparent 70%)",
        }}
      />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl relative z-10">
        {/* Header */}
        <AnimatedSection>
          <div className="text-center mb-12 relative">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold mb-4 border"
              style={{
                background: "hsl(215 100% 55% / 0.08)",
                borderColor: "hsl(215 100% 55% / 0.25)",
                color: "hsl(215 100% 50%)",
              }}
            >
              <Sparkles size={13} className="text-sky-500 animate-pulse" />
              {t("Recent Activity")}
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
              {t("Social Feed")}
            </h2>
            <p className="text-muted-foreground mt-3 text-sm max-w-lg mx-auto">
              {t("Social Feed Subtitle")}
            </p>

            {/* Coura mascot */}
            <motion.img
              src="/Coura - Peace.webp"
              alt="Coura mascot celebrating"
              className="absolute -right-2 sm:right-4 lg:right-16 -top-4 w-16 sm:w-20 h-auto drop-shadow-md select-none hidden md:block pointer-events-none"
              animate={{ y: [0, -6, 0], rotate: [0, 4, 0] }}
              transition={{
                duration: 4.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              draggable={false}
            />
          </div>
        </AnimatedSection>

        {/* Tab Switcher with animated pill */}
        <AnimatedSection delay={0.05}>
          <div className="flex justify-center mb-10">
            <div className="relative flex items-center gap-1.5 bg-secondary/50 border border-border/50 p-1.5 rounded-2xl backdrop-blur-sm">
              <button
                onClick={() => setActiveTab("linkedin")}
                className={`relative flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-colors duration-300 ${
                  activeTab === "linkedin"
                    ? "text-white"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {activeTab === "linkedin" && (
                  <motion.div
                    layoutId="socialActiveTabPill"
                    className="absolute inset-0 rounded-xl bg-blue-600 shadow-md shadow-blue-500/20 z-0"
                    transition={{ type: "spring", stiffness: 400, damping: 35 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-2">
                  <Linkedin size={14} />
                  {t("LinkedIn Updates")}
                </span>
              </button>

              <button
                onClick={() => setActiveTab("instagram")}
                className={`relative flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-colors duration-300 ${
                  activeTab === "instagram"
                    ? "text-white"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {activeTab === "instagram" && (
                  <motion.div
                    layoutId="socialActiveTabPill"
                    className="absolute inset-0 rounded-xl z-0"
                    style={{
                      background: "linear-gradient(135deg, #833ab4, #fd1d1d, #fcb045)",
                      boxShadow: "0 4px 12px rgba(253, 29, 29, 0.2)",
                    }}
                    transition={{ type: "spring", stiffness: 400, damping: 35 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-2">
                  <Instagram size={14} />
                  {t("Instagram Posts")}
                </span>
              </button>
            </div>
          </div>
        </AnimatedSection>

        {/* Feed Panels */}
        <div className="min-h-[450px] relative w-full">
          <AnimatePresence mode="wait">
            {/* ═══ LinkedIn Carousel ═══ */}
            {activeTab === "linkedin" && (
              <motion.div
                key="linkedin"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35 }}
                className="space-y-6"
              >
                <div className="relative group/social">
                  <div ref={liEmblaRef} className="overflow-hidden">
                    <div className="flex gap-5">
                      {dynamicLinkedIn.map((post, i) => {
                        const isActive = liActiveIndex === i;
                        return (
                          <div
                            key={post.id}
                            className="flex-[0_0_88%] sm:flex-[0_0_45%] lg:flex-[0_0_30%] min-w-0"
                          >
                            <motion.div
                              animate={{
                                scale: isActive ? 1 : 0.95,
                                opacity: isActive ? 1 : 0.6,
                              }}
                              transition={{ duration: 0.3, ease: "easeOut" }}
                              className="relative rounded-2xl border border-border/60 bg-card overflow-hidden shadow-sm flex flex-col h-full w-full transition-all duration-300 hover:border-blue-500/30"
                            >
                              {/* Profile redirect overlay */}
                              <a
                                href="https://www.linkedin.com/in/rakha05"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="absolute inset-0 z-30 cursor-pointer"
                                aria-label="Visit LinkedIn Profile"
                              />
                              {/* Header */}
                              <div className="px-4 py-3 h-12 border-b border-border/50 bg-secondary/20 flex items-center gap-2.5 text-xs font-semibold text-muted-foreground shrink-0 z-10">
                                <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center">
                                  <Linkedin
                                    size={12}
                                    className="text-white"
                                  />
                                </div>
                                <span>{post.label}</span>
                                <div className="ml-auto flex items-center gap-1 font-normal text-[10px] text-slate-400 font-mono">
                                  <Calendar size={10} />
                                  <span>
                                    ugcPost:{post.embedId.slice(0, 10)}...
                                  </span>
                                </div>
                              </div>

                              {/* Iframe */}
                              <div className="flex-1 w-full relative bg-slate-50/50 dark:bg-slate-900/10">
                                {loadingStates[post.id] && (
                                  <div className="absolute inset-0 p-5 flex flex-col gap-4 bg-card">
                                    <div className="flex items-center gap-3">
                                      <Skeleton className="w-10 h-10 rounded-full shrink-0" />
                                      <div className="flex-1 space-y-2">
                                        <Skeleton className="h-3.5 w-32 rounded" />
                                        <Skeleton className="h-2.5 w-24 rounded" />
                                      </div>
                                    </div>
                                    <div className="space-y-2">
                                      <Skeleton className="h-3 w-full rounded" />
                                      <Skeleton className="h-3 w-5/6 rounded" />
                                    </div>
                                    <Skeleton className="flex-1 w-full rounded-xl" />
                                  </div>
                                )}
                                <iframe
                                  src={post.url}
                                  height="400"
                                  width="100%"
                                  frameBorder="0"
                                  allowFullScreen={true}
                                  title={post.label}
                                  onLoad={() => handleIframeLoad(post.id)}
                                  className={`w-full transition-opacity duration-500 ${
                                    loadingStates[post.id]
                                      ? "opacity-0"
                                      : "opacity-100"
                                  }`}
                                />
                              </div>
                            </motion.div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Nav Buttons */}
                  <button
                    onClick={() => liEmblaApi?.scrollPrev()}
                    className="absolute -left-2 sm:-left-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-card border border-border shadow-lg text-foreground flex items-center justify-center hover:bg-blue-500 hover:text-white hover:border-blue-500 transition-all duration-300 opacity-80 sm:opacity-0 sm:group-hover/social:opacity-100 hover:scale-110"
                    aria-label="Previous post"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    onClick={() => liEmblaApi?.scrollNext()}
                    className="absolute -right-2 sm:-right-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-card border border-border shadow-lg text-foreground flex items-center justify-center hover:bg-blue-500 hover:text-white hover:border-blue-500 transition-all duration-300 opacity-80 sm:opacity-0 sm:group-hover/social:opacity-100 hover:scale-110"
                    aria-label="Next post"
                  >
                    <ChevronRight size={18} />
                  </button>

                  {/* Fade edges */}
                  <div className="absolute top-0 left-0 bottom-0 w-6 bg-gradient-to-r from-background to-transparent pointer-events-none z-10" />
                  <div className="absolute top-0 right-0 bottom-0 w-6 bg-gradient-to-l from-background to-transparent pointer-events-none z-10" />
                </div>

                {/* Dots */}
                <div className="flex items-center justify-center gap-2">
                  {dynamicLinkedIn.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => liEmblaApi?.scrollTo(i)}
                      className={`carousel-dot ${liActiveIndex === i ? "active" : ""}`}
                      aria-label={`Go to LinkedIn post ${i + 1}`}
                    />
                  ))}
                </div>

                {/* Follow CTA */}
                <div className="flex justify-center">
                  <a
                    href="https://www.linkedin.com/in/rakha05"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative flex items-center justify-center gap-2 py-3 px-6 rounded-full overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-500/10 bg-card border border-border hover:border-blue-500/50"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-blue-500/0 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    <Linkedin
                      size={14}
                      className="text-blue-500 group-hover:text-blue-600 transition-colors"
                    />
                    <span className="tracking-widest uppercase text-[10px] font-bold font-mono text-muted-foreground group-hover:text-blue-500 transition-colors duration-300">
                      Follow on LinkedIn
                    </span>
                    <ExternalLink
                      size={11}
                      className="text-muted-foreground group-hover:text-blue-500 transition-colors"
                    />
                  </a>
                </div>
              </motion.div>
            )}

            {/* ═══ Instagram Carousel ═══ */}
            {activeTab === "instagram" && (
              <motion.div
                key="instagram"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35 }}
                className="space-y-6"
              >
                <div className="relative group/social">
                  <div ref={igEmblaRef} className="overflow-hidden">
                    <div className="flex gap-5">
                      {dynamicInstagram.map((post, i) => {
                        const isActive = igActiveIndex === i;
                        return (
                          <div
                            key={post.id}
                            className="flex-[0_0_88%] sm:flex-[0_0_45%] lg:flex-[0_0_30%] min-w-0"
                          >
                            <motion.div
                              animate={{
                                scale: isActive ? 1 : 0.95,
                                opacity: isActive ? 1 : 0.6,
                              }}
                              transition={{ duration: 0.3, ease: "easeOut" }}
                              className="relative rounded-2xl border border-border/60 bg-card overflow-hidden shadow-sm flex flex-col h-full w-full transition-all duration-300 hover:border-pink-500/30"
                            >
                              {/* Profile redirect overlay */}
                              <a
                                href="https://www.instagram.com/couraa0"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="absolute inset-0 z-30 cursor-pointer"
                                aria-label="Visit Instagram Profile"
                              />
                              {/* Header */}
                              <div className="px-4 py-3 h-12 border-b border-border/50 bg-secondary/20 flex items-center gap-2.5 text-xs font-semibold text-muted-foreground shrink-0 z-10">
                                <div
                                  className="w-6 h-6 rounded-full flex items-center justify-center"
                                  style={{
                                    background:
                                      "linear-gradient(135deg, #833ab4, #fd1d1d, #fcb045)",
                                  }}
                                >
                                  <Instagram
                                    size={12}
                                    className="text-white"
                                  />
                                </div>
                                <span>{post.label}</span>
                              </div>

                              {/* Instagram Embed or Fallback */}
                              <div className="flex-1 w-full p-4 flex justify-center items-start bg-slate-50/50 dark:bg-slate-900/10 min-h-[350px] relative">
                                {igScriptBlocked ? (
                                  /* Beautiful Mock Instagram Post */
                                  <div className="w-full flex flex-col bg-white dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-white/5 overflow-hidden p-3 shadow-inner">
                                    {/* Header */}
                                    <div className="flex items-center gap-2 mb-3">
                                      <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 p-[1.5px]">
                                        <div className="w-full h-full rounded-full bg-white dark:bg-slate-950 p-[1px]">
                                          <img 
                                            src="/Coura - Peace.webp" 
                                            alt="Coura"
                                            className="w-full h-full rounded-full object-cover" 
                                            onError={(e) => { e.currentTarget.src = "/Coura - Peace.webp" }}
                                          />
                                        </div>
                                      </div>
                                      <div className="flex flex-col text-left">
                                        <span className="text-[10px] font-bold text-foreground">couraa0</span>
                                        <span className="text-[8px] text-muted-foreground">Instagram Post</span>
                                      </div>
                                    </div>

                                    {/* Post Body (Gradient & Mascot Icon) */}
                                    <div className="w-full aspect-[4/3] rounded-xl bg-gradient-to-br from-pink-500/10 via-purple-600/10 to-indigo-500/10 flex items-center justify-center border border-slate-100 dark:border-white/5 relative group/ig-mock">
                                      <Instagram size={36} className="text-pink-500/30 group-hover/ig-mock:scale-110 transition-transform duration-300" />
                                      <span className="absolute bottom-2 right-2 text-[9px] font-mono text-muted-foreground/80 bg-background/60 backdrop-blur-md px-1.5 py-0.5 rounded">
                                        Click to view
                                      </span>
                                    </div>

                                    {/* Actions mockup */}
                                    <div className="flex items-center gap-3 my-2.5 text-muted-foreground">
                                      <span className="text-[10px] flex items-center gap-0.5">❤️ Like</span>
                                      <span className="text-[10px] flex items-center gap-0.5">💬 Comment</span>
                                    </div>

                                    {/* Text */}
                                    <p className="text-[10px] text-muted-foreground text-left line-clamp-2 leading-relaxed">
                                      Check out my latest post and updates on Instagram! Click this card to open in a new tab.
                                    </p>
                                  </div>
                                ) : (
                                  <div
                                    className="w-full flex justify-center"
                                    dangerouslySetInnerHTML={{
                                      __html: post.embedHtml,
                                    }}
                                  />
                                )}
                              </div>
                            </motion.div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Nav Buttons */}
                  <button
                    onClick={() => igEmblaApi?.scrollPrev()}
                    className="absolute -left-2 sm:-left-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-card border border-border shadow-lg text-foreground flex items-center justify-center hover:bg-pink-500 hover:text-white hover:border-pink-500 transition-all duration-300 opacity-80 sm:opacity-0 sm:group-hover/social:opacity-100 hover:scale-110"
                    aria-label="Previous post"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    onClick={() => igEmblaApi?.scrollNext()}
                    className="absolute -right-2 sm:-right-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-card border border-border shadow-lg text-foreground flex items-center justify-center hover:bg-pink-500 hover:text-white hover:border-pink-500 transition-all duration-300 opacity-80 sm:opacity-0 sm:group-hover/social:opacity-100 hover:scale-110"
                    aria-label="Next post"
                  >
                    <ChevronRight size={18} />
                  </button>

                  {/* Fade edges */}
                  <div className="absolute top-0 left-0 bottom-0 w-6 bg-gradient-to-r from-background to-transparent pointer-events-none z-10" />
                  <div className="absolute top-0 right-0 bottom-0 w-6 bg-gradient-to-l from-background to-transparent pointer-events-none z-10" />
                </div>

                {/* Dots */}
                <div className="flex items-center justify-center gap-2">
                  {dynamicInstagram.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => igEmblaApi?.scrollTo(i)}
                      className={`carousel-dot ${igActiveIndex === i ? "active" : ""}`}
                      aria-label={`Go to Instagram post ${i + 1}`}
                    />
                  ))}
                </div>

                {/* Follow CTA */}
                <div className="flex justify-center">
                  <a
                    href="https://www.instagram.com/couraa0"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative flex items-center justify-center gap-2 py-3 px-6 rounded-full overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-pink-500/10 bg-card border border-border hover:border-pink-500/50"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-pink-500/5 via-pink-500/0 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    <Instagram
                      size={14}
                      className="text-pink-500 group-hover:text-pink-600 transition-colors"
                    />
                    <span className="tracking-widest uppercase text-[10px] font-bold font-mono text-muted-foreground group-hover:text-pink-500 transition-colors duration-300">
                      Follow on Instagram
                    </span>
                    <ExternalLink
                      size={11}
                      className="text-muted-foreground group-hover:text-pink-500 transition-colors"
                    />
                  </a>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
