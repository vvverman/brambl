import { useToast } from "@/components/ui/use-toast";
import { useState } from "react";

export interface Attachment {
  file: File;
  url: string; // S3 URL после загрузки
  preview: string; // blob URL для превью
  isLoading: boolean;
}

export default function useMediaUpload() {
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();

  const uploadFile = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("http://localhost:8080/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error || "Upload failed");
      }

      const data = await response.json();
      return data.url;
    } catch (error) {
      throw new Error(error instanceof Error ? error.message : "Upload failed");
    }
  };

  const addAttachments = async (files: File[]) => {
    setIsUploading(true);
    
    for (const file of files) {
      const preview = URL.createObjectURL(file);
      
      setAttachments((prev) => [
        ...prev,
        {
          file,
          url: "",
          preview,
          isLoading: true,
        },
      ]);

      try {
        const s3Url = await uploadFile(file);
        
        setAttachments((prev) =>
          prev.map((att) =>
            att.file === file
              ? { ...att, url: s3Url, isLoading: false }
              : att
          )
        );
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        console.error("Upload error:", errorMessage);
        toast({
          title: "Upload failed",
          description: errorMessage,
          variant: "destructive",
        });
        
        setAttachments((prev) =>
          prev.filter((att) => att.file !== file)
        );
      }
    }
    
    setIsUploading(false);
  };

  const removeAttachment = (file: File) => {
    setAttachments((prev) =>
      prev.filter((att) => att.file !== file)
    );
  };

  return {
    attachments,
    addAttachments,
    removeAttachment,
    isUploading,
  };
}
