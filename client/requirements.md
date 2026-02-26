## Packages
framer-motion | Smooth page transitions and soft micro-interactions for a premium feel
date-fns | Date and time manipulation (getting current month/year, formatting)
lucide-react | Elegant, minimal icons

## Notes
- Expects `Playfair Display` and `Inter` fonts (imported in CSS).
- Uses standard REST endpoints defined in `@shared/routes`.
- File upload expects `POST /api/upload` with a `multipart/form-data` body containing a `file` field.
- The `EntryResponse` includes nested `trips` and `answers` objects.
