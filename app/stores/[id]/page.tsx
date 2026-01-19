"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Star,
  MapPin,
  Clock,
  DollarSign,
  Calendar,
  Edit,
  MessageSquarePlus,
  ArrowUpDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import ReviewDialog from "@/components/ReviewDialog";

interface Store {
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
  averageRating: number;
  reviewCount: number;
}

interface Review {
  id: string;
  rating: number;
  title?: string | null;
  body: string;
  visitedAt?: number | null;
  authorName?: string | null;
  imageUrl?: string | null;
  createdAt: number;
}

export default function StoreDetailPage() {
  const params = useParams();
  const storeId = params.id as string;
  const { toast } = useToast();
  
  const [store, setStore] = useState<Store | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [sortOrder, setSortOrder] = useState<"new" | "high">("new");

  useEffect(() => {
    fetchStoreData();
  }, [storeId, sortOrder]);

  const fetchStoreData = async () => {
    try {
      setLoading(true);
      
      const [storeRes, reviewsRes] = await Promise.all([
        fetch(`/api/stores/${storeId}`),
        fetch(`/api/stores/${storeId}/reviews?sort=${sortOrder}`),
      ]);

      if (!storeRes.ok) {
        throw new Error("Store not found");
      }

      const storeData = await storeRes.json();
      const reviewsData = await reviewsRes.json();

      setStore(storeData);
      setReviews(reviewsData);
    } catch (error) {
      toast({
        title: "エラー",
        description: "店舗情報の取得に失敗しました",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleReviewSubmitted = () => {
    setReviewDialogOpen(false);
    fetchStoreData(); // データを再取得
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          <p className="mt-4 text-muted-foreground">読み込み中...</p>
        </div>
      </div>
    );
  }

  if (!store) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl text-muted-foreground mb-4">店舗が見つかりませんでした</p>
          <Link href="/">
            <Button>トップに戻る</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-[#d2232a] text-white shadow-md sticky top-0 z-10">
        <div className="container mx-auto px-4 py-3">
          <Link href="/" className="inline-flex items-center gap-2 hover:opacity-80 transition-opacity">
            <ArrowLeft className="w-5 h-5" />
            <span className="font-semibold">店舗一覧に戻る</span>
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-5xl">
        {/* 店舗情報 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="mb-8 overflow-hidden">
            {store.imageUrl && (
              <div className="relative w-full h-64 md:h-96">
                <img
                  src={store.imageUrl}
                  alt={store.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="absolute bottom-6 left-6 right-6 text-white">
                  <h1 className="text-4xl md:text-5xl font-bold mb-3 drop-shadow-lg">
                    {store.name}
                  </h1>
                  <div className="flex items-center gap-4 flex-wrap">
                    {store.category && (
                      <span className="bg-white/20 backdrop-blur-sm px-4 py-1.5 rounded-full text-sm font-medium">
                        {store.category}
                      </span>
                    )}
                    {store.area && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        {store.area}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}
            <CardHeader className={store.imageUrl ? "" : "pt-8"}>
              {!store.imageUrl && (
                <>
                  <div className="flex items-start justify-between flex-wrap gap-4">
                    <div className="flex-1">
                      <CardTitle className="text-3xl md:text-4xl mb-3">{store.name}</CardTitle>
                      <div className="flex items-center gap-3 flex-wrap mb-4">
                        {store.category && (
                          <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium">
                            {store.category}
                          </span>
                        )}
                        {store.area && (
                          <span className="flex items-center gap-1 text-muted-foreground">
                            <MapPin className="w-4 h-4" />
                            {store.area}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </>
              )}
              <div className="flex items-center gap-6 mt-4">
                <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-lg shadow-md">
                  <Star className="w-8 h-8 fill-yellow-400 text-yellow-400" />
                  <div>
                    <span className={`text-4xl font-bold ${store.averageRating >= 4.0 ? 'text-[#d2232a]' : 'text-gray-700'}`}>
                      {store.averageRating > 0 ? store.averageRating.toFixed(2) : "-"}
                    </span>
                    {store.averageRating >= 4.5 && (
                      <span className="ml-2 text-xs bg-tabelog-gold text-white px-2 py-1 rounded-full font-bold">
                        超高評価
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-left">
                  <div className="text-sm text-gray-600">口コミ</div>
                  <div className="text-2xl font-bold text-[#d2232a]">
                    {store.reviewCount}件
                  </div>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <Link href={`/stores/${store.id}/edit`} className="flex-1">
                  <Button variant="outline" className="gap-2 w-full border-2 border-[#d2232a] text-[#d2232a] hover:bg-[#d2232a] hover:text-white">
                    <Edit className="w-4 h-4" />
                    編集
                  </Button>
                </Link>
                <Button className="gap-2 flex-1 bg-[#d2232a] hover:bg-[#b11f25]" onClick={() => setReviewDialogOpen(true)}>
                  <MessageSquarePlus className="w-4 h-4" />
                  口コミを書く
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {store.address && (
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="font-medium">住所</p>
                    <p className="text-muted-foreground">{store.address}</p>
                  </div>
                </div>
              )}

              {(store.hours || store.closedDays) && (
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="font-medium">営業時間</p>
                    {store.hours && <p className="text-muted-foreground">{store.hours}</p>}
                    {store.closedDays && (
                      <p className="text-muted-foreground">定休日: {store.closedDays}</p>
                    )}
                  </div>
                </div>
              )}

              {store.priceRange && (
                <div className="flex items-start gap-3">
                  <DollarSign className="w-5 h-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="font-medium">価格帯</p>
                    <p className="text-muted-foreground">{store.priceRange}</p>
                  </div>
                </div>
              )}

              {store.description && (
                <div className="pt-4 border-t">
                  <p className="font-medium mb-2">説明</p>
                  <p className="text-muted-foreground whitespace-pre-wrap">{store.description}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* 口コミ一覧 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center justify-between mb-6 bg-white rounded-lg shadow-md p-4">
            <h2 className="text-2xl font-bold">口コミ ({reviews.length}件)</h2>
            <div className="flex items-center gap-2">
              <ArrowUpDown className="w-4 h-4 text-[#d2232a]" />
              <Select value={sortOrder} onValueChange={(value: "new" | "high") => setSortOrder(value)}>
                <SelectTrigger className="w-[140px] border-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="new">新着順</SelectItem>
                  <SelectItem value="high">高評価順</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {reviews.length === 0 ? (
            <Card className="shadow-md">
              <CardContent className="py-12 text-center">
                <p className="text-gray-600 mb-4">まだ口コミがありません</p>
                <Button 
                  onClick={() => setReviewDialogOpen(true)}
                  className="bg-[#d2232a] hover:bg-[#b11f25]"
                >
                  最初の口コミを投稿する
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {reviews.map((review, index) => (
                <motion.div
                  key={review.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="shadow-md border-2 hover:border-[#d2232a] transition-colors">
                    <CardHeader className="bg-gradient-to-r from-gray-50 to-white">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-3">
                            {[...Array(5)].map((_, i) => {
                              const starValue = i + 1;
                              const isFilled = starValue <= Math.floor(review.rating);
                              const isHalfFilled = starValue === Math.ceil(review.rating) && review.rating % 1 !== 0;
                              
                              return (
                                <div key={i} className="relative">
                                  <Star
                                    className={`w-6 h-6 ${
                                      isFilled
                                        ? "fill-yellow-400 text-yellow-400"
                                        : "text-gray-300"
                                    }`}
                                  />
                                  {isHalfFilled && (
                                    <Star
                                      className="w-6 h-6 fill-yellow-400 text-yellow-400 absolute left-0 top-0"
                                      style={{
                                        clipPath: "polygon(0 0, 50% 0, 50% 100%, 0 100%)",
                                      }}
                                    />
                                  )}
                                </div>
                              );
                            })}
                            <span className="text-lg font-bold ml-1 text-[#d2232a]">
                              {review.rating.toFixed(1)}
                            </span>
                          </div>
                          {review.title && (
                            <CardTitle className="text-xl mb-2">{review.title}</CardTitle>
                          )}
                        </div>
                        <div className="text-sm text-muted-foreground text-right">
                          <p className="font-medium">{review.authorName || "匿名"}</p>
                          <p>{new Date(review.createdAt).toLocaleDateString("ja-JP")}</p>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {review.imageUrl && (
                        <div className="mb-4 rounded-lg overflow-hidden">
                          <img
                            src={review.imageUrl}
                            alt="口コミ画像"
                            className="w-full max-h-96 object-cover"
                          />
                        </div>
                      )}
                      <p className="whitespace-pre-wrap">{review.body}</p>
                      {review.visitedAt && (
                        <p className="text-sm text-muted-foreground mt-4 flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          来店日: {new Date(review.visitedAt).toLocaleDateString("ja-JP")}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </main>

      <ReviewDialog
        storeId={storeId}
        open={reviewDialogOpen}
        onOpenChange={setReviewDialogOpen}
        onSubmitted={handleReviewSubmitted}
      />
    </div>
  );
}
