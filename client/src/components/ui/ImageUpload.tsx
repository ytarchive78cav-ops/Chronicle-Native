import { useState, useRef } from "react";
import { UploadCloud, Image as ImageIcon, Loader2 } from "lucide-react";
import { useUploadImage } from "@/hooks/use-entries";

interface ImageUploadProps {
  value?: string | null;
  onChange: (url: string) => void;
  label?: string;
  className?: string;
}

export function ImageUpload({ value, onChange, label = "Upload Photo", className = "" }: ImageUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { mutate: upload, isPending } = useUploadImage();

  const handleFile = (file?: File) => {
    if (!file) return;
    upload(file, {
      onSuccess: (data) => {
        onChange(data.url);
      }
    });
  };

  return (
    <div className={`w-full ${className}`}>
      <input
        type="file"
        ref={inputRef}
        className="hidden"
        accept="image/*"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      
      {value ? (
        <div className="relative group overflow-hidden rounded-xl museum-shadow aspect-[4/3] md:aspect-[16/9] w-full bg-secondary">
          <img 
            src={value} 
            alt="Uploaded memory" 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
            <button
              onClick={() => inputRef.current?.click()}
              className="px-6 py-3 bg-white/10 backdrop-blur-md border border-white/20 text-white rounded-full font-medium tracking-wide hover:bg-white/20 transition-all"
            >
              Change Photo
            </button>
          </div>
        </div>
      ) : (
        <div 
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
          className={`
            w-full aspect-[4/3] md:aspect-[16/9] flex flex-col items-center justify-center gap-4
            border-2 border-dashed rounded-xl cursor-pointer transition-all duration-300
            ${isDragging ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50 hover:bg-secondary/50'}
            ${isPending ? 'opacity-50 pointer-events-none' : ''}
          `}
        >
          {isPending ? (
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          ) : (
            <>
              <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center text-muted-foreground">
                <ImageIcon className="w-8 h-8" />
              </div>
              <div className="text-center">
                <p className="text-foreground font-medium">{label}</p>
                <p className="text-sm text-muted-foreground mt-1">Drag and drop or click to browse</p>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
