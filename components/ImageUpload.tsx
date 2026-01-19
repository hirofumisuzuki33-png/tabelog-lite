"use client";

import { useState, useRef } from "react";
import { Upload, X, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { validateImageFile, convertToBase64 } from "@/lib/image-utils";
import { useToast } from "@/components/ui/use-toast";

interface ImageUploadProps {
  onImageSelect: (base64: string) => void;
  currentImage?: string;
  label?: string;
  maxSizeMB?: number;
}

export default function ImageUpload({
  onImageSelect,
  currentImage,
  label = "画像を選択",
  maxSizeMB = 5,
}: ImageUploadProps) {
  const [preview, setPreview] = useState<string | null>(currentImage || null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // バリデーション
    const validation = validateImageFile(file);
    if (!validation.valid) {
      toast({
        title: "エラー",
        description: validation.error,
        variant: "destructive",
      });
      return;
    }

    try {
      setUploading(true);

      // Base64に変換
      const base64 = await convertToBase64(file);
      setPreview(base64);
      onImageSelect(base64);

      toast({
        title: "成功",
        description: "画像を選択しました",
      });
    } catch (error) {
      toast({
        title: "エラー",
        description: "画像の読み込みに失敗しました",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = () => {
    setPreview(null);
    onImageSelect("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      
      {preview ? (
        <div className="relative w-full aspect-video rounded-lg overflow-hidden border-2 border-dashed border-gray-300 bg-gray-50">
          <img
            src={preview}
            alt="Preview"
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={handleRemove}
            className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          disabled={uploading}
          className="w-full aspect-video rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 hover:bg-gray-100 transition-colors flex flex-col items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {uploading ? (
            <>
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              <p className="text-sm text-muted-foreground">アップロード中...</p>
            </>
          ) : (
            <>
              <div className="bg-primary/10 rounded-full p-3">
                <ImageIcon className="w-6 h-6 text-primary" />
              </div>
              <p className="text-sm font-medium">画像を選択</p>
              <p className="text-xs text-muted-foreground">
                クリックして画像を選択（最大{maxSizeMB}MB）
              </p>
            </>
          )}
        </button>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
        onChange={handleFileChange}
        className="hidden"
      />
      
      <p className="text-xs text-muted-foreground">
        対応形式: JPEG, PNG, WebP, GIF
      </p>
    </div>
  );
}
