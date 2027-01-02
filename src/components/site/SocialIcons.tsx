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

/** Always shown; each becomes a link once its address is filled in. */
const EXPECTED = [["LinkedIn", "https://www.linkedin.com/"], ["YouTube", "https://www.youtube.com/"]] as const;

const networkOf = (url: string) => NETWORKS.find(([re]) => re.test(url.toLowerCase()));

/** Social profiles as small hexagons in each network's own colours. Links are edited in Admin → Contact & social. */
export function SocialIcons({ links }: { links: { id: string; platform: string; url: string }[] }) {
  const missing = EXPECTED.filter(([, home]) => !links.some((l) => networkOf(l.url) === networkOf(home)));
  const all = [...links.map((l) => ({ ...l, link: true })), ...missing.map(([platform, url]) => ({ id: platform, platform, url, link: false }))];
  return (
    <ul className="mt-6 flex flex-wrap justify-center gap-2" aria-label="Social media">
      {all.map((l) => {
        const [, Icon, color] = networkOf(l.url) ?? [null, FaGlobe, "#33a6a2"];
        const look = "hex grid h-[40px] w-[35px] place-items-center text-[#fff]";
        const icon = <Icon className="size-[15px]" aria-hidden />;
        return (
          <li key={l.id}>
            {l.link
              ? <a href={l.url} target="_blank" rel="noopener noreferrer" aria-label={l.platform} title={l.platform} className={`${look} transition-transform duration-300 hover:-translate-y-1 hover:scale-110`} style={{ background: color }}>{icon}</a>
              : <span role="img" aria-label={l.platform} title={l.platform} className={look} style={{ background: color }}>{icon}</span>}
          </li>
        );
      })}
    </ul>
  );
}
