"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Search, Plus, Star, MapPin, UtensilsCrossed, Filter, TrendingUp, Award } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";

// カテゴリ一覧
const CATEGORIES = [
  { value: "", label: "すべて", icon: "🍽️" },
  { value: "和食", label: "和食", icon: "🍱" },
  { value: "洋食", label: "洋食", icon: "🍝" },
  { value: "中華", label: "中華", icon: "🥟" },
  { value: "カフェ", label: "カフェ", icon: "☕" },
  { value: "ラーメン", label: "ラーメン", icon: "🍜" },
  { value: "居酒屋", label: "居酒屋", icon: "🍺" },
  { value: "イタリアン", label: "イタリアン", icon: "🍕" },
  { value: "フレンチ", label: "フレンチ", icon: "🥐" },
  { value: "焼肉", label: "焼肉", icon: "🥩" },
  { value: "寿司", label: "寿司", icon: "🍣" },
  { value: "その他", label: "その他", icon: "🍴" },
];

interface Store {
  id: string;
  name: string;
  category?: string | null;
  area?: string | null;
  address?: string | null;
  imageUrl?: string | null;
  averageRating: number;
  reviewCount: number;
}

export default function HomePage() {
  const [stores, setStores] = useState<Store[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [sortOrder, setSortOrder] = useState("new");
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchStores();
  }, [selectedCategory, sortOrder]);

  const fetchStores = async (query?: string) => {
    try {
      setLoading(true);
      let url = "/api/stores?";
      
      if (query) {
        url += `q=${encodeURIComponent(query)}&`;
      }
      
      if (selectedCategory) {
        url += `category=${encodeURIComponent(selectedCategory)}&`;
      }
      
      if (sortOrder) {
        url += `sort=${sortOrder}`;
      }
      
      const res = await fetch(url);
      
      if (!res.ok) {
        throw new Error("Failed to fetch stores");
      }
      
      const data = await res.json();
      setStores(data);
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

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchStores(searchQuery);
  };

  const getRatingColor = (rating: number) => {
    if (rating >= 4.5) return "text-tabelog-gold";
    if (rating >= 4.0) return "text-tabelog-orange";
    if (rating >= 3.5) return "text-tabelog-red";
    return "text-gray-600";
  };

  const getRatingBadge = (rating: number) => {
    if (rating >= 4.5) return { text: "超高評価", color: "bg-tabelog-gold text-white" };
    if (rating >= 4.0) return { text: "高評価", color: "bg-tabelog-orange text-white" };
    if (rating >= 3.5) return { text: "人気", color: "bg-tabelog-red text-white" };
    return null;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ヘッダー - 食べログ風の赤 */}
      <header className="bg-[#d2232a] text-white shadow-md sticky top-0 z-10">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <Link href="/">
              <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
                <UtensilsCrossed className="w-8 h-8" />
                Tabelog Lite
              </h1>
            </Link>
            <Link href="/stores/new">
              <Button className="gap-2 bg-white text-[#d2232a] hover:bg-gray-100">
                <Plus className="w-4 h-4" />
                店舗を登録
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        {/* ヒーローセクション - 大きな検索ボックス */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 bg-white rounded-lg shadow-md p-8"
        >
          <div className="text-center mb-6">
            <h2 className="text-3xl md:text-4xl font-bold mb-3 text-gray-800">
              全国のグルメ・レストランガイド
            </h2>
            <p className="text-lg text-gray-600">
              匿名で店舗登録・口コミ投稿ができるレビューサイト
            </p>
          </div>

          <form onSubmit={handleSearch} className="max-w-3xl mx-auto">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-6 h-6" />
              <Input
                type="text"
                placeholder="店舗名、エリア、カテゴリで検索..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-14 h-16 text-lg border-2 border-gray-300 focus:border-[#d2232a]"
              />
              <Button
                type="submit"
                className="absolute right-2 top-1/2 transform -translate-y-1/2 h-12 bg-[#d2232a] hover:bg-[#b11f25]"
              >
                検索する
              </Button>
            </div>
          </form>
        </motion.div>

        {/* カテゴリフィルター */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6 bg-white rounded-lg shadow-md p-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <Filter className="w-5 h-5 text-[#d2232a]" />
            <h3 className="font-bold text-lg">カテゴリで絞り込み</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((category) => (
              <button
                key={category.value}
                onClick={() => setSelectedCategory(category.value)}
                className={`px-4 py-2 rounded-md border-2 transition-all font-medium ${
                  selectedCategory === category.value
                    ? "bg-[#d2232a] text-white border-[#d2232a] shadow-md"
                    : "bg-white border-gray-300 hover:border-[#d2232a] hover:text-[#d2232a]"
                }`}
              >
                <span className="mr-1">{category.icon}</span>
                {category.label}
              </button>
            ))}
          </div>
        </motion.div>

        {/* 並び替えと結果表示 */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="mb-6 flex items-center justify-between bg-white rounded-lg shadow-md p-4"
        >
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[#d2232a]" />
            <span className="font-semibold text-gray-700">
              {stores.length}件の店舗が見つかりました
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600 font-medium">並び替え:</span>
            <Select value={sortOrder} onValueChange={setSortOrder}>
              <SelectTrigger className="w-[160px] border-2 border-gray-300">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="new">新着順</SelectItem>
                <SelectItem value="popular">人気順</SelectItem>
                <SelectItem value="rating">評価順</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </motion.div>

        {/* 店舗一覧 */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#d2232a]"></div>
            <p className="mt-4 text-gray-600">読み込み中...</p>
          </div>
        ) : stores.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12 bg-white rounded-lg shadow-md"
          >
            <p className="text-xl text-gray-600 mb-4">
              店舗が見つかりませんでした
            </p>
            <Link href="/stores/new">
              <Button className="bg-[#d2232a] hover:bg-[#b11f25]">最初の店舗を登録する</Button>
            </Link>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {stores.map((store, index) => {
              const badge = getRatingBadge(store.averageRating);
              
              return (
                <motion.div
                  key={store.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Link href={`/stores/${store.id}`}>
                    <Card className="hover:shadow-xl transition-all cursor-pointer h-full overflow-hidden group border-2 hover:border-[#d2232a]">
                      {store.imageUrl && (
                        <div className="relative w-full h-48 overflow-hidden">
                          <img
                            src={store.imageUrl}
                            alt={store.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          {badge && (
                            <div className={`absolute top-3 right-3 ${badge.color} px-3 py-1 rounded-full text-xs font-bold shadow-lg flex items-center gap-1`}>
                              <Award className="w-3 h-3" />
                              {badge.text}
                            </div>
                          )}
                          {store.category && (
                            <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-gray-800 shadow-md">
                              {CATEGORIES.find(c => c.value === store.category)?.icon} {store.category}
                            </div>
                          )}
                        </div>
                      )}
                      <CardHeader className={store.imageUrl ? "pb-3" : "pt-6 pb-3"}>
                        <CardTitle className="text-lg font-bold line-clamp-2">{store.name}</CardTitle>
                        <CardDescription className="flex items-center gap-2 flex-wrap">
                          {!store.imageUrl && store.category && (
                            <span className="bg-gray-100 text-gray-800 px-2 py-1 rounded text-xs font-medium">
                              {CATEGORIES.find(c => c.value === store.category)?.icon} {store.category}
                            </span>
                          )}
                          {store.area && (
                            <span className="flex items-center gap-1 text-xs text-gray-600">
                              <MapPin className="w-3 h-3" />
                              {store.area}
                            </span>
                          )}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Star className="w-6 h-6 fill-yellow-400 text-yellow-400" />
                            <span className={`text-3xl font-bold ${getRatingColor(store.averageRating)}`}>
                              {store.averageRating > 0
                                ? store.averageRating.toFixed(2)
                                : "-"}
                            </span>
                          </div>
                          <div className="text-right">
                            <div className="text-xs text-gray-500">口コミ</div>
                            <div className="text-lg font-bold text-[#d2232a]">
                              {store.reviewCount}件
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}
      </main>

      {/* フッター */}
      <footer className="bg-gray-800 text-white mt-16">
        <div className="container mx-auto px-4 py-8 text-center">
          <p className="text-sm">© 2026 Tabelog Lite - 匿名レビュー＆店舗登録サイト</p>
          <p className="text-xs text-gray-400 mt-2">食べログ風デザインで作成されています</p>
        </div>
      </footer>
    </div>
  );
}
