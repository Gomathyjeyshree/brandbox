import Image, { type ImageProps } from "next/image";

/**
 * next/image for every image URL the CMS can hold: seeded /public files and Cloudinary are optimised;
 * locally uploaded /media files are served as-is by their route handler.
 */
export function Media(props: ImageProps & { src: string }) {
  const local = props.src.startsWith("/media/");
  return <Image {...props} alt={props.alt} unoptimized={local || props.unoptimized} quality={props.quality ?? 80} />;
}

export const isVideo = (url: string) => /\.(mp4|webm)(\?|$)/i.test(url) || url.includes("/video/upload/");
