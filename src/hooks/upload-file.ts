import { API_ENDPOINTS, API_ROUTES, rootApiService } from "@/services";
import { tokenCache } from "@/utils";
import { useState } from "react";

export interface UploadFileResponse {
  fileName: string;
  fileUrl: string;
  storage: string;
  checksum?: string;
}

export interface UploadSingleS3Response {
  fileName: string;
  fileUrl: string;
  urlResize?: string;
  mobileFileUrl?: string;
  mobileFileName?: string;
  isHD: boolean;
  checksum?: string;
}

export interface DownloadImagesAsZipDto {
  imageUrls: string[];
  fileTitle: string;
}

export type UploadFileType = "image" | "document" | "audio" | "all";

const getUploadEndpoint = (type: UploadFileType): string => {
  switch (type) {
    case "document":
      return API_ENDPOINTS.UPLOAD_FILE.DOCUMENT;
    case "image":
      return API_ENDPOINTS.UPLOAD_FILE.IMAGE;
    case "audio":
      return API_ENDPOINTS.UPLOAD_FILE.AUDIO;
    default:
      return API_ENDPOINTS.UPLOAD_FILE.SINGLE;
  }
};

export const useUploadFile = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  const uploadFile = async (
    file: File,
    type: UploadFileType = "image",
    onProgress?: (percent: number) => void,
  ): Promise<UploadFileResponse | null> => {
    setIsLoading(true);
    setProgress(0);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await rootApiService.postWithProgress<UploadFileResponse>(
        getUploadEndpoint(type),
        formData,
        (percent) => {
          setProgress(percent);
          onProgress?.(percent);
        },
      );
      setProgress(100);
      return response;
    } finally {
      setIsLoading(false);
    }
  };

  const uploadFiles = async (files: File[]): Promise<UploadFileResponse[]> => {
    if (files.length === 0) return [];

    setIsLoading(true);
    try {
      const formData = new FormData();
      files.forEach((file) => formData.append("files", file));

      const response = await rootApiService.post<UploadFileResponse[]>(
        API_ENDPOINTS.UPLOAD_FILE.BULK_IMAGES,
        formData,
      );
      return response;
    } finally {
      setIsLoading(false);
    }
  };

  const uploadS3 = async (file: File, folder?: string): Promise<UploadFileResponse | null> => {
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      if (folder) {
        formData.append("folder", folder);
      }

      const response = await rootApiService.post<UploadFileResponse>(
        API_ENDPOINTS.UPLOAD_FILE.S3,
        formData,
      );
      return response;
    } finally {
      setIsLoading(false);
    }
  };

  const uploadSingleS3 = async (
    file: File,
    isHD = false,
  ): Promise<UploadSingleS3Response | null> => {
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("isHD", String(isHD));

      const response = await rootApiService.post<UploadSingleS3Response>(
        API_ENDPOINTS.UPLOAD_FILE.S3_SINGLE,
        formData,
      );
      return response;
    } finally {
      setIsLoading(false);
    }
  };

  const uploadMultiS3 = async (files: File[]): Promise<UploadSingleS3Response[]> => {
    if (files.length === 0) return [];

    setIsLoading(true);
    try {
      const formData = new FormData();
      files.forEach((file) => formData.append("files", file));

      const response = await rootApiService.post<UploadSingleS3Response[]>(
        API_ENDPOINTS.UPLOAD_FILE.S3_MULTI,
        formData,
      );
      return response;
    } finally {
      setIsLoading(false);
    }
  };

  const downloadImagesZip = async (payload: DownloadImagesAsZipDto): Promise<void> => {
    setIsLoading(true);
    try {
      const token = tokenCache.getAccessToken();
      const response = await fetch(
        `${API_ROUTES.BASE_URL}${API_ENDPOINTS.UPLOAD_FILE.DOWNLOAD_ZIP}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: token ? `Bearer ${token}` : "",
          },
          body: JSON.stringify(payload),
        },
      );

      if (!response.ok) {
        throw new Error(`Download zip failed: ${response.statusText}`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;

      const disposition = response.headers.get("content-disposition");
      let filename = `${payload.fileTitle || "images"}.zip`;
      if (disposition && disposition.indexOf("attachment") !== -1) {
        const filenameRegex = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/;
        const matches = filenameRegex.exec(disposition);
        if (matches != null && matches[1]) {
          filename = matches[1].replace(/['"]/g, "");
        }
      }

      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    uploadFile,
    uploadFiles,
    uploadS3,
    uploadSingleS3,
    uploadMultiS3,
    downloadImagesZip,
    isLoading,
    progress,
  };
};
