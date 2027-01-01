import { FaBehance, FaFacebookF, FaGlobe, FaInstagram, FaLinkedinIn, FaPinterestP, FaThreads, FaWhatsapp, FaXTwitter, FaYoutube } from "react-icons/fa6";

/** The icon comes from the link's own address, so it is right whatever name is typed in the admin. */
const ICONS = [
  [/instagram\.com/, FaInstagram], [/facebook\.com|fb\.com/, FaFacebookF], [/linkedin\.com/, FaLinkedinIn], [/youtube\.com|youtu\.be/, FaYoutube],
  [/\/\/(www\.)?(x|twitter)\.com/, FaXTwitter], [/threads\.(net|com)/, FaThreads], [/pinterest\./, FaPinterestP], [/behance\.net/, FaBehance], [/wa\.me|whatsapp\.com/, FaWhatsapp],
] as const;

const TONE = ["#ef4a40", "#33a6a2", "#fec951", "#f58342", "#3fbfae"];

/** Social profiles as hexagons in the logo's colours. Links are edited in Admin → Contact & social. */
export function SocialIcons({ links }: { links: { id: string; platform: string; url: string }[] }) {
  if (!links.length) return null;
  return (
    <ul className="mt-7 flex flex-wrap gap-3 max-md:justify-center" aria-label="Social media">
      {links.map((l, i) => {
        const Icon = ICONS.find(([re]) => re.test(l.url.toLowerCase()))?.[1] ?? FaGlobe;
        return (
          <li key={l.id}>
            <a href={l.url} target="_blank" rel="noopener noreferrer" aria-label={l.platform} title={l.platform} className="hex grid h-[56px] w-[49px] place-items-center text-ink transition-transform duration-300 hover:-translate-y-1 hover:scale-105" style={{ background: TONE[i % TONE.length] }}>
              <Icon className="size-[22px]" aria-hidden />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
