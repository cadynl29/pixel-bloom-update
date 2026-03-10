import { cn } from "@/lib/utils";

interface LazyImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  className?: string;
  placeholderColor?: string;
}

export default function LazyImage({ 
  src, 
  alt, 
  className, 
  placeholderColor,
  ...props 
}: LazyImageProps) {
  return (
    <img
      src={src}
      alt={alt}
      loading="eager"
      decoding="async"
      className={cn("w-full h-full object-cover", className)}
      {...props}
    />
  );
}
