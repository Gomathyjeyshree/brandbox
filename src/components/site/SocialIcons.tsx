import { FaBehance, FaFacebookF, FaGlobe, FaInstagram, FaLinkedinIn, FaPinterestP, FaThreads, FaWhatsapp, FaXTwitter, FaYoutube } from "react-icons/fa6";

/** The icon and the network's own colour come from the link's address, so they are right whatever name is typed in the admin. */
const NETWORKS = [
  [/instagram\.com/, FaInstagram, "radial-gradient(circle at 30% 107%, #fdf497 0 5%, #fd5949 45%, #d6249f 60%, #285aeb 90%)"],
  [/facebook\.com|fb\.com/, FaFacebookF, "#1877f2"],
  [/linkedin\.com/, FaLinkedinIn, "#0a66c2"],
  [/youtube\.com|youtu\.be/, FaYoutube, "#ff0000"],
  [/\/\/(www\.)?(x|twitter)\.com/, FaXTwitter, "#000000"],
  [/threads\.(net|com)/, FaThreads, "#000000"],
  [/pinterest\./, FaPinterestP, "#e60023"],
  [/behance\.net/, FaBehance, "#1769ff"],
  [/wa\.me|whatsapp\.com/, FaWhatsapp, "#25d366"],
] as const;

/** Social profiles as hexagons in each network's own colours. Links are edited in Admin → Contact & social. */
export function SocialIcons({ links }: { links: { id: string; platform: string; url: string }[] }) {
  if (!links.length) return null;
  return (
    <ul className="mt-6 flex flex-wrap gap-2.5" aria-label="Social media">
      {links.map((l) => {
        const [, Icon, color] = NETWORKS.find(([re]) => re.test(l.url.toLowerCase())) ?? [null, FaGlobe, "#33a6a2"];
        return (
          <li key={l.id}>
            <a href={l.url} target="_blank" rel="noopener noreferrer" aria-label={l.platform} title={l.platform} className="hex grid h-[56px] w-[49px] place-items-center text-[#fff] transition-transform duration-300 hover:-translate-y-1 hover:scale-105" style={{ background: color }}>
              <Icon className="size-[22px]" aria-hidden />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
