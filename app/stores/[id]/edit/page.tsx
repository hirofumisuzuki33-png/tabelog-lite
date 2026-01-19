"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import ImageUpload from "@/components/ImageUpload";

// カテゴリ一覧
const CATEGORIES = [
  "和食", "洋食", "中華", "カフェ", "ラーメン", "居酒屋",
  "イタリアン", "フレンチ", "焼肉", "寿司", "その他"
];

interface StoreData {
  id: string;
  name: string;
  category?: string | null;
  area?: string | null;
  address?: string | null;
  hours?: string | null;
  closedDays?: string | null;
  priceRange?: string | null;
  description?: string | null;
  imageUrl?: string | null;
}

export default function EditStorePage() {
  const router = useRouter();
  const params = useParams();
  const storeId = params.id as string;
  const { toast } = useToast();
  
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    area: "",
    address: "",
    hours: "",
    closedDays: "",
    priceRange: "",
    description: "",
    imageUrl: "",
  });

  useEffect(() => {
    fetchStore();
  }, [storeId]);

  const fetchStore = async () => {
    try {
      const res = await fetch(`/api/stores/${storeId}`);
      if (!res.ok) {
        throw new Error("Store not found");
      }
      const store: StoreData = await res.json();
      
      setFormData({
        name: store.name,
        category: store.category || "",
        area: store.area || "",
        address: store.address || "",
        hours: store.hours || "",
        closedDays: store.closedDays || "",
        priceRange: store.priceRange || "",
        description: store.description || "",
        imageUrl: store.imageUrl || "",
      });
    } catch (error) {
      toast({
        title: "エラー",
        description: "店舗情報の取得に失敗しました",
        variant: "destructive",
      });
      router.push("/");
    } finally {
      setFetching(false);
    }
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
    setLoading(true);

    try {
      const res = await fetch(`/api/stores/${storeId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to update store");
      }

      toast({
        title: "成功",
        description: "店舗情報を更新しました",
      });

      router.push(`/stores/${storeId}`);
    } catch (error: any) {
      toast({
        title: "エラー",
        description: error.message || "店舗情報の更新に失敗しました",
        variant: "destructive",
      });
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          <p className="mt-4 text-muted-foreground">読み込み中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <header className="bg-white/80 backdrop-blur-md border-b">
        <div className="container mx-auto px-4 py-4">
          <Link
            href={`/stores/${storeId}`}
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            店舗詳細に戻る
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <Store className="w-8 h-8 text-primary" />
                <CardTitle className="text-3xl">店舗情報を編集</CardTitle>
              </div>
              <CardDescription>
                店舗情報を更新できます。頻繁な編集は制限される場合があります。
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <ImageUpload
                  onImageSelect={(base64) => setFormData({ ...formData, imageUrl: base64 })}
                  currentImage={formData.imageUrl}
                  label="店舗画像（任意）"
                />

                <div className="space-y-2">
                  <Label htmlFor="name" className="text-base">
                    店舗名 <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="例: 美味しいラーメン屋"
                    required
                    maxLength={100}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="category">カテゴリ</Label>
                    <Select
                      value={formData.category}
                      onValueChange={(value) => setFormData({ ...formData, category: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="選択してください" />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.map((cat) => (
                          <SelectItem key={cat} value={cat}>
                            {cat}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="area">エリア</Label>
                    <Input
                      id="area"
                      name="area"
                      value={formData.area}
                      onChange={handleChange}
                      placeholder="例: 渋谷、新宿"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">住所</Label>
                  <Input
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="例: 東京都渋谷区..."
                    maxLength={200}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="hours">営業時間</Label>
                    <Input
                      id="hours"
                      name="hours"
                      value={formData.hours}
                      onChange={handleChange}
                      placeholder="例: 11:00-22:00"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="closedDays">定休日</Label>
                    <Input
                      id="closedDays"
                      name="closedDays"
                      value={formData.closedDays}
                      onChange={handleChange}
                      placeholder="例: 火曜日"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="priceRange">価格帯</Label>
                  <Input
                    id="priceRange"
                    name="priceRange"
                    value={formData.priceRange}
                    onChange={handleChange}
                    placeholder="例: ¥1,000-¥2,000"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">説明・メモ</Label>
                  <Textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="店舗の特徴や雰囲気など..."
                    rows={4}
                    maxLength={500}
                  />
                  <p className="text-xs text-muted-foreground">
                    {formData.description.length}/500文字
                  </p>
                </div>

                <div className="flex gap-4">
                  <Button
                    type="submit"
                    className="flex-1"
                    disabled={loading}
                  >
                    {loading ? "更新中..." : "更新する"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.back()}
                    disabled={loading}
                  >
                    キャンセル
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </main>
    </div>
  );
}
