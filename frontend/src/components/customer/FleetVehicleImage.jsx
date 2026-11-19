import { useState } from 'react'
import { CarFront } from 'lucide-react'

export default function FleetVehicleImage({ src, alt, imageClassName = '' }) {
  const [failedSrc, setFailedSrc] = useState(null)
  const hasImage = typeof src === 'string' && src.trim() !== '' && failedSrc !== src

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#0B0C0E]">
      {hasImage ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={() => setFailedSrc(src)}
          className={`h-full w-full object-cover transition duration-500 hover:scale-105 ${imageClassName}`}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-[#636773]">
          <CarFront size={28} className="opacity-40" />
          <span className="text-[10px] font-mono uppercase tracking-wider">Foto belum tersedia</span>
        </div>
      )}
    </div>
  )
}
