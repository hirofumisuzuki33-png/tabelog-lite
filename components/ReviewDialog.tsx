"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import ImageUpload from "@/components/ImageUpload";

interface ReviewDialogProps {
  storeId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmitted: () => void;
}

export default function ReviewDialog({
  storeId,
  open,
  onOpenChange,
  onSubmitted,
}: ReviewDialogProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    rating: 0,
    title: "",
    body: "",
    visitedAt: "",
    authorName: "",
    imageUrl: "",
  });
  const [hoverRating, setHoverRating] = useState(0);

  const handleRatingClick = (rating: number) => {
    setFormData({ ...formData, rating });
  };

  const handleStarHover = (rating: number) => {
    setHoverRating(rating);
  };

  const handleStarLeave = () => {
    setHoverRating(0);
  };

  const renderStars = () => {
    const stars = [];
    const displayRating = hoverRating || formData.rating;
    
    for (let i = 1; i <= 5; i++) {
      const isFilled = i <= Math.floor(displayRating);
      const isHalfFilled = i === Math.ceil(displayRating) && displayRating % 1 !== 0;
      
      stars.push(
        <div key={i} className="relative inline-block">
          <button
            type="button"
            onClick={() => handleRatingClick(i)}
            onMouseEnter={() => handleStarHover(i)}
            onMouseLeave={handleStarLeave}
            className="focus:outline-none focus:ring-2 focus:ring-ring rounded p-1"
          >
            <Star
              className={`w-10 h-10 transition-colors ${
                isFilled || isHalfFilled
                  ? "fill-yellow-400 text-yellow-400"
                  : "text-gray-300 hover:text-gray-400"
              }`}
              style={
                isHalfFilled
                  ? {
                      clipPath: "polygon(0 0, 50% 0, 50% 100%, 0 100%)",
                    }
                  : undefined
              }
            />
          </button>
          <button
            type="button"
            onClick={() => handleRatingClick(i - 0.5)}
            onMouseEnter={() => handleStarHover(i - 0.5)}
            onMouseLeave={handleStarLeave}
            className="absolute left-0 top-0 w-1/2 h-full focus:outline-none"
            style={{ zIndex: 1 }}
            aria-label={`${i - 0.5}星`}
          />
        </div>
      );
    }
    
    return stars;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.rating === 0) {
      toast({
        title: "エラー",
        description: "評価を選択してください",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      const payload: any = {
        rating: formData.rating,
        body: formData.body,
      };

      if (formData.title) payload.title = formData.title;
      if (formData.authorName) payload.authorName = formData.authorName;
      if (formData.visitedAt) payload.visitedAt = new Date(formData.visitedAt).getTime();
      if (formData.imageUrl) payload.imageUrl = formData.imageUrl;

      const res = await fetch(`/api/stores/${storeId}/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to create review");
      }

      toast({
        title: "成功",
        description: "口コミを投稿しました",
      });

      // フォームをリセット
      setFormData({
        rating: 0,
        title: "",
        body: "",
        visitedAt: "",
        authorName: "",
        imageUrl: "",
      });

      onSubmitted();
    } catch (error: any) {
      toast({
        title: "エラー",
        description: error.message || "口コミの投稿に失敗しました",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">口コミを投稿</DialogTitle>
          <DialogDescription>
            あなたの体験を共有してください。会員登録は不要です。
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label className="text-base">
              評価 <span className="text-destructive">*</span>
            </Label>
            <div className="flex gap-1 items-center">
              {renderStars()}
              <span className="ml-2 text-sm text-muted-foreground">
                {formData.rating > 0 ? `${formData.rating.toFixed(1)}` : "未選択"}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              星の左半分をクリックすると0.5刻みで評価できます
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="title">タイトル</Label>
            <Input
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="例: 最高のラーメンでした！"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="body" className="text-base">
              口コミ本文 <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="body"
              name="body"
              value={formData.body}
              onChange={handleChange}
              placeholder="具体的な感想を教えてください..."
              rows={6}
              required
              maxLength={1000}
            />
            <p className="text-xs text-muted-foreground">
              {formData.body.length}/1000文字
            </p>
          </div>

          <ImageUpload
            onImageSelect={(base64) => setFormData({ ...formData, imageUrl: base64 })}
            label="写真を追加（任意）"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="visitedAt">来店日</Label>
              <Input
                id="visitedAt"
                name="visitedAt"
                type="date"
                value={formData.visitedAt}
                onChange={handleChange}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="authorName">名前</Label>
              <Input
                id="authorName"
                name="authorName"
                value={formData.authorName}
                onChange={handleChange}
                placeholder="匿名"
                maxLength={50}
              />
              <p className="text-xs text-muted-foreground">
                未入力の場合は「匿名」として表示されます
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <Button type="submit" className="flex-1" disabled={loading}>
              {loading ? "投稿中..." : "投稿する"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              キャンセル
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
