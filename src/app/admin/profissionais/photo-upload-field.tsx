
"use client";

import { useEffect, useState } from "react";

type PhotoUploadFieldProps = {
  currentPhotoUrl?: string | null;
};

export default function PhotoUploadField({
  currentPhotoUrl,
}: PhotoUploadFieldProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile]);

  function handleFileChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0] ?? null;
    setSelectedFile(file);
  }

  const displayedPhoto = previewUrl || currentPhotoUrl;

  return (
    <div className="professional-field professional-field-full">
      <label htmlFor="photo">Foto do profissional</label>

      <input
        id="photo"
        name="photo"
        type="file"
        accept="image/jpeg,image/png"
        onChange={handleFileChange}
      />

      <small>
        Formatos aceitos: JPG, JPEG e PNG. Tamanho máximo: 5 MB.
      </small>

      {displayedPhoto && (
        <div style={{ marginTop: "12px" }}>
          <img
            src={displayedPhoto}
            alt="Prévia da foto do profissional"
            style={{
              width: "120px",
              height: "120px",
              objectFit: "cover",
              borderRadius: "12px",
              border: "1px solid #d1d5db",
            }}
          />
        </div>
      )}

      {currentPhotoUrl && !selectedFile && (
        <small>
          A foto atual será mantida se você não selecionar outra imagem.
        </small>
      )}
    </div>
  );
}
