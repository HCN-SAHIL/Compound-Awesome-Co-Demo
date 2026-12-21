import Image from 'next/image';

interface FullFrameImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  sizes?: string;
  className?: string;
}

/**
 * Displays the complete, uncropped image (`object-contain`) over a soft blurred
 * ambient fill of the same photo so frames look full on every screen size.
 */
export function FullFrameImage({
  src,
  alt,
  width = 800,
  height = 600,
  sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw',
  className = '',
}: FullFrameImageProps) {
  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0D0F18]">
      <Image
        src={src}
        alt=""
        aria-hidden="true"
        width={width}
        height={height}
        sizes={sizes}
        className="absolute inset-0 w-full h-full object-cover scale-110 blur-md opacity-45 pointer-events-none select-none"
      />
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        sizes={sizes}
        className={`relative z-10 w-full h-full object-contain ${className}`}
      />
    </div>
  );
}
